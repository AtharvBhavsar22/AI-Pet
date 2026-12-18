import { app, BrowserWindow } from "electron";

interface LifecycleOptions {
  onReady: () => void;
  onBeforeQuit: () => void;
}

export function initializeApplicationLifecycle(
  options: LifecycleOptions,
): void {
  const hasLock = app.requestSingleInstanceLock();

  if (!hasLock) {
    app.quit();
    return;
  }

  app.on("second-instance", () => {
    const window = BrowserWindow.getAllWindows()[0];

    if (window && !window.isDestroyed()) {
      if (window.isMinimized()) {
        window.restore();
      }

      window.showInactive();
    }
  });

  app.whenReady().then(options.onReady);

  app.on("before-quit", options.onBeforeQuit);

  app.on("window-all-closed", () => {
    // Keep the application running in the system tray.
    // Explicitly quit using the tray menu.
  });
}
