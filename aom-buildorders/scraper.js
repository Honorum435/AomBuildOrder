const axios = require('axios');
const cheerio = require('cheerio');

const WIX_BASE = 'https://stoephoertje27.wixsite.com/deities-of-death';
const GITHUB_BASE = 'https://kries-dev.github.io';

const GODS = {
  Greek: ['Zeus', 'Hades', 'Poseidon', 'Demeter'],
  Egyptian: ['Ra', 'Isis', 'Set'],
  Norse: ['Odin', 'Thor', 'Loki', 'Freyr'],
  Atlantean: ['Gaia', 'Oranos', 'Kronos'],
  Chinese: ['Fuxi', 'Nuwa', 'Shennong'],
  Japanese: ['Amaterasu', 'Tsukuyomi', 'Susanoo'],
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

  const godInfo = GOD_INFO[god.toLowerCase()] || {};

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
 * Fetch all build orders for a specific god.
 */
async function fetchBuildOrdersForGod(godName) {
  const links = await fetchGodBuildOrderLinks(godName);
  const results = await Promise.all(links.map(url => fetchBuildOrder(url)));
  return results.filter(Boolean);
}

/**
 * Fetch all build orders for all gods.
 */
async function fetchAllBuildOrders() {
  const allGods = Object.keys(GOD_INFO);
  const all = [];

  // Process in batches to avoid overwhelming the servers
  for (let i = 0; i < allGods.length; i += 3) {
    const batch = allGods.slice(i, i + 3);
    const batchResults = await Promise.all(
      batch.map(god => fetchBuildOrdersForGod(god))
    );
    for (const results of batchResults) {
      all.push(...results);
    }
  }

  return all;
}

module.exports = {
  GODS,
  GOD_INFO,
  fetchGodBuildOrderLinks,
  fetchBuildOrder,
  fetchBuildOrdersForGod,
  fetchAllBuildOrders,
};
