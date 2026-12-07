'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pingDoctor', {
  onSample: (cb) => {
    const listener = (_event, data) => cb(data);
    ipcRenderer.on('telemetry:sample', listener);
    return () => ipcRenderer.removeListener('telemetry:sample', listener);
  },
  getSnapshot: () => ipcRenderer.invoke('engine:snapshot'),
  setTarget: (ip) => ipcRenderer.invoke('engine:setTarget', ip),
  setPriorityMode: (enabled) => ipcRenderer.invoke('engine:setPriorityMode', enabled),
  suspendProcess: (pid, name) => ipcRenderer.invoke('engine:suspend', { pid, name }),
  resumeProcess: (pid) => ipcRenderer.invoke('engine:resume', { pid }),
  deprioritizeProcess: (pid, name) => ipcRenderer.invoke('engine:deprioritize', { pid, name }),
  toggleProtected: (name) => ipcRenderer.invoke('engine:toggleProtected', name),
  getRules: () => ipcRenderer.invoke('engine:getRules'),
  setAutoPriority: (enabled) => ipcRenderer.invoke('engine:setAutoPriority', enabled),
  setAutoHeal: (enabled) => ipcRenderer.invoke('engine:setAutoHeal', enabled),
  setTheme: (theme) => ipcRenderer.invoke('engine:setTheme', theme),
  getHudState: () => ipcRenderer.invoke('hud:state'),
  toggleHud: () => ipcRenderer.invoke('hud:toggle'),
  benchmarkDns: () => ipcRenderer.invoke('engine:benchmarkDns'),
  applyDns: (adapterName, servers) => ipcRenderer.invoke('engine:applyDns', { adapterName, servers }),
  setQosLimit: (nameOrPath, kbps) => ipcRenderer.invoke('engine:setQosLimit', { nameOrPath, kbps }),
  generateIspReport: (lang) => ipcRenderer.invoke('engine:generateIspReport', lang),
  saveIspReportFile: (content, lang) => ipcRenderer.invoke('engine:saveIspReportFile', { content, lang }),
  setLanguage: (lang) => ipcRenderer.invoke('ui:setLanguage', lang),
  onThemeOrLangChange: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('ui:sync', listener);
    return () => ipcRenderer.removeListener('ui:sync', listener);
  },
  addBlacklist: (name) => ipcRenderer.invoke('engine:addBlacklist', name),
  removeBlacklist: (name) => ipcRenderer.invoke('engine:removeBlacklist', name),
  runDeepAudit: () => ipcRenderer.invoke('engine:runDeepAudit'),
  runBufferbloat: () => ipcRenderer.invoke('engine:runBufferbloat'),
  onBufferbloatProgress: (cb) => {
    const listener = (_e, data) => cb(data);
    ipcRenderer.on('bufferbloat:progress', listener);
    return () => ipcRenderer.removeListener('bufferbloat:progress', listener);
  },
  detectLocalAi: () => ipcRenderer.invoke('engine:detectLocalAi'),
  getAiConfig: () => ipcRenderer.invoke('engine:getAiConfig'),
  setAiConfig: (cfg) => ipcRenderer.invoke('engine:setAiConfig', cfg),
  diagnoseWithAi: (payload) => ipcRenderer.invoke('engine:diagnoseWithAi', payload),
  diagnoseContext: (payload) => ipcRenderer.invoke('engine:diagnoseContext', payload),
  getSavedHistory: () => ipcRenderer.invoke('engine:getSavedHistory'),
  deleteSavedDiagnostic: (id) => ipcRenderer.invoke('engine:deleteSavedDiagnostic', id),
  clearIncidents: () => ipcRenderer.invoke('engine:clearIncidents'),
  markIncidentResolved: (id) => ipcRenderer.invoke('engine:markIncidentResolved', id),
  applyFix: (fixId) => ipcRenderer.invoke('engine:applyFix', fixId),
  showInFolder: (exePath) => ipcRenderer.invoke('engine:showInFolder', exePath),
  exportIncidents: () => ipcRenderer.invoke('engine:exportIncidents'),
  flushDns: () => ipcRenderer.invoke('engine:flushDns')
});
