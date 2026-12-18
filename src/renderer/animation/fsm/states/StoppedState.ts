import type { AnimationState } from "../AnimationState";

export class StoppedState implements AnimationState {
  readonly name = "stopped" as const;

  enter(): void {
    // Nothing to initialize when entering the stopped state.
  }

  update(): void {
    // No updates are required while the animation is stopped.
  }

  exit(): void {
    // Nothing to clean up when leaving the stopped state.
  }
}
