import type { AnimationStateName } from "./AnimationState";

const ALLOWED_TRANSITIONS: Record<AnimationStateName, AnimationStateName[]> = {
  stopped: ["playing", "looping"],
  playing: ["stopped", "looping", "transitioning", "paused"],
  looping: ["stopped", "playing", "transitioning", "paused"],
  transitioning: ["stopped", "playing", "looping", "paused"],
  paused: ["stopped", "playing", "looping", "transitioning"],
};

export class AnimationStateTransition {
  canTransition(
    current: AnimationStateName,
    next: AnimationStateName,
  ): boolean {
    return ALLOWED_TRANSITIONS[current].includes(next);
  }

  transition(current: AnimationStateName, next: AnimationStateName): void {
    if (!this.canTransition(current, next)) {
      console.error(
        `[AnimationStateTransition] Invalid transition: ${current} -> ${next}`,
      );
      throw new Error(
        `[AnimationStateTransition] Invalid transition: ${current} -> ${next}`,
      );
    }
  }
}
