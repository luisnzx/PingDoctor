'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { PingDoctorEngine } = require('./engine');

let mainWindow = null;
let tray = null;
let engine = null;
let isQuitting = false;

function resolveAssetPath(filename) {
  const devPath = path.join(__dirname, '..', '..', 'assets', filename);
  if (fs.existsSync(devPath)) return devPath;
  if (process.resourcesPath) {
    const resPath = path.join(process.resourcesPath, 'assets', filename);
    if (fs.existsSync(resPath)) return resPath;
  }
  return undefined;
}

function createTrayIcon() {
  const icoPath = resolveAssetPath('icon.ico');
  if (icoPath) {
    const img = nativeImage.createFromPath(icoPath);
    if (!img.isEmpty()) return img.resize({ width: 16, height: 16 });
  }
  const pngPath = resolveAssetPath('logo.png');
  if (pngPath) {
    const img = nativeImage.createFromPath(pngPath);
    if (!img.isEmpty()) return img.resize({ width: 16, height: 16 });
  }
  const size = 16;
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dist = Math.hypot(x - 7.5, y - 7.5);
      if (dist <= 6.5 && dist >= 4.2) {
        buf[idx] = 16; buf[idx + 1] = 185; buf[idx + 2] = 129; buf[idx + 3] = 255;
      } else {
        buf[idx + 3] = 0;
      }
    }
  }
  return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0F0F0E',
    title: 'PingDoctor',
    icon: resolveAssetPath('icon.ico'),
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
  tray = new Tray(createTrayIcon());
  tray.setToolTip('PingDoctor');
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
  ipcMain.handle('engine:getRules', () => engine ? engine.getRules() : null);
  ipcMain.handle('engine:setAutoPriority', (_e, enabled) => engine ? engine.setAutoPriority(enabled) : null);
  ipcMain.handle('engine:setAutoHeal', (_e, enabled) => engine ? engine.setAutoHeal(enabled) : null);
  ipcMain.handle('engine:setTheme', (_e, theme) => engine ? engine.setTheme(theme) : 'obsidian');
  ipcMain.handle('engine:addBlacklist', (_e, name) => engine ? engine.addBlacklistApp(name) : null);
  ipcMain.handle('engine:removeBlacklist', (_e, name) => engine ? engine.removeBlacklistApp(name) : null);
  ipcMain.handle('engine:runDeepAudit', () => engine ? engine.runDeepAudit() : null);
  ipcMain.handle('engine:runBufferbloat', () => {
    if (!engine) return null;
    return engine.runBufferbloat((progress) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('bufferbloat:progress', progress);
      }
    });
  });
  ipcMain.handle('engine:detectLocalAi', () => engine ? engine.detectLocalAi() : { available: false, models: [] });
  ipcMain.handle('engine:getAiConfig', () => engine ? engine.getAiConfig() : null);
  ipcMain.handle('engine:setAiConfig', (_e, cfg) => engine ? engine.setAiConfig(cfg) : null);
  ipcMain.handle('engine:diagnoseWithAi', (_e, payload) => engine ? engine.diagnoseWithAi(payload) : { ok: false, error: 'Engine unavailable' });
  ipcMain.handle('engine:diagnoseContext', (_e, payload) => engine ? engine.diagnoseContext(payload) : null);
  ipcMain.handle('engine:getSavedHistory', () => engine ? engine.getSavedHistory() : { incidents: [], savedDiagnostics: [] });
  ipcMain.handle('engine:deleteSavedDiagnostic', (_e, id) => engine ? engine.deleteSavedDiagnostic(id) : []);
  ipcMain.handle('engine:clearIncidents', () => engine ? engine.clearIncidents() : []);
  ipcMain.handle('engine:markIncidentResolved', (_e, id) => engine ? engine.markIncidentResolved(id) : []);
  ipcMain.handle('engine:applyFix', (_e, fixId) => engine ? engine.applyFix(fixId) : { ok: false });
  ipcMain.handle('engine:showInFolder', (_e, exePath) => {
    if (exePath && fs.existsSync(exePath)) {
      shell.showItemInFolder(exePath);
      return true;
    }
    return false;
  });
  ipcMain.handle('engine:exportIncidents', async () => {
    if (!engine || !engine.lastSnapshot) return { ok: false };
    const list = engine.lastSnapshot.incidents || [];
    const res = await dialog.showSaveDialog(mainWindow, {
      title: 'Exportar historial de picos',
      defaultPath: `pingdoctor-incidents-${new Date().toISOString().slice(0, 10)}.csv`,
      filters: [{ name: 'CSV', extensions: ['csv'] }]
    });
    if (res.canceled || !res.filePath) return { ok: false };
    const header = 'timestamp,ping_ms,router_ms,rx_kbps,tx_kbps,cause,suspect\n';
    const rows = list.map(i =>
      `"${new Date(i.ts).toISOString()}",${i.pingMs},${i.gatewayPingMs},${i.rxKbps},${i.txKbps},"${i.causeCode}","${(i.suspectName || '').replace(/"/g, '""')}"`
    ).join('\n');
    fs.writeFileSync(res.filePath, header + rows, 'utf8');
    return { ok: true, path: res.filePath };
  });
  ipcMain.handle('engine:flushDns', () => engine ? engine.flushDns() : { ok: false, output: '' });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    setupIpc();
    createWindow();
    setupTray();

    const configPath = path.join(app.getPath('userData'), 'pingdoctor-config.json');
    engine = new PingDoctorEngine({ configPath });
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
}

app.on('before-quit', () => {
  isQuitting = true;
  if (engine) engine.stop();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
