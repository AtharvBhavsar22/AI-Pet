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
  fade?: number;
  timeScale?: number;
  inPlace?: boolean;
  movement?: MovementGait;
}

export interface MoveStep {
  type: "move";
  to: Vector3JSON;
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

export interface ParallelStep {
  type: "parallel";
  steps: BehaviourStep[];
}

export type BehaviourStep =
  | AnimateStep
  | MoveStep
  | RotateStep
  | WaitStep
  | ParallelStep;

export interface BehaviourDefinition {
  id: string;
  name: string;
  steps: BehaviourStep[];
}

export interface BehaviourLibrary {
  defaultBehaviour: string;
  behaviours: BehaviourDefinition[];
}
