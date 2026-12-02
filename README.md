# Electron Demo

A small desktop app to start/stop a host and show its public IP. Version 1 is fully mocked.

![Electron Demo](docs/screenshot.png)

## Requirements

- Node.js 22.13 or newer (includes npm)

## Getting started

```sh
npm install
npm start
```

## Building installers

| Command            | Run on              | Output                                                 |
| ------------------ | ------------------- | ------------------------------------------------------ |
| `npm run make:win` | Windows             | `out/make/squirrel.windows/x64/ElectronDemo-Setup.exe` |
| `npm run make:mac` | Mac (Apple Silicon) | a `.dmg` in `out/make/`                                |

The installers are unsigned, so warnings are expected. On Windows, SmartScreen asks you to
click **More info → Run anyway**. On macOS, Gatekeeper blocks the first launch: allow it in
**System Settings → Privacy & Security → Open Anyway**.

## How it works

Electron runs your code in three places. **Main** (`src/main.ts`) is a Node.js process that
owns the window and holds the host state. **Renderer** (`index.html` + `src/renderer.ts`)
is the web page; it has no Node or Electron access. **Preload** (`src/preload.ts`) runs
before the page and uses `contextBridge` to hand it exactly one object, `window.hostApi`.

One button click:

```
renderer.ts       click "Start" → window.hostApi.start()
   │
preload.ts        ipcRenderer.invoke('host:start')
   │
main.ts           ipcMain.handle('host:start') → hostStatus = 'Running'
   │
renderer.ts       Promise resolves with 'Running' → "Status: Running"
```

| Channel          | `hostApi` method | Returns                                        |
| ---------------- | ---------------- | ---------------------------------------------- |
| `host:start`     | `start()`        | `'Running'`                                    |
| `host:stop`      | `stop()`         | `'Stopped'`                                    |
| `host:status`    | `getStatus()`    | the current status, `'Running'` or `'Stopped'` |
| `host:public-ip` | `getPublicIp()`  | `'203.0.113.42'` (placeholder)                 |

## Security

`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, a Content-Security-Policy
in `index.html`, and only `hostApi` is exposed to the page (never `ipcRenderer`).

## Project structure

```
├── docs/screenshot.png        screenshot used in this README
├── src/
│   ├── main.ts                main process: window, host state, IPC handlers (MOCK section)
│   ├── preload.ts             exposes window.hostApi via contextBridge
│   ├── renderer.ts            UI logic: buttons, status panel, IP footer
│   ├── index.css              styles
│   ├── ipc.ts                 shared channel names and types
│   └── declarations.d.ts      types for window.hostApi, CSS imports and Vite globals
├── index.html                 page markup and CSP
├── forge.config.mts           Electron Forge: packaging, makers (installers), fuses
├── vite.main.config.mts       Vite build config for main
├── vite.preload.config.mts    Vite build config for preload
├── vite.renderer.config.mts   Vite build config for the renderer
├── tsconfig.json              TypeScript settings
├── package.json               scripts and dependencies
├── package-lock.json          locked dependency versions
├── .oxlintrc.json             lint rules (npm run lint)
├── .oxfmtrc.json              formatter settings
├── .gitattributes             LF line endings
└── .gitignore                 ignored files
```

## Replacing the mocks

Everything mocked lives in the `MOCK (version 1)` section of `src/main.ts`, and each spot is
marked with a `TODO(next phase)` comment.

1. **Host control:** replace the bodies of the `host:start`, `host:stop` and `host:status`
   handlers with real start/stop/status logic. Keep returning `'Running'` or `'Stopped'` so
   the renderer needs no changes.
2. **Public IP:** in the `host:public-ip` handler, fetch `https://checkip.amazonaws.com` with
   Electron's `net.fetch` in the main process, trim whitespace from the response, and return
   it. If the request fails, throw an error (the renderer shows it as "Status: Error – …").
   Never make the request from the renderer.
3. Remove `MOCK_PUBLIC_IP` and the `MOCK` banner once nothing uses them.
