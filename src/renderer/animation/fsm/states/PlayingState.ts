import type { AnimationState, AnimationStateContext } from "../AnimationState";

export class PlayingState implements AnimationState {
  readonly name = "playing" as const;

  enter(): void {
    // The animation has started playing.
  }

  update(context: AnimationStateContext): void {
    if (context.isCurrentActionFinished()) {
      context.transitionTo("stopped");
    }
  }

  exit(): void {
    // Nothing to clean up when leaving the playing state.
  }
}
