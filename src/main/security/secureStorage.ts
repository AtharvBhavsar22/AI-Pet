
import { app, safeStorage } from "electron";
import fs from "node:fs/promises";
import path from "node:path";

// Defines the structure of the secret storage object.
// Each key is a secret name and each value is its encrypted string.
type SecretStore = Record<string, string>;

// Returns the location of the file used to store encrypted secrets.
const storePath = () =>
  path.join(app.getPath("userData"), "secure-secrets.json");

// Checks whether a secret key contains only allowed characters
// and has a length between 1 and 100 characters.
function validateKey(key: string): void {
  if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(key)) {
    throw new Error("Invalid secret key.");
  }
}

// Reads the encrypted secret data from the storage file.
async function readStore(): Promise<SecretStore> {
  try {
    // Read the storage file as UTF-8 text.
    const content = await fs.readFile(storePath(), "utf8");

    // Convert the JSON text into a JavaScript value.
    const parsed: unknown = JSON.parse(content);

    // Make sure the parsed data is a non-null object and not an array.
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new Error("Invalid secret store.");
    }

    // Treat the validated object as our secret storage structure.
    return parsed as SecretStore;
  } catch (error) {
    // Check whether the storage file does not exist.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      // Return an empty store when no secrets have been saved yet.
      return {};
    }

    // Re-throw other errors instead of silently ignoring them.
    throw error;
  }
}

// Writes the updated secret storage object to the storage file.
async function writeStore(store: SecretStore): Promise<void> {
  // Create the application data directory if it does not exist.
  await fs.mkdir(app.getPath("userData"), {
    recursive: true,
  });

  // Convert the storage object into formatted JSON and write it to disk.
  await fs.writeFile(storePath(), JSON.stringify(store, null, 2), {
    // Set restrictive file permissions where supported.
    mode: 0o600,
  });
}

// Encrypts and saves a secret using the operating system's encryption.
export async function saveSecret(key: string, value: string): Promise<void> {
  // Validate the secret key before using it.
  validateKey(key);

  // Make sure Electron's operating-system encryption is available.
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error("OS encryption is unavailable. Secret was not saved.");
  }

  // Read the existing secrets so they are not overwritten.
  const store = await readStore();

  // Encrypt the secret, convert the encrypted bytes to Base64,
  // and store the result under the supplied key.
  store[key] = safeStorage.encryptString(value).toString("base64");

  // Save the updated storage object to the file.
  await writeStore(store);
}

// Retrieves and decrypts a saved secret using its key.
export async function readSecret(key: string): Promise<string | null> {
  // Validate the secret key before looking it up.
  validateKey(key);

  // Make sure operating-system encryption is available.
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error("OS encryption is unavailable.");
  }

  // Read all stored secrets.
  const store = await readStore();

  // Get the encrypted value associated with the requested key.
  const encrypted = store[key];

  // Return null if the requested secret does not exist.
  if (!encrypted) return null;

  // Convert the Base64 value back into encrypted bytes,
  // then decrypt it and return the original secret.
  return safeStorage.decryptString(Buffer.from(encrypted, "base64"));
}

// Deletes a saved secret using its key.
export async function deleteSecret(key: string): Promise<void> {
  // Validate the secret key before deleting it.
  validateKey(key);

  // Read the existing secrets.
  const store = await readStore();

  // Remove the requested key and its associated value.
  delete store[key];

  // Save the updated storage object without the deleted secret.
  await writeStore(store);
}
