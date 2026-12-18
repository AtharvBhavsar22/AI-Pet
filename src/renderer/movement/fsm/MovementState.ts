export type MovementStateName =
  | "stationary"
  | "walking"
  | "running"
  | "rotating"
  | "falling";

export interface MovementStateContext {
  setSpeed(speed: number): void;

  stopMovement(): void;

  stopRotation(): void;

  isMoving(): boolean;

  isRotating(): boolean;

  isFalling(): boolean;

  transitionTo(state: MovementStateName): void;
}

export interface MovementState {
  readonly name: MovementStateName;

  enter(context: MovementStateContext): void;

  update(context: MovementStateContext, delta: number): void;

  exit(context: MovementStateContext): void;
}
