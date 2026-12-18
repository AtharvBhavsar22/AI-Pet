
// Defines all action names that the application recognizes.
export type ActionName =
  | "show-pet"
  | "hide-pet"
  | "notify"
  | "launch-application"
  | "save-secret"
  | "read-secret";

// Stores all actions that the application is allowed to perform.
const allowedActions = new Set<ActionName>([
  "show-pet",
  "hide-pet",
  "notify",
  "launch-application",
  "save-secret",
  "read-secret",
]);

// Stores actions that require user confirmation before execution.
const confirmationRequired = new Set<ActionName>([
  "launch-application",
  "save-secret",
]);

// Checks whether an action exists in the list of allowed actions.
export function isActionAllowed(action: string): action is ActionName {
  return allowedActions.has(action as ActionName);
}

// Checks whether a particular action requires user confirmation.
export function requiresConfirmation(action: ActionName): boolean {
  return confirmationRequired.has(action);
}
