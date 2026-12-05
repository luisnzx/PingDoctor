'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const { PingDoctorEngine } = require('./engine');

let mainWindow = null;
let tray = null;
let engine = null;
let isQuitting = false;

function createTrayIcon() {
  // 16x16 minimal crisp status icon generated in memory (no external asset dependency)
  const size = 16;
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx = x - 7.5;
      const dy = y - 7.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= 6.5 && dist >= 4.2) {
        buf[idx] = 16;
        buf[idx + 1] = 185;
        buf[idx + 2] = 129;
        buf[idx + 3] = 255;
      } else if (dist <= 2.3) {
        buf[idx] = 240;
        buf[idx + 1] = 246;
        buf[idx + 2] = 252;
        buf[idx + 3] = 255;
      } else {
        buf[idx + 3] = 0;
      }
    }
  }
  return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 760,
    minWidth: 920,
    minHeight: 620,
    backgroundColor: '#111317',
    title: 'PingDoctor',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  mainWindow.on('close', (e) => {
    if (!isQuitting && tray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

function setupTray() {
  const icon = createTrayIcon();
  tray = new Tray(icon);
  tray.setToolTip('PingDoctor — Network Latency Monitor');
  const rebuildMenu = () => {
    const priorityActive = engine ? engine.priorityMode : false;
    const menu = Menu.buildFromTemplate([
      { label: 'Abrir PingDoctor', click: () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } } },
      {
        label: priorityActive ? 'Desactivar Modo Prioridad' : 'Activar Modo Prioridad',
        click: () => {
          if (engine) engine.setPriorityMode(!engine.priorityMode);
          rebuildMenu();
        }
      },
      { type: 'separator' },
      {
        label: 'Salir y restaurar todo',
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(menu);
  };
  rebuildMenu();
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function setupIpc() {
  ipcMain.handle('engine:snapshot', () => engine ? engine.lastSnapshot : null);
  ipcMain.handle('engine:setTarget', (_e, ip) => engine ? engine.setTarget(ip) : false);
  ipcMain.handle('engine:setPriorityMode', (_e, enabled) => engine ? engine.setPriorityMode(enabled) : { priorityMode: false });
  ipcMain.handle('engine:suspend', (_e, { pid, name }) => engine ? engine.suspendProcess(pid, name) : false);
  ipcMain.handle('engine:resume', (_e, { pid }) => engine ? engine.resumeProcess(pid) : false);
  ipcMain.handle('engine:deprioritize', (_e, { pid, name }) => engine ? engine.deprioritizeProcess(pid, name) : false);
  ipcMain.handle('engine:toggleProtected', (_e, name) => engine ? engine.toggleProtectedApp(name) : []);
  ipcMain.handle('engine:flushDns', () => engine ? engine.flushDns() : { ok: false, output: '' });
}

app.whenReady().then(() => {
  setupIpc();
  createWindow();
  setupTray();

  engine = new PingDoctorEngine();
  engine.on('sample', (sample) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('telemetry:sample', sample);
    }
    if (tray) {
      const pingText = sample.pingMs >= 0 ? `${sample.pingMs} ms` : 'Timeout';
      tray.setToolTip(`PingDoctor · ${pingText} (${sample.target})`);
    }
  });
  engine.on('error', (err) => {
    console.error('[PingDoctorEngine]', err);
  });
  engine.start();
});

app.on('before-quit', () => {
  isQuitting = true;
  if (engine) {
    engine.stop();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
