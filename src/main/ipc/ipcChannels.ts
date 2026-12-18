
 // Defines the channel names used for communication between
 // the Electron main process and renderer process.
export const IPC_CHANNELS = {
  PET_SHOW: "pet:show", // Requests the main process to show the pet window.
  PET_HIDE: "pet:hide", // Requests the main process to hide the pet window.
  PET_SET_MOUSE: "pet:set-mouse", // Requests the main process to enable or disable mouse passthrough.

  SYSTEM_NOTIFY: "system:notify", // Requests the main process to display a desktop notification.
  SYSTEM_GET_INFO: "system:get-info", // Requests application and operating system information.

  APP_LAUNCH: "app:launch", // Requests the main process to launch an approved application.

  SECRET_SAVE: "secret:save", // Requests the main process to securely save a secret.
  SECRET_READ: "secret:read", // Requests the main process to retrieve a saved secret.
} as const;
