import { contextBridge, ipcRenderer } from "electron";

import { IPC_CHANNELS } from "../main/ipc/ipcChannels";

const petAPI = {
  // Window visibility
  show: (): Promise<boolean> => ipcRenderer.invoke(IPC_CHANNELS.PET_SHOW),

  hide: (): Promise<boolean> => ipcRenderer.invoke(IPC_CHANNELS.PET_HIDE),

  // Mouse click-through control
  setMousePassthrough: (ignore: boolean): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.PET_SET_MOUSE, ignore),

  // System notification
  notify: (title: string, body: string): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_NOTIFY, title, body),

  // Application + OS info
  getSystemInfo: (): Promise<{
    appVersion: string;
    appName: string;
    platform: {
      platform: string;
      architecture: string;
      release: string;
      hostname: string;
      isWindows: boolean;
      isMacOS: boolean;
      isLinux: boolean;
    };
  }> => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_INFO),

  // Launch an approved application (requires confirmation)
  launchApplication: (appId: string, confirmed: boolean): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.APP_LAUNCH, appId, confirmed),

  // Secure storage
  saveSecret: (
    key: string,
    value: string,
    confirmed: boolean,
  ): Promise<boolean> =>
    ipcRenderer.invoke(IPC_CHANNELS.SECRET_SAVE, key, value, confirmed),

  readSecret: (key: string): Promise<string | null> =>
    ipcRenderer.invoke(IPC_CHANNELS.SECRET_READ, key),
} as const;

export type PetAPI = typeof petAPI;

contextBridge.exposeInMainWorld("petAPI", petAPI);
