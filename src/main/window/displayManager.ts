import { screen, type Rectangle } from "electron";

export function getPrimaryDisplayBounds(): Rectangle {
  return screen.getPrimaryDisplay().bounds;
}

export function getAllDisplays() {
  return screen.getAllDisplays().map((display) => ({
    id: display.id,
    bounds: display.bounds,
    workArea: display.workArea,
    scaleFactor: display.scaleFactor,
    rotation: display.rotation,
    isPrimary: display.id === screen.getPrimaryDisplay().id,
  }));
}

export function onDisplayChanged(callback: () => void): () => void {
  screen.on("display-added", callback);
  screen.on("display-removed", callback);
  screen.on("display-metrics-changed", callback);

  return () => {
    screen.removeListener("display-added", callback);
    screen.removeListener("display-removed", callback);
    screen.removeListener("display-metrics-changed", callback);
  };
}
