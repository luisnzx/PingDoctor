'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { PingDoctorEngine } = require('./engine');

let mainWindow = null;
let hudWindow = null;
let tray = null;
let engine = null;
let currentLang = 'es';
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
  return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

const THEME_TITLEBAR = {
  obsidian: { color: '#0d0d0c', symbolColor: '#e5dec9' },
  commercial: { color: '#101319', symbolColor: '#edf1f7' },
  midnight: { color: '#000000', symbolColor: '#e4e4e7' },
  paper: { color: '#f3f2ee', symbolColor: '#1c1b18' },
  amber: { color: '#0b0904', symbolColor: '#f7be59' }
};

function getTitleBarOverlay(theme) {
  const entry = THEME_TITLEBAR[theme] || THEME_TITLEBAR.obsidian;
  return { color: entry.color, symbolColor: entry.symbolColor, height: 34 };
}

function createWindow() {
  const initialTheme = (engine && engine.theme) || 'obsidian';
  mainWindow = new BrowserWindow({
    width: 1220,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: (THEME_TITLEBAR[initialTheme] || THEME_TITLEBAR.obsidian).color,
    title: 'PingDoctor',
    icon: resolveAssetPath('icon.ico'),
    titleBarStyle: 'hidden',
    titleBarOverlay: getTitleBarOverlay(initialTheme),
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

function createHudWindow() {
  if (hudWindow && !hudWindow.isDestroyed()) {
    hudWindow.show();
    hudWindow.focus();
    return;
  }

  hudWindow = new BrowserWindow({
    width: 326,
    height: 48,
    frame: false,
    transparent: true,
    thickFrame: false,
    hasShadow: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    autoHideMenuBar: true,
    backgroundColor: '#00000000',
    title: 'PingDoctor HUD',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  hudWindow.setMenuBarVisibility(false);
  hudWindow.setAlwaysOnTop(true, 'screen-saver');
  hudWindow.loadFile(path.join(__dirname, '..', 'renderer', 'hud.html'));
  hudWindow.on('closed', () => {
    hudWindow = null;
  });
}

function toggleHudWindow() {
  if (hudWindow && !hudWindow.isDestroyed()) {
    hudWindow.close();
    return false;
  }
  createHudWindow();
  return true;
}

function broadcastUiSync() {
  const activeTheme = engine ? engine.theme : 'obsidian';
  const payload = {
    theme: activeTheme,
    lang: currentLang
  };
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (typeof mainWindow.setTitleBarOverlay === 'function') {
      try { mainWindow.setTitleBarOverlay(getTitleBarOverlay(activeTheme)); } catch {}
    }
    mainWindow.webContents.send('ui:sync', payload);
  }
  if (hudWindow && !hudWindow.isDestroyed()) {
    hudWindow.webContents.send('ui:sync', payload);
  }
}

function rebuildTrayMenu() {
  if (!tray) return;
  const priorityActive = engine ? engine.priorityMode : false;
  const hudOpen = Boolean(hudWindow && !hudWindow.isDestroyed());
  const isEs = currentLang === 'es';
  const menu = Menu.buildFromTemplate([
    {
      label: isEs ? 'Abrir PingDoctor' : 'Open PingDoctor',
      click: () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } }
    },
    {
      label: hudOpen
        ? (isEs ? 'Ocultar Mini HUD' : 'Hide Mini HUD')
        : (isEs ? 'Mostrar Mini HUD' : 'Show Mini HUD'),
      click: () => { toggleHudWindow(); rebuildTrayMenu(); }
    },
    {
      label: priorityActive
        ? (isEs ? 'Desactivar Modo Prioridad' : 'Disable Priority Mode')
        : (isEs ? 'Activar Modo Prioridad' : 'Enable Priority Mode'),
      click: () => {
        if (engine) engine.setPriorityMode(!engine.priorityMode);
        rebuildTrayMenu();
      }
    },
    { type: 'separator' },
    {
      label: isEs ? 'Salir y restaurar todo' : 'Quit & restore all',
      click: () => {
        isQuitting = true;
        if (hudWindow && !hudWindow.isDestroyed()) hudWindow.close();
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(menu);
}

function setupTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('PingDoctor');
  rebuildTrayMenu();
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
  ipcMain.handle('engine:setPriorityMode', (_e, enabled) => {
    const res = engine ? engine.setPriorityMode(enabled) : { priorityMode: false };
    rebuildTrayMenu();
    return res;
  });
  ipcMain.handle('engine:suspend', (_e, { pid, name }) => engine ? engine.suspendProcess(pid, name) : false);
  ipcMain.handle('engine:resume', (_e, { pid }) => engine ? engine.resumeProcess(pid) : false);
  ipcMain.handle('engine:deprioritize', (_e, { pid, name }) => engine ? engine.deprioritizeProcess(pid, name) : false);
  ipcMain.handle('engine:toggleProtected', (_e, name) => engine ? engine.toggleProtectedApp(name) : []);
  ipcMain.handle('engine:getRules', () => engine ? engine.getRules() : null);
  ipcMain.handle('engine:setAutoPriority', (_e, enabled) => engine ? engine.setAutoPriority(enabled) : null);
  ipcMain.handle('engine:setAutoHeal', (_e, enabled) => engine ? engine.setAutoHeal(enabled) : null);
  ipcMain.handle('engine:setTheme', (_e, theme) => {
    const chosen = engine ? engine.setTheme(theme) : theme;
    broadcastUiSync();
    return chosen;
  });
  ipcMain.handle('ui:setLanguage', (_e, lang) => {
    currentLang = lang === 'en' ? 'en' : 'es';
    rebuildTrayMenu();
    broadcastUiSync();
    return currentLang;
  });
  ipcMain.handle('hud:state', () => ({
    open: Boolean(hudWindow && !hudWindow.isDestroyed()),
    theme: engine ? engine.theme : 'obsidian',
    lang: currentLang
  }));
  ipcMain.handle('hud:toggle', () => {
    const open = toggleHudWindow();
    rebuildTrayMenu();
    return open;
  });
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
  ipcMain.handle('engine:benchmarkDns', () => engine ? engine.benchmarkDns() : null);
  ipcMain.handle('engine:applyDns', (_e, { adapterName, servers }) => engine ? engine.applyDns(adapterName, servers) : { ok: false });
  ipcMain.handle('engine:setQosLimit', (_e, { nameOrPath, kbps }) => engine ? engine.setQosLimit(nameOrPath, kbps) : { ok: false });
  ipcMain.handle('engine:generateIspReport', (_e, lang) => engine ? engine.generateIspReport(lang || currentLang) : '');
  ipcMain.handle('engine:saveIspReportFile', async (_e, { content, lang }) => {
    const isEs = (lang || currentLang) === 'es';
    const res = await dialog.showSaveDialog(mainWindow, {
      title: isEs ? 'Guardar informe para el operador' : 'Save ISP diagnostic report',
      defaultPath: `pingdoctor-report-${new Date().toISOString().slice(0, 10)}.txt`,
      filters: [{ name: 'Text', extensions: ['txt', 'md'] }]
    });
    if (res.canceled || !res.filePath) return { ok: false };
    fs.writeFileSync(res.filePath, String(content || ''), 'utf8');
    return { ok: true, path: res.filePath };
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
      title: currentLang === 'es' ? 'Exportar historial de picos' : 'Export spike history',
      defaultPath: `pingdoctor-incidents-${new Date().toISOString().slice(0, 10)}.csv`,
      filters: [{ name: 'CSV', extensions: ['csv'] }]
    });
    if (res.canceled || !res.filePath) return { ok: false };
    const header = 'timestamp,ping_ms,router_ms,rx_kbps,tx_kbps,cause,suspect,resolved\n';
    const rows = list.map(i =>
      `"${new Date(i.ts).toISOString()}",${i.pingMs},${i.gatewayPingMs},${i.rxKbps},${i.txKbps},"${i.causeCode}","${(i.suspectName || '').replace(/"/g, '""')}",${Boolean(i.resolved)}`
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
    const configPath = path.join(app.getPath('userData'), 'pingdoctor-config.json');
    engine = new PingDoctorEngine({ configPath });

    setupIpc();
    createWindow();
    setupTray();

    engine.on('sample', (sample) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('telemetry:sample', sample);
      }
      if (hudWindow && !hudWindow.isDestroyed()) {
        hudWindow.webContents.send('telemetry:sample', sample);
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
  if (hudWindow && !hudWindow.isDestroyed()) {
    try { hudWindow.close(); } catch {}
  }
  if (engine) engine.stop();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
