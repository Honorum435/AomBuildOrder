const axios = require('axios');
const cheerio = require('cheerio');

const WIX_BASE = 'https://stoephoertje27.wixsite.com/deities-of-death';
const GITHUB_BASE = 'https://kries-dev.github.io';

// Build orders are hosted directly in this GitHub repo / Pages site.
// We discover them straight from the repo tree instead of relying on the
// Wix god pages (which don't exist for every civilization, e.g. Aztec).
const BO_REPO = 'Kries-Dev/BuildOrders';
const BO_TREE_API = `https://api.github.com/repos/${BO_REPO}/git/trees/main?recursive=1`;
const BO_DIR = 'Build Orders/';
const BO_BASE_URL = `${GITHUB_BASE}/BuildOrders/Build%20Orders/`;

const GODS = {
  Greek: ['Zeus', 'Hades', 'Poseidon', 'Demeter'],
  Egyptian: ['Ra', 'Isis', 'Set'],
  Norse: ['Odin', 'Thor', 'Loki', 'Freyr'],
  Atlantean: ['Gaia', 'Oranos', 'Kronos'],
  Chinese: ['Fuxi', 'Nuwa', 'Shennong'],
  Japanese: ['Amaterasu', 'Tsukuyomi', 'Susanoo'],
  Aztec: ['Quetzalcoatl', 'Tezcatlipoca', 'Huitzilopochtli'],
};

// Build a flat map: god name (lowercase) -> { name, civilization }
const GOD_INFO = {};
for (const [civ, gods] of Object.entries(GODS)) {
  for (const god of gods) {
    GOD_INFO[god.toLowerCase()] = { name: god, civilization: civ };
  }
}

// Override URL slugs for gods whose page path differs from their name
const GOD_SLUGS = {
  zeus: 'BuildOrders/Zeus',
  freyr: 'freyr',
};

/**
 * Resolve { name, civilization } from a god string that may contain several
 * gods, e.g. "Tezcatlipoca & Huitzilopochtli". Returns the first known match.
 */
function resolveGodInfo(godStr) {
  if (!godStr) return {};
  const lower = godStr.toLowerCase().trim();
  if (GOD_INFO[lower]) return GOD_INFO[lower];
  const parts = lower.split(/[&+,/]/).map(s => s.trim());
  for (const p of parts) {
    if (GOD_INFO[p]) return GOD_INFO[p];
  }
  return {};
}

/**
 * List every build order page URL by reading the GitHub repo tree directly.
 */
async function fetchAllBuildOrderUrls() {
  try {
    const { data } = await axios.get(BO_TREE_API, {
      timeout: 15000,
      headers: {
        'User-Agent': 'aom-buildorders',
        Accept: 'application/vnd.github+json',
      },
    });
    const tree = data.tree || [];
    return tree
      .filter(
        node =>
          node.type === 'blob' &&
          node.path.startsWith(BO_DIR) &&
          node.path.toLowerCase().endsWith('.html')
      )
      .map(node => BO_BASE_URL + encodeURIComponent(node.path.slice(BO_DIR.length)));
  } catch (err) {
    console.error('Error fetching build order list from GitHub:', err.message);
    return [];
  }
}

/**
 * Fetch the god page from the Wix site and return build order URLs.
 */
async function fetchGodBuildOrderLinks(godName) {
  const info = GOD_INFO[godName.toLowerCase()];
  if (!info) return [];

  const slug = GOD_SLUGS[godName.toLowerCase()] || info.name;
  const path = `${WIX_BASE}/${slug}`;

  try {
    const { data } = await axios.get(path, { timeout: 10000 });
    const $ = cheerio.load(data);
    const links = [];

    $('a').each((_, el) => {
      const href = $(el).attr('href');
      if (href && href.includes('kries-dev.github.io/BuildOrders/Build%20Orders/')) {
        links.push(href);
      }
    });

    return [...new Set(links)];
  } catch (err) {
    console.error(`Error fetching god page for ${godName}:`, err.message);
    return [];
  }
}

/**
 * Parse a build order HTML page into structured data.
 */
