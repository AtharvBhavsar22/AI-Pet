import { app, ipcMain, Notification } from "electron";

import { IPC_CHANNELS } from "./ipcChannels";
import { isValidBoolean, isValidSecret, isValidString } from "./ipcValidator";

import {
  hidePetWindow,
  setPetMousePassthrough,
  showPetWindow,
} from "../window/windowManager";

import { authorizeAction } from "../security/securityManager";
import { readSecret, saveSecret } from "../security/secureStorage";

import { launchApplication } from "../desktop/applicationLauncher";
import { getOperatingSystemInfo } from "../desktop/operatingSystem";

// Checks whether an action is permitted by the security manager.
// Throws an error if the action is not authorized.
function assertAuthorized(action: string, confirmed = false): void {
  const result = authorizeAction(action, confirmed);

  if (!result.allowed) {
    throw new Error(result.reason);
  }
}

// Registers handlers for all IPC channels.
// These handlers receive requests from the renderer process
// and execute the corresponding operations in the main process.
export function registerIpcHandlers(): void {
  // Shows the pet window after checking authorization.
  ipcMain.handle(IPC_CHANNELS.PET_SHOW, () => {
    assertAuthorized("show-pet");
    showPetWindow();
    return true;
  });

  // Hides the pet window after checking authorization.
  ipcMain.handle(IPC_CHANNELS.PET_HIDE, () => {
    assertAuthorized("hide-pet");
    hidePetWindow();
    return true;
  });

  // Changes the pet window's mouse passthrough setting.
  // Validates the incoming value before using it.
  ipcMain.handle(IPC_CHANNELS.PET_SET_MOUSE, (_event, ignore: unknown) => {
    if (!isValidBoolean(ignore)) {
      throw new Error("Invalid mouse setting.");
    }

    setPetMousePassthrough(ignore);
    return true;
  });

  // Displays a desktop notification using the supplied title and body.
  ipcMain.handle(
    IPC_CHANNELS.SYSTEM_NOTIFY,
    (_event, title: unknown, body: unknown) => {
      // Check whether displaying a notification is authorized.
      assertAuthorized("notify");

      // Validate the notification title and body.
      if (!isValidString(title, 100) || !isValidString(body, 1000)) {
        throw new Error("Invalid notification.");
      }

      // Display the notification only if the operating system
      // supports Electron desktop notifications.
      if (Notification.isSupported()) {
        new Notification({
          title,
          body,
        }).show();
      }

      // Return whether desktop notifications are supported.
      return Notification.isSupported();
    },
  );

  // Returns application details and operating system information.
  ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_INFO, () => ({
    appVersion: app.getVersion(),
    appName: app.getName(),
    platform: getOperatingSystemInfo(),
  }));

  // Launches an approved application using its application ID.
  ipcMain.handle(
    IPC_CHANNELS.APP_LAUNCH,
    async (_event, appId: unknown, confirmed: unknown) => {
      // Check authorization, including the confirmation argument.
      assertAuthorized("launch-application", confirmed === true);

      // Validate the application ID before passing it to the launcher.
      if (!isValidString(appId, 100)) {
        throw new Error("Invalid application ID.");
      }

      // Launch the requested application and wait for completion.
      await launchApplication(appId);

      return true;
    },
  );

  // Saves a secret in secure storage.
  ipcMain.handle(
    IPC_CHANNELS.SECRET_SAVE,
    async (_event, key: unknown, value: unknown, confirmed: unknown) => {
      // Check authorization before allowing a secret to be saved.
      assertAuthorized("save-secret", confirmed === true);

      // Validate the secret key and value.
      if (!isValidSecret(key, value)) {
        throw new Error("Invalid secret.");
      }

      // Save the validated secret using the secure storage module.
      await saveSecret(key, value as string);

      return true;
    },
  );

  // Retrieves a previously stored secret using its key.
  ipcMain.handle(IPC_CHANNELS.SECRET_READ, async (_event, key: unknown) => {
    // Check authorization before reading secure storage.
    assertAuthorized("read-secret");

    // Validate the key format and length.
    if (typeof key !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(key)) {
      throw new Error("Invalid secret key.");
    }

    // Retrieve and return the stored secret.
    return readSecret(key);
  });
}

// Removes all registered IPC handlers.
// This prevents old handlers from remaining registered
// during application cleanup or reinitialization.
export function removeIpcHandlers(): void {
  for (const channel of Object.values(IPC_CHANNELS)) {
    ipcMain.removeHandler(channel);
  }
}
