export type PermissionName =
  | "media"
  | "mediaKeySystem"
  | "notifications"
  | "geolocation"
  | "display-capture";

const allowedPermissions = new Set<PermissionName>([
  "media",
  "notifications",
  "display-capture",
]);

export function isPermissionAllowed(
  permission: string,
): permission is PermissionName {
  return allowedPermissions.has(permission as PermissionName);
}
