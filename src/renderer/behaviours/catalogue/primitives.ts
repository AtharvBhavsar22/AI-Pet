import type {
  AnimateStep,
  BehaviourDefinition,
  BehaviourStep,
  MoveStep,
  ParallelStep,
  RotateStep,
  Vector3JSON,
  WaitStep,
} from "../BehaviourTypes";

export const animate = (
  animation: string,
  opts: Partial<Omit<AnimateStep, "type" | "animation">> = {},
): AnimateStep => ({
  type: "animate",
  animation,
  fill: "once",
  inPlace: true,
  movement: "stationary",
  ...opts,
});

export const move = (
  to: Vector3JSON,
  opts: Partial<Omit<MoveStep, "type" | "to">> = {},
): MoveStep => ({ type: "move", to, movement: "walking", ...opts });

export const rotate = (y: number, x = 0, z = 0): RotateStep => ({
  type: "rotate",
  x,
  y,
  z,
});

export const wait = (duration: number): WaitStep => ({
  type: "wait",
  duration,
});

export const parallel = (...steps: BehaviourStep[]): ParallelStep => ({
  type: "parallel",
  steps,
});

export const behaviour = (
  id: string,
  name: string,
  steps: BehaviourStep[],
): BehaviourDefinition => ({ id, name, steps });

export const label = (clip: string): string => clip.replace(/_/g, " ");
