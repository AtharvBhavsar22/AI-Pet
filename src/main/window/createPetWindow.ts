import { app, BrowserWindow, type Rectangle } from "electron";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { getPetWindowConfig } from "./windowConfig";
import { getPrimaryDisplayBounds } from "./displayManager";

export function createPetWindow(): BrowserWindow {
  const bounds: Rectangle = getPrimaryDisplayBounds();

  const preloadPath = path.join(
    app.getAppPath(),
    "dist-electron",
    "preload.cjs",
  );

  const window = new BrowserWindow(getPetWindowConfig(bounds, preloadPath));
  const PREFIXES = [
    "[EnvironmentManager]",
    "[PetRuntime]",
    "[PetScene]",
    "[CharacterLifecycle]",
    "[AnimationPlayer]",
    "[AnimationLoader]", // ← add this line
    "[BehaviourOrchestrator]",
    "[BehaviourRegistry]",
    "[MovementController]",
    "[MovementFSM]",
    "[NavigationController]",
    "[RotationController]",
    "[MovementSynchronizer]",
    "[PathPlanner]",
  ];

  window.webContents.on("console-message", (event) => {
    const message = event.message;
    if (!PREFIXES.some((prefix) => message.startsWith(prefix))) return;
    console.log(`[renderer] ${message}`);
  });

  // Keep the pet above normal desktop windows.
  window.setAlwaysOnTop(true, "floating");

  // Allow all mouse clicks to pass through the pet window.
  window.setIgnoreMouseEvents(true, {
    forward: true,
  });

  // Load the renderer.
  if (app.isPackaged) {
    const rendererPath = path.join(app.getAppPath(), "dist", "index.html");

    void window.loadURL(pathToFileURL(rendererPath).toString());
  } else {
    const isTester = process.argv.includes("--tester");
    const url = isTester
      ? "http://127.0.0.1:5173/?tester=1"
      : "http://127.0.0.1:5173/";

    console.log(
      `[createPetWindow] Loading URL: ${url}${isTester ? " (TESTER)" : ""}`,
    );

    void window.loadURL(url);
  }

  // Show without taking focus.
  window.once("ready-to-show", () => {
    if (!window.isDestroyed()) {
      window.showInactive();
    }
  });

  return window;
}
