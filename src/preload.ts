// Preload: runs before the page loads, in an isolated world. contextIsolation
// keeps page JS away from Electron/Node, so contextBridge is the only safe way
// to hand it functions. With sandbox: true only a few Electron modules are
// available here; the ./ipc import works because Vite bundles it in.

import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannels, type HostApi } from './ipc';

// invoke() sends a request to main and resolves with its ipcMain.handle result.
const hostApi: HostApi = {
  start: () => ipcRenderer.invoke(IpcChannels.Start),
  stop: () => ipcRenderer.invoke(IpcChannels.Stop),
  getStatus: () => ipcRenderer.invoke(IpcChannels.Status),
  getPublicIp: () => ipcRenderer.invoke(IpcChannels.PublicIp),
};

// Only these four functions. Never expose ipcRenderer or a generic invoke
// helper: that would let the page call any IPC channel.
contextBridge.exposeInMainWorld('hostApi', hostApi);
