const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const { execSync } = require('child_process');
const path = require('path');
const { startApiServer } = require('./api');

let mainWin = null;
let overlayWin = null;
let tray = null;
let gameWatchInterval = null;
let gameWasRunning = false;
let pendingBuild = null; // build data to show when game opens

// Process names for AoM (Retold, Extended Edition, Steam variants)
const GAME_PROCESSES = ['AoMRT_s', 'AoMRT', 'aomx', 'AoM', 'mythologyretold'];

function isGameRunning() {
  try {
    const output = execSync(
      'tasklist /FO CSV /NH',
      { encoding: 'utf-8', timeout: 3000, windowsHide: true }
    );
    const lower = output.toLowerCase();
    return GAME_PROCESSES.some(p => lower.includes(p.toLowerCase() + '.exe'));
  } catch {
    return false;
  }
}

function startGameWatcher() {
  if (gameWatchInterval) return;
  console.log('[Overlay] Watching for AoM process...');

  gameWatchInterval = setInterval(() => {
    const running = isGameRunning();

    // Game just launched
    if (running && !gameWasRunning) {
      console.log('[Overlay] AoM detected! Opening overlay.');
      gameWasRunning = true;

      // Auto-open overlay when game starts
      if (pendingBuild) {
        createOverlay(pendingBuild);
      } else if (overlayWin) {
        overlayWin.setAlwaysOnTop(true, 'screen-saver');
        overlayWin.focus();
      } else {
        // No build selected — open empty overlay so user can pick from the picker
        createOverlay(null);
      }

      // Notify main window
      if (mainWin && !mainWin.isDestroyed()) {
        mainWin.webContents.send('game-status', true);
      }
    }

    // Game closed
    if (!running && gameWasRunning) {
      console.log('[Overlay] AoM closed.');
      gameWasRunning = false;
      if (overlayWin) {
        overlayWin.setAlwaysOnTop(true, 'floating');
      }
      if (mainWin && !mainWin.isDestroyed()) {
        mainWin.webContents.send('game-status', false);
      }
    }
  }, 3000);
}

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWin.loadFile('public/index.html');

  // Minimize to tray on close instead of quitting
  mainWin.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWin.hide();
    }
  });
}

function createOverlay(buildData) {
  if (overlayWin) {
    if (buildData) overlayWin.webContents.send('load-build', buildData);
    overlayWin.focus();
    return;
  }

  overlayWin = new BrowserWindow({
    width: 380,
    height: 520,
    alwaysOnTop: true,
    frame: false,
    transparent: true,
    resizable: true,
    skipTaskbar: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // Use screen-saver level so it stays on top of fullscreen games
  overlayWin.setAlwaysOnTop(true, 'screen-saver');

  overlayWin.loadFile('public/overlay.html');
  if (buildData) {
    overlayWin.webContents.once('did-finish-load', () => {
      overlayWin.webContents.send('load-build', buildData);
    });
  }

  overlayWin.on('closed', () => {
    overlayWin = null;
  });
}

ipcMain.on('open-overlay', (_event, buildData) => {
  pendingBuild = buildData;
  createOverlay(buildData);
  startGameWatcher();
});

ipcMain.on('close-overlay', () => {
  if (overlayWin) {
    overlayWin.close();
    overlayWin = null;
  }
});

app.whenReady().then(async () => {
  await startApiServer();
  createWindow();
  startGameWatcher(); // always watch for AoM
  createTray();
});

function createTray() {
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABhSURBVFhH7c6xDQAgDASwkv2XZgk6JBSL+KWr7PH5XduxT+0O0O4A7Q7Q7gDtDtDuAO0O0O4A7Q7Q7gDtDtDuAO0O0O4A7Q7Q7gDtDtDuAO0OzabPT7/h+0O0O4A7QsBLy4EKRD8lgAAAABJRU5ErkJggg=='
  );
  tray = new Tray(icon);
  tray.setToolTip('AoM Build Orders');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Abrir app',
      click: () => {
        if (mainWin && !mainWin.isDestroyed()) {
          mainWin.show();
          mainWin.focus();
        } else {
          createWindow();
        }
      }
    },
    {
      label: 'Abrir overlay',
      click: () => createOverlay(pendingBuild)
    },
    { type: 'separator' },
    {
      label: 'Salir',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.show();
      mainWin.focus();
    }
  });
}

// Minimize to tray instead of closing
app.on('window-all-closed', (e) => {
  // Don't quit — keep running in tray
});

app.on('before-quit', () => {
  if (gameWatchInterval) {
    clearInterval(gameWatchInterval);
    gameWatchInterval = null;
  }
});
