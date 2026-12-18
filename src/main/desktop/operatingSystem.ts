import os from "node:os";

// Retrieves information about the operating system and computer.
export function getOperatingSystemInfo() {
  return {
    // Operating system platform: win32, darwin, or linux.
    platform: process.platform,

    // Architecture of the running Node.js process: x64, arm64, etc.
    architecture: process.arch,

    // Operating system release version.
    release: os.release(),

    // Computer's network hostname.
    hostname: os.hostname(),

    // Boolean indicating whether the application runs on Windows.
    isWindows: process.platform === "win32",

    // Boolean indicating whether the application runs on macOS.
    isMacOS: process.platform === "darwin",

    // Boolean indicating whether the application runs on Linux.
    isLinux: process.platform === "linux",
  };
}


// {
//   "platform": "win32",
//   "architecture": "x64",
//   "release": "10.0.26100",
//   "hostname": "DESKTOP-ABC123",
//   "isWindows": true,
//   "isMacOS": false,
//   "isLinux": false
// }
