import { app, Menu, Tray, nativeImage } from "electron";

import path from "node:path";

import { hidePetWindow, showPetWindow } from "../window/windowManager";

let tray: Tray | null = null;

export function createSystemTray(): void {
  if (tray) return;

  const iconPath = path.join(app.getAppPath(), "public", "icons", "tray.png");

  const icon = nativeImage.createFromPath(iconPath);

  if (icon.isEmpty()) {
    console.error("[SystemTray] Missing or invalid tray icon:", iconPath);

    return;
  }

  tray = new Tray(icon);

  tray.setToolTip("AI Pet");

  tray.setContextMenu(
    Menu.buildFromTemplate([
      {
        label: "Show Pet",
        click: showPetWindow,
      },
      {
        label: "Hide Pet",
        click: hidePetWindow,
      },
      { type: "separator" },
      {
        label: "Quit",
        click: () => app.quit(),
      },
    ]),
  );

  tray.on("double-click", showPetWindow);
}

export function destroySystemTray(): void {
  tray?.destroy();
  tray = null;
}
