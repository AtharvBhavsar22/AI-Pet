import { powerMonitor } from "electron";

export function initializePowerManager(
  onSuspend: () => void,
  onResume: () => void,
): () => void {
  powerMonitor.on("suspend", onSuspend);
  powerMonitor.on("resume", onResume);

  return () => {
    powerMonitor.removeListener("suspend", onSuspend);
    powerMonitor.removeListener("resume", onResume);
  };
}
