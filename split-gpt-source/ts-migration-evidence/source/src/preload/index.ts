import { IPC_CHANNELS, type IpcApi } from "../shared/ipc";

/** Whitelist bridge only. Renderer never gets ipcRenderer itself. */
export function buildBridge(invoke: (channel: string, req?: unknown) => Promise<unknown>): IpcApi {
  const api = {} as Record<string, (req?: unknown) => Promise<unknown>>;
  for (const channel of IPC_CHANNELS) {
    api[channel] = (req) => invoke(channel, req);
  }
  return api as unknown as IpcApi;
}

if (process.versions.electron) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { contextBridge, ipcRenderer } = require("electron") as typeof import("electron");
  contextBridge.exposeInMainWorld(
    "dscj",
    buildBridge((channel, req) => ipcRenderer.invoke(channel, req)),
  );
}
