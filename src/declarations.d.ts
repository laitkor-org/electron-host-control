/// <reference types="@electron-forge/plugin-vite/forge-vite-env" />
declare module '*.css';

// Types window.hostApi (added by the preload). Inline import keeps this a global file.
interface Window {
  hostApi: import('./ipc').HostApi;
}
