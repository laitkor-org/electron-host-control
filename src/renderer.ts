// Renderer: the web page. It has no Node or Electron access; it talks to main
// only through window.hostApi, which the preload exposed.

import './index.css';
import type { HostStatus } from './ipc';

const panel = document.getElementById('status-panel') as HTMLElement;
const footer = document.getElementById('ip-footer') as HTMLElement;
const buttons = Array.from(document.querySelectorAll('button'));

const showStatus = (status: HostStatus) => {
  panel.textContent = `Status: ${status}`;
};

const showError = (err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  panel.textContent = `Status: Error – ${message}`;
};

// Shared click pattern: disable buttons, call main, show the result.
const onClick = (id: string, action: () => Promise<HostStatus>) => {
  document.getElementById(id)?.addEventListener('click', async () => {
    buttons.forEach((b) => (b.disabled = true));
    try {
      showStatus(await action());
    } catch (err) {
      showError(err);
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  });
};

onClick('btn-start', () => window.hostApi.start());
onClick('btn-stop', () => window.hostApi.stop());
onClick('btn-status', () => window.hostApi.getStatus());

// Initial state on load.
const init = async () => {
  try {
    const [status, ip] = await Promise.all([
      window.hostApi.getStatus(),
      window.hostApi.getPublicIp(),
    ]);
    showStatus(status);
    footer.textContent = `Public IP: ${ip}`;
  } catch (err) {
    showError(err);
  }
};

void init();
