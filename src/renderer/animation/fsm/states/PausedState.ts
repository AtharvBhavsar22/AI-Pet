import type { AnimationState } from "../AnimationState";

export class PausedState implements AnimationState {
  readonly name = "paused" as const;

  enter(): void {
    // The animation is paused.
  }

  update(): void {
    // No animation updates are required while paused.
  }

  exit(): void {
    // The FSM is leaving the paused state.
  }
}
