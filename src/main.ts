import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { IpcChannels, type HostStatus } from './ipc';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// --- MOCK (version 1): host state lives in main; the renderer asks via IPC ---

let hostStatus: HostStatus = 'Stopped';

// 203.0.113.0/24 is a reserved documentation range (RFC 5737).
const MOCK_PUBLIC_IP = '203.0.113.42';

// ipcMain.on is one-way; ipcMain.handle is request/response: the renderer's
// ipcRenderer.invoke() resolves with the handler's return value. Every call
// here needs an answer, so we use invoke/handle.
const registerIpcHandlers = () => {
  ipcMain.handle(IpcChannels.Start, (): HostStatus => {
    // TODO(next phase): start the real host.
    hostStatus = 'Running';
    return hostStatus;
  });

  ipcMain.handle(IpcChannels.Stop, (): HostStatus => {
    // TODO(next phase): stop the real host.
    hostStatus = 'Stopped';
    return hostStatus;
  });

  ipcMain.handle(IpcChannels.Status, (): HostStatus => {
    // TODO(next phase): read the real host's status.
    return hostStatus;
  });

  ipcMain.handle(IpcChannels.PublicIp, (): string => {
    // TODO(next phase): fetch https://checkip.amazonaws.com (main process only).
    return MOCK_PUBLIC_IP;
  });
};

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      // Security: explicit even where these match Electron's defaults.
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Register once, before the window exists, so no call arrives unhandled.
  registerIpcHandlers();
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
