
import { app } from "electron";

export function setStartupEnabled(enabled: boolean): void {
  app.setLoginItemSettings({
    openAtLogin: enabled,
  });
}

export function isStartupEnabled(): boolean {
  return app.getLoginItemSettings().openAtLogin;
}
