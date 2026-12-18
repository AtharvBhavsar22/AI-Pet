import type { AnimationState, AnimationStateContext } from "../AnimationState";

export class TransitioningState implements AnimationState {
  readonly name = "transitioning" as const;

  enter(): void {
    // The animation transition has started.
  }

  update(context: AnimationStateContext, delta: number): void {
    context.advanceTransition(delta);
  }

  exit(): void {
    // The animation transition has completed.
  }
}
