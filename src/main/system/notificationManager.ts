import { Notification } from "electron";

export function showNotification(title: string, body: string): boolean {
  if (!Notification.isSupported()) {
    return false;
  }

  new Notification({
    title,
    body,
  }).show();

  return true;
}