function parseBuildOrderPage(html, url) {
  const $ = cheerio.load(html);

  const title = $('h1').first().text().trim();

  // Parse title pattern: "God - Build Name - Author"
  const titleParts = title.split(' - ').map(s => s.trim());
  const god = titleParts[0] || '';
  const buildName = titleParts.length >= 2 ? titleParts.slice(1, -1).join(' - ') : '';
  const author = titleParts.length >= 3 ? titleParts[titleParts.length - 1] : '';

  const godInfo = resolveGodInfo(god);

  const sections = [];
  $('.section').each((_, sectionEl) => {
    const ageName = $(sectionEl).find('.section-title').text().trim();
    const steps = [];

    $(sectionEl).find('.row').each((_, rowEl) => {
      const resources = $(rowEl).find('.col-a').text().trim();
      const instruction = parseRichText($, $(rowEl).find('.col-b'));
      const note = parseRichText($, $(rowEl).find('.col-c'));
      const extra = parseRichText($, $(rowEl).find('.col-d'));

      // Skip the header row (Food / Wood / Gold / Favor)
      if (resources.includes('/') && !resources.match(/Food|Wood|Gold|Favor/i)) {
        const [food, wood, gold, favor] = resources.split('/').map(s => parseInt(s.trim(), 10) || 0);
        steps.push({
          villagers: { food, wood, gold, favor },
          instruction: instruction || undefined,
          note: note || undefined,
          extra: extra || undefined,
        });
      }
    });

    if (ageName) {
      sections.push({ age: ageName, steps });
    }
  });

  // Check for youtube embed
  let youtubeUrl = null;
  const iframe = $('.youtube-embed iframe');
  if (iframe.length) {
    youtubeUrl = iframe.attr('src') || null;
  }

  return {
    title,
    god,
    civilization: godInfo.civilization || null,
    buildName: buildName || title,
    author: author || null,
    sourceUrl: url,
    youtubeUrl,
    sections,
  };
}

/**
 * Convert rich text (with icon images) to readable text.
 */
function parseRichText($, el) {
  let text = '';
  el.contents().each((_, node) => {
    if (node.type === 'text') {
      text += $(node).text();
    } else if (node.type === 'tag' && node.name === 'img') {
      const alt = $(node).attr('alt') || $(node).attr('title') || '';
      text += `[${alt}]`;
    } else {
      text += $(node).text();
    }
  });
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Fetch and parse a single build order page.
 */
async function fetchBuildOrder(url) {
  try {
    const { data } = await axios.get(url, { timeout: 10000 });
    return parseBuildOrderPage(data, url);
  } catch (err) {
    console.error(`Error fetching build order ${url}:`, err.message);
    return null;
  }
}

/**
 * Does a build order's god field (e.g. "Tezcatlipoca & Huitzilopochtli")
 * include the requested god?
 */
function godMatches(godStr, target) {
  if (!godStr) return false;
  return godStr
    .toLowerCase()
    .split(/[&+,/]/)
    .map(s => s.trim())
    .includes(target.toLowerCase());
}

/**
 * Fetch all build orders for a specific god (filters the full repo listing
 * by the god name found in each file name).
 */
async function fetchBuildOrdersForGod(godName) {
  const urls = await fetchAllBuildOrderUrls();
  const matching = urls.filter(url => {
    const file = decodeURIComponent(url.slice(BO_BASE_URL.length));
    const godPart = file.split(' - ')[0];
    return godMatches(godPart, godName);
  });
  const results = await Promise.all(matching.map(url => fetchBuildOrder(url)));
  return results.filter(Boolean);
}

/**
 * Fetch all build orders by reading the full list from the GitHub repo.
 */
async function fetchAllBuildOrders() {
  const urls = await fetchAllBuildOrderUrls();
  const all = [];

  // Process in batches to avoid overwhelming the server
  for (let i = 0; i < urls.length; i += 5) {
    const batch = urls.slice(i, i + 5);
    const results = await Promise.all(batch.map(url => fetchBuildOrder(url)));
    all.push(...results.filter(Boolean));
  }

  return all;
}

module.exports = {
  GODS,
  GOD_INFO,
  godMatches,
  resolveGodInfo,
  fetchGodBuildOrderLinks,
  fetchAllBuildOrderUrls,
  fetchBuildOrder,
  fetchBuildOrdersForGod,
  fetchAllBuildOrders,
};
