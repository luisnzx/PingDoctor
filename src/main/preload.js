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
  flushDns: () => ipcRenderer.invoke('engine:flushDns')
});
