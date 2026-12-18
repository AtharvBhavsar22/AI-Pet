import type { MovementState, MovementStateContext } from "../MovementState";

export class RotatingState implements MovementState {
  readonly name = "rotating" as const;

  enter(context: MovementStateContext): void {
    context.stopMovement();
  }

  update(context: MovementStateContext): void {
    if (!context.isRotating()) {
      context.transitionTo("stationary");
    }
  }

  exit(): void {
    // Nothing to clean up.
  }
}
