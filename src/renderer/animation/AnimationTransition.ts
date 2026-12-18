import * as THREE from "three";

import { ANIMATION_CONFIG } from "./AnimationConfig";

export class AnimationTransition {
  private currentAction: THREE.AnimationAction | null = null;

  transitionTo(
    nextAction: THREE.AnimationAction,
    duration: number = ANIMATION_CONFIG.defaultFadeDuration,
  ): void {
    const nextName = nextAction.getClip().name;

    if (this.currentAction === nextAction) {
      nextAction.reset();
      nextAction.play();
      console.log(`[AnimationTransition] Restarting current: ${nextName}`);
      return;
    }

    if (this.currentAction) {
      const prevName = this.currentAction.getClip().name;
      nextAction.reset();
      nextAction.enabled = true;
      nextAction.crossFadeFrom(this.currentAction, duration, true);
      nextAction.play();
      console.log(
        `[AnimationTransition] ${prevName} -> ${nextName} (fade ${duration}s)`,
      );
    } else {
      nextAction.reset();
      nextAction.enabled = true;
      nextAction.fadeIn(duration);
      nextAction.play();
      console.log(`[AnimationTransition] ${nextName} (fade in ${duration}s)`);
    }

    this.currentAction = nextAction;
  }

  stop(duration: number = 0): void {
    if (!this.currentAction) return;

    const name = this.currentAction.getClip().name;

    if (duration > 0) {
      this.currentAction.fadeOut(duration);
      console.log(`[AnimationTransition] Fading out ${name} (${duration}s)`);
    } else {
      this.currentAction.stop();
      console.log(`[AnimationTransition] Stopped ${name}`);
    }

    this.currentAction = null;
  }

  getCurrentAction(): THREE.AnimationAction | null {
    return this.currentAction;
  }

  reset(): void {
    this.currentAction?.stop();
    this.currentAction = null;
    console.log("[AnimationTransition] Reset.");
  }
}
