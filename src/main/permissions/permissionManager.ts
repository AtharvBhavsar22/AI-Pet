import { session } from "electron";

import { isPermissionAllowed } from "./permissionPolicy";

// Registers permission checks and permission requests
// for the application's default Electron session.
export function initializePermissionManager(): void {
  // Get the default browser session used by the application.
  const defaultSession = session.defaultSession;

  // Checks whether a website or renderer is allowed to use
  // a particular permission.
  defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    // Return true if the permission is allowed by our permission policy.
    return isPermissionAllowed(permission);
  });

  // Handles requests when a website or renderer asks to use
  // a permission, such as accessing the microphone or camera.
  defaultSession.setPermissionRequestHandler(
    (_webContents, permission, callback) => {
      // Approve or reject the permission request based on our policy.
      callback(isPermissionAllowed(permission));
    },
  );
}
