// Shared IPC contract: main, preload and renderer import from here, so channel
// names and types can't drift or be mistyped.

export const IpcChannels = {
  Start: 'host:start',
  Stop: 'host:stop',
  Status: 'host:status',
  PublicIp: 'host:public-ip',
} as const;

export type HostStatus = 'Running' | 'Stopped';

// Exposed to the renderer as window.hostApi by the preload.
export interface HostApi {
  start(): Promise<HostStatus>;
  stop(): Promise<HostStatus>;
  getStatus(): Promise<HostStatus>;
  getPublicIp(): Promise<string>;
}
