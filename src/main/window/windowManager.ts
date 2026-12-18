import { BrowserWindow } from "electron";

import { createPetWindow } from "./createPetWindow";
import { getPrimaryDisplayBounds, onDisplayChanged } from "./displayManager";

let petWindow: BrowserWindow | null = null;
let removeDisplayListener: (() => void) | null = null;

export function getPetWindow(): BrowserWindow | null {
  if (!petWindow || petWindow.isDestroyed()) {
    return null;
  }

  return petWindow;
}

export function createManagedPetWindow(): BrowserWindow {
  if (getPetWindow()) {
    return petWindow!;
  }

  petWindow = createPetWindow();

  petWindow.on("closed", () => {
    petWindow = null;
  });

  removeDisplayListener ??= onDisplayChanged(() => {
    const window = getPetWindow();

    if (!window) return;

    const bounds = getPrimaryDisplayBounds();
    window.setBounds(bounds);
  });

  return petWindow;
}

export function showPetWindow(): void {
  getPetWindow()?.showInactive();
}

export function hidePetWindow(): void {
  getPetWindow()?.hide();
}

export function setPetMousePassthrough(ignore: boolean): void {
  const window = getPetWindow();

  if (!window) return;

  if (ignore) {
    window.setIgnoreMouseEvents(true, {
      forward: true,
    });
  } else {
    window.setIgnoreMouseEvents(false);
  }
}

export function destroyPetWindow(): void {
  removeDisplayListener?.();
  removeDisplayListener = null;

  const window = getPetWindow();

  if (window) {
    window.destroy();
  }

  petWindow = null;
}
