
import {
  isActionAllowed,
  requiresConfirmation,
} from "./actionPolicy";

// Checks whether an action is permitted by the application's security policy.
export function authorizeAction(
  action: string,
  confirmed = false,
): { allowed: boolean; reason?: string } {

  // Reject the request if the action is not in the allowed actions list.
  if (!isActionAllowed(action)) {
    return {
      allowed: false,
      reason: "Action is not permitted.",
    };
  }

  // Reject the request if the action requires confirmation
  // but confirmation has not been provided.
  if (requiresConfirmation(action) && !confirmed) {
    return {
      allowed: false,
      reason: "User confirmation is required.",
    };
  }

  // Allow the action if it passes all security checks.
  return { allowed: true };
}
