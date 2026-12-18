import type { BrowserWindowConstructorOptions } from "electron";

export function getPetWindowConfig(
  bounds: Electron.Rectangle,
  preloadPath: string,
): BrowserWindowConstructorOptions {
  return {
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,

    // Window appearance
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",

    // Window behaviour
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    closable: true,

    // Background overlay behaviour
    focusable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    autoHideMenuBar: true,

    show: false,

    // Security
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  };
}
