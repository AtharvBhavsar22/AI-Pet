import { shell } from "electron";
import { execFile } from "node:child_process";

// Approved applications that the AI Pet is allowed to launch.
// Each application has its executable configured for supported operating systems.
const APPLICATIONS: Record<
  string,
  {
    windows: string;
    mac?: string;
    linux?: string;
  }
> = {
  calculator: {
    windows: "calc.exe",
    mac: "Calculator",
    linux: "gnome-calculator",
  },

  notepad: {
    windows: "notepad.exe",
  },
};

// Launches an application using its ID from the approved allowlist.
export async function launchApplication(appId: string): Promise<void> {
  // Find the requested application in the allowlist.
  const application = APPLICATIONS[appId];

  // Reject requests for applications that are not approved.
  if (!application) {
    throw new Error("Application is not in the approved allowlist.");
  }

  // Identify the operating system on which the application is running.
  const platform = process.platform;

  // Windows: Launch the configured executable directly.
  if (platform === "win32") {
    await new Promise<void>((resolve, reject) => {
      execFile(application.windows, [], (error) => {
        // Reject the Promise if the application fails to launch.
        if (error) reject(error);
        else resolve();
      });
    });

    return;
  }

  // Select the executable configured for macOS or Linux.
  const executable =
    platform === "darwin" ? application.mac : application.linux;

  // Reject the request if this application is not configured for this OS.
  if (!executable) {
    throw new Error("This application is not configured for this OS.");
  }

  // Ask the operating system to open the configured application.
  const error = await shell.openPath(executable);

  // Electron returns an error message if opening the path fails.
  if (error) {
    throw new Error(error);
  }
}
