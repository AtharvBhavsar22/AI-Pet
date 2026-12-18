import type { MovementState, MovementStateContext } from "../MovementState";

export class FallingState implements MovementState {
  readonly name = "falling" as const;

  enter(context: MovementStateContext): void {
    context.stopMovement();
    context.stopRotation();
  }

  update(context: MovementStateContext): void {
    if (!context.isFalling()) {
      context.transitionTo("stationary");
    }
  }

  exit(): void {
    // Nothing to clean up.
  }
}
