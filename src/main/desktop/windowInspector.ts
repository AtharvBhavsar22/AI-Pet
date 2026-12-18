import { getPetWindow } from "../window/windowManager";

// Retrieves information about the currently managed pet window.
export function getPetWindowInfo() {
  // Get the existing pet window from the window manager.
  const window = getPetWindow();

  // Return null if the pet window does not exist.
  if (!window || window.isDestroyed()) {
    return null;
  }

  // Return the current state and properties of the pet window.
  return {
    // Unique Electron ID assigned to this window.
    id: window.id,

    // Current window position and dimensions: x, y, width, height.
    bounds: window.getBounds(),

    // Whether the window is currently visible.
    isVisible: window.isVisible(),

    // Whether the window currently has keyboard focus.
    isFocused: window.isFocused(),

    // Whether the window is currently minimized.
    isMinimized: window.isMinimized(),

    // Whether the window is currently fullscreen.
    isFullScreen: window.isFullScreen(),
  };
}
