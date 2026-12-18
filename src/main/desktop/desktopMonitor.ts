import { powerMonitor } from "electron";

// Registers listeners for desktop session and system power events.
export function initializeDesktopMonitor() {
  // Called when the user locks their computer.
  const onLock = () => {
    console.log("[DesktopMonitor] Session locked.");
  };

  // Called when the user unlocks their computer.
  const onUnlock = () => {
    console.log("[DesktopMonitor] Session unlocked.");
  };

  // Called when the operating system suspends the computer.
  const onSuspend = () => {
    console.log("[DesktopMonitor] System suspended.");
  };

  // Called when the operating system resumes the computer.
  const onResume = () => {
    console.log("[DesktopMonitor] System resumed.");
  };

  // Register listeners for the corresponding Electron events.
  powerMonitor.on("lock-screen", onLock);
  powerMonitor.on("unlock-screen", onUnlock);
  powerMonitor.on("suspend", onSuspend);
  powerMonitor.on("resume", onResume);

  // Return a cleanup function that unregisters all listeners.
  return () => {
    powerMonitor.removeListener("lock-screen", onLock);
    powerMonitor.removeListener("unlock-screen", onUnlock);
    powerMonitor.removeListener("suspend", onSuspend);
    powerMonitor.removeListener("resume", onResume);
  };
}
