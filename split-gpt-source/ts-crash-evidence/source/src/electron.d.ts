declare module "electron" {
  export const app: { whenReady(): Promise<void>; getPath(name: string): string };
  export const ipcMain: { handle(channel: string, fn: (e: unknown, req: unknown) => unknown): void };
  export const contextBridge: { exposeInMainWorld(name: string, api: unknown): void };
  export const ipcRenderer: { invoke(channel: string, req?: unknown): Promise<unknown> };
  export class BrowserWindow {
    constructor(opts: Record<string, unknown>);
    loadFile(path: string): Promise<void>;
  }
}
