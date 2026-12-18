import { app } from "electron";

import { initializeApplicationLifecycle } from "./system/applicationLifecycle";

import { createSystemTray, destroySystemTray } from "./system/systemTray";

import { initializePowerManager } from "./system/powerManager";

import { initializeDesktopMonitor } from "./desktop/desktopMonitor";

import { initializePermissionManager } from "./permissions/permissionManager";

import { registerIpcHandlers, removeIpcHandlers } from "./ipc/ipcHandlers";

import {
  createManagedPetWindow,
  destroyPetWindow,
  hidePetWindow,
} from "./window/windowManager";

import { stopManagedProcesses } from "./system/processManager";

let removePowerListeners: (() => void) | null = null;
let removeDesktopListeners: (() => void) | null = null;

let initialized = false;

function initializeApplication(): void {
  if (initialized) return;
  initialized = true;

  console.log("[AI Pet] Initializing...");

  initializePermissionManager();

  registerIpcHandlers();

  createManagedPetWindow();

  createSystemTray();

  removeDesktopListeners = initializeDesktopMonitor();

  removePowerListeners = initializePowerManager(
    () => {
      console.log("[AI Pet] Pausing for system suspend.");
      hidePetWindow();
    },
    () => {
      console.log("[AI Pet] System resumed.");
      createManagedPetWindow();
    },
  );

  console.log("[AI Pet] Initialized successfully.");
}

function shutdownApplication(): void {
  console.log("[AI Pet] Shutting down...");

  removePowerListeners?.();
  removePowerListeners = null;

  removeDesktopListeners?.();
  removeDesktopListeners = null;

  removeIpcHandlers();

  destroySystemTray();
  destroyPetWindow();

  stopManagedProcesses();

  console.log("[AI Pet] Shutdown complete.");
}

initializeApplicationLifecycle({
  onReady: initializeApplication,
  onBeforeQuit: shutdownApplication,
});

app.on("activate", () => {
  createManagedPetWindow();
});
