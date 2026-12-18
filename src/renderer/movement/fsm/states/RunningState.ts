import type { MovementState, MovementStateContext } from "../MovementState";

export class RunningState implements MovementState {
  readonly name = "running" as const;

  private readonly speed = 8;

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
