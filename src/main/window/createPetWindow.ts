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
    "[PetScene]",
    "[PetRuntime]",
    "[SceneManager]",
    "[LightingManager]",
    "[EnvironmentManager]",
    "[CameraController]",
    "[RenderManager]",
    "[CharacterLoader]",
    "[CharacterLifecycle]",
    "[CharacterController]",
    "[AnimationLoader]",
    "[AnimationRegistry]",
    "[AnimationResolver]",
    "[AnimationTransition]",
    "[AnimationPlayer]",
    "[AnimationFSM]",
    "[MovementController]",
    "[MovementFSM]",
    "[MovementSynchronizer]",
    "[MovementTransition]",
    "[NavigationController]",
    "[RotationController]",
    "[BoundaryManager]",
    "[CollisionManager]",
    "[PathPlanner]",
    "[BehaviourLoader]",
    "[BehaviourRegistry]",
    "[BehaviourOrchestrator]",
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
    void window.loadURL("http://127.0.0.1:5173/");
  }

  // Show without taking focus.
  window.once("ready-to-show", () => {
    if (!window.isDestroyed()) {
      window.showInactive();
    }
  });

  return window;
}
