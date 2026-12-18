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
      nextAction.setEffectiveWeight(1);
      nextAction.play();
      console.log(`[AnimationTransition] Restarting current: ${nextName}`);
      return;
    }

    if (this.currentAction) {
      if (duration > 0) {
        this.currentAction.crossFadeTo(nextAction, duration, false);
        console.log(
          `[AnimationTransition] ${this.currentAction.getClip().name} fading -> ${nextName} (${duration}s)`,
        );
      } else {
        this.currentAction.stop();
        console.log(
          `[AnimationTransition] ${this.currentAction.getClip().name} stopped -> ${nextName}`,
        );
      }
    }

    nextAction.reset();
    nextAction.enabled = true;
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (!this.currentAction || duration <= 0) {
      console.log(`[AnimationTransition] ${nextName} (instant)`);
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
