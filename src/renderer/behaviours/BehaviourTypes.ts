export interface Vector3JSON {
  x: number;
  y: number;
  z: number;
}

export type FrameFill = "once" | "loop" | "hold";

export type MovementGait = "stationary" | "walking" | "running";

export interface AnimateStep {
  type: "animate";
  animation: string;
  startFrame?: number;
  endFrame?: number;
  fps?: number;
  fill?: FrameFill;
  duration?: number;
  /** How many full clip loops to play. 0 = forever. Only applies to fill: "loop". */
  times?: number;
  fade?: number;
  timeScale?: number;
  inPlace?: boolean;
  movement?: MovementGait;
}

export interface MoveStep {
  type: "move";
  to?: Vector3JSON;
  relative?: { dx: number; dz: number };
  movement?: "walking" | "running";
  speed?: number;
  waypoints?: Vector3JSON[];
}

export interface RotateStep {
  type: "rotate";
  x?: number;
  y?: number;
  z?: number;
}

export interface WaitStep {
  type: "wait";
  duration: number;
}

export interface TeleportStep {
  type: "teleport";
  to: Vector3JSON;
}

export interface ExitStep {
  type: "exit";
  /** Walking or running gait. Default "walking". */
  movement?: "walking" | "running";
  /** Optional speed override. */
  speed?: number;
  /** How far off-screen to go. Default 19. */
  distance?: number;
}

export interface ParallelStep {
  type: "parallel";
  steps: BehaviourStep[];
}
export interface TeleportRandomStep {
  type: "teleport_random";
  xs: number[];
  y: number;
  z: number;
}

export type BehaviourStep =
  | AnimateStep
  | MoveStep
  | RotateStep
  | WaitStep
  | TeleportStep
  | TeleportRandomStep // ← add this line
  | ExitStep
  | ParallelStep;

export interface BehaviourDefinition {
  id: string;
  name: string;
  group?: string;
  steps: BehaviourStep[];
}

export interface BehaviourLibrary {
  defaultBehaviour: string;
  behaviours: BehaviourDefinition[];
}
