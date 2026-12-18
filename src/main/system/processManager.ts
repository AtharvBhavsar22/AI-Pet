import { spawn, type ChildProcess } from "node:child_process";

const managedProcesses = new Set<ChildProcess>();

export function startManagedProcess(
  executable: string,
  args: string[] = [],
): ChildProcess {
  const child = spawn(executable, args, {
    shell: false,
    stdio: "ignore",
    windowsHide: true,
  });

  managedProcesses.add(child);

  child.once("exit", () => {
    managedProcesses.delete(child);
  });

  child.once("error", () => {
    managedProcesses.delete(child);
  });

  return child;
}

export function stopManagedProcesses(): void {
  for (const child of managedProcesses) {
    if (!child.killed) {
      child.kill();
    }
  }

  managedProcesses.clear();
}
