import type { MovementState, MovementStateContext } from "../MovementState";

export class WalkingState implements MovementState {
  readonly name = "walking" as const;

  private readonly speed = 4;

  enter(context: MovementStateContext): void {
    context.setSpeed(this.speed);
  }

  update(context: MovementStateContext): void {
    if (!context.isMoving()) {
      context.transitionTo("stationary");
    }
  }

  exit(): void {
    // Nothing to clean up.
  }
}
