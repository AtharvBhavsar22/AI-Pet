import type { MovementState, MovementStateContext } from "../MovementState";

export class StationaryState implements MovementState {
  readonly name = "stationary" as const;

  enter(context: MovementStateContext): void {
    context.stopMovement();
    context.stopRotation();
  }

  update(): void {
    // No movement updates are required while stationary.
  }

  exit(): void {
    // Nothing to clean up.
  }
}
