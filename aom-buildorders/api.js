const express = require('express');
const fs = require('fs');
const path = require('path');
const {
  GODS,
  GOD_INFO,
  fetchBuildOrdersForGod,
  fetchAllBuildOrders,
} = require('./scraper');

const app = express();
const API_PORT = 3001;
const CUSTOM_FILE = path.join(__dirname, 'custom-buildorders.json');

function readCustomBuildOrders() {
  if (!fs.existsSync(CUSTOM_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(CUSTOM_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeCustomBuildOrders(data) {
  fs.writeFileSync(CUSTOM_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

app.use(express.json());

let cache = { data: null, timestamp: 0 };
const CACHE_TTL = 10 * 60 * 1000;

async function getCachedBuildOrders() {
  if (cache.data && Date.now() - cache.timestamp < CACHE_TTL) {
    return cache.data;
  }
  console.log('[API] Fetching all build orders...');
  const data = await fetchAllBuildOrders();
  cache = { data, timestamp: Date.now() };
  console.log(`[API] Cached ${data.length} build orders`);
  return data;
}

app.get('/gods', (req, res) => {
  res.json(GODS);
});

app.get('/build-orders', async (req, res) => {
  try {
    const { god, civilization, civ } = req.query;
    let buildOrders = await getCachedBuildOrders();

    if (god) {
      const godLower = god.toLowerCase();
      buildOrders = buildOrders.filter(bo => bo.god.toLowerCase() === godLower);
    }

    const civFilter = civilization || civ;
    if (civFilter) {
      const civLower = civFilter.toLowerCase();
      buildOrders = buildOrders.filter(bo =>
        bo.civilization && bo.civilization.toLowerCase() === civLower
      );
    }

    res.json({ count: buildOrders.length, buildOrders });
  } catch (err) {
    console.error('[API] Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch build orders' });
  }
});

app.get('/build-orders/custom', (req, res) => {
  const custom = readCustomBuildOrders();
  res.json({ count: custom.length, buildOrders: custom });
});

app.post('/build-orders/custom', (req, res) => {
  const { god, strategy, ages, notes, strongVs, weakVs } = req.body;
  if (!god || !strategy || !ages) {
    return res.status(400).json({ error: 'god, strategy and ages are required' });
  }

  const godLower = god.toLowerCase();
  const info = GOD_INFO[godLower];
  if (!info) {
    return res.status(400).json({
      error: `God "${god}" not found`,
      availableGods: Object.values(GOD_INFO).map(g => g.name),
    });
  }

  const newBo = {
    id: Date.now(),
    god: info.name,
    civilization: info.civilization,
    strategy,
    ages,
    notes: notes || [],
    strongVs: strongVs || [],
    weakVs: weakVs || [],
    createdAt: new Date().toISOString(),
  };

  const custom = readCustomBuildOrders();
  custom.push(newBo);
  writeCustomBuildOrders(custom);

  res.status(201).json(newBo);
});

app.delete('/build-orders/custom/:id', (req, res) => {
  const id = Number(req.params.id);
  let custom = readCustomBuildOrders();
  const before = custom.length;
  custom = custom.filter(bo => bo.id !== id);
  if (custom.length === before) {
    return res.status(404).json({ error: 'Build order not found' });
  }
  writeCustomBuildOrders(custom);
  res.json({ message: 'Build order deleted' });
});

app.get('/build-orders/:god', async (req, res) => {
  try {
    const godName = req.params.god.toLowerCase();
    const info = GOD_INFO[godName];

    if (!info) {
      return res.status(404).json({
        error: `God "${req.params.god}" not found`,
        availableGods: Object.values(GOD_INFO).map(g => g.name),
      });
    }

    const buildOrders = await getCachedBuildOrders();
    const filtered = buildOrders.filter(bo => bo.god.toLowerCase() === godName);

    res.json({
      god: info.name,
      civilization: info.civilization,
      count: filtered.length,
      buildOrders: filtered,
    });
  } catch (err) {
    console.error('[API] Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch build orders' });
  }
});

app.post('/refresh', async (req, res) => {
  try {
    cache = { data: null, timestamp: 0 };
    const data = await getCachedBuildOrders();
    res.json({ message: 'Cache refreshed', count: data.length });
  } catch (err) {
    console.error('[API] Error:', err.message);
    res.status(500).json({ error: 'Failed to refresh cache' });
  }
});

function startApiServer() {
  return new Promise((resolve) => {
    const server = app.listen(API_PORT, () => {
      console.log(`[API] Build Orders API running on http://localhost:${API_PORT}`);
      resolve(server);
    });
  });
}

module.exports = { startApiServer, API_PORT };
