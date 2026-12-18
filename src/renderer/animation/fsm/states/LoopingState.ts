import type { AnimationState } from "../AnimationState";

export class LoopingState implements AnimationState {
  readonly name = "looping" as const;

  enter(): void {
    // The looping animation has started.
  }

  update(): void {
    // The animation continues looping.
  }

  exit(): void {
    // Nothing to clean up when leaving the looping state.
  }
}
