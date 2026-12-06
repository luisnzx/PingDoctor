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
  addBlacklist: (name) => ipcRenderer.invoke('engine:addBlacklist', name),
  removeBlacklist: (name) => ipcRenderer.invoke('engine:removeBlacklist', name),
  showInFolder: (exePath) => ipcRenderer.invoke('engine:showInFolder', exePath),
  exportIncidents: () => ipcRenderer.invoke('engine:exportIncidents'),
  flushDns: () => ipcRenderer.invoke('engine:flushDns')
});
