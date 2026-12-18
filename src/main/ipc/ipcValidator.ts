// Checks whether a value is a non-empty string within the
// specified maximum length.
export function isValidString(
  value: unknown,
  maxLength = 500,
): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

// Checks whether a value is a boolean (true or false).
export function isValidBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

// Validates a secret's key and value before storing it.
//
// The key must contain only letters, numbers, underscores,
// dots or hyphens and must be between 1 and 100 characters.
// The secret value must be a string of at most 10,000 characters.
export function isValidSecret(key: unknown, value: unknown): key is string {
  return (
    typeof key === "string" &&
    /^[a-zA-Z0-9_.-]{1,100}$/.test(key) &&
    typeof value === "string" &&
    value.length <= 10000
  );
}
