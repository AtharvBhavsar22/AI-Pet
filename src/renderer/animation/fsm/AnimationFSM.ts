import { AnimationPlayer } from "../AnimationPlayer";
import type { AnimationPlayOptions } from "../AnimationPlayer";

import type {
  AnimationState,
  AnimationStateName,
  AnimationStateContext,
} from "./AnimationState";

import { AnimationStateTransition } from "./AnimationStateTransition";

import { StoppedState } from "./states/StoppedState";
import { PlayingState } from "./states/PlayingState";
import { LoopingState } from "./states/LoopingState";
import { TransitioningState } from "./states/TransitioningState";
import { PausedState } from "./states/PausedState";

import { ANIMATION_CONFIG } from "../AnimationConfig";

export class AnimationFSM {
  private player: AnimationPlayer;
  private states: Record<AnimationStateName, AnimationState>;
  private currentState: AnimationState;
  private stateTransition: AnimationStateTransition;
  private targetState: AnimationStateName = "stopped";
  private resumeState: AnimationStateName = "stopped";
  private transitionRemaining = 0;
  private context: AnimationStateContext;

  constructor(player: AnimationPlayer) {
    this.player = player;

    this.states = {
      stopped: new StoppedState(),
      playing: new PlayingState(),
      looping: new LoopingState(),
      transitioning: new TransitioningState(),
      paused: new PausedState(),
    };

    this.currentState = this.states.stopped;
    this.stateTransition = new AnimationStateTransition();

    this.context = {
      player: this.player,
      transitionTo: (state) => this.changeState(state),
      isCurrentActionFinished: () => {
        const action = this.player.getCurrentAction();
        return !action || !action.isRunning();
      },
      advanceTransition: (delta) => this.advanceTransition(delta),
    };

    this.currentState.enter(this.context);
    console.log("[AnimationFSM] Initialized.");
  }

  play(name: string, options: AnimationPlayOptions = {}): void {
    const previousState = this.currentState.name;
    const fadeDuration =
      options.fadeDuration ?? ANIMATION_CONFIG.defaultFadeDuration;
    const loop = options.loop ?? ANIMATION_CONFIG.defaultLoop;

    this.player.play(name, options);

    const nextState: AnimationStateName = loop ? "looping" : "playing";

    if (previousState === "stopped" || fadeDuration <= 0) {
      this.changeState(nextState);
      return;
    }

    this.beginTransition(nextState, fadeDuration);
  }

  stop(fadeDuration = 0): void {
    if (this.currentState.name === "stopped") return;

    if (fadeDuration > 0) {
      this.player.stop(fadeDuration);
      this.beginTransition("stopped", fadeDuration);
    } else {
      this.player.stop();
      this.changeState("stopped");
    }
  }

  pause(): void {
    if (this.currentState.name === "paused") return;
    this.resumeState = this.currentState.name;
    this.player.pause();
    this.changeState("paused");
  }

  resume(): void {
    if (this.currentState.name !== "paused") return;
    this.player.resume();
    this.changeState(this.resumeState);
  }

  update(delta: number): void {
    this.player.update(delta);
    this.currentState.update(this.context, delta);
  }

  getCurrentState(): AnimationStateName {
    return this.currentState.name;
  }

  onFinished(listener: () => void): () => void {
    return this.player.onFinished(listener);
  }

  getCurrentAnimation(): string | null {
    const action = this.player.getCurrentAction();
    return action?.getClip().name ?? null;
  }

  getCurrentClipDuration(): number {
    const action = this.player.getCurrentAction();
    return action?.getClip().duration ?? 0;
  }

  dispose(): void {
    this.player.dispose();
    this.transitionRemaining = 0;
    this.targetState = "stopped";
    this.resumeState = "stopped";
    this.changeState("stopped");
    console.log("[AnimationFSM] Disposed.");
  }

  private beginTransition(target: AnimationStateName, duration: number): void {
    this.targetState = target;
    this.transitionRemaining = duration;
    this.changeState("transitioning");
  }

  private advanceTransition(delta: number): void {
    this.transitionRemaining -= delta;
    if (this.transitionRemaining <= 0) {
      this.transitionRemaining = 0;
      this.changeState(this.targetState);
    }
  }

  private changeState(next: AnimationStateName): void {
    if (this.currentState.name === next) return;

    this.stateTransition.transition(this.currentState.name, next);
    this.currentState.exit(this.context);
    this.currentState = this.states[next];
    this.currentState.enter(this.context);

    console.log(`[AnimationFSM] State changed: ${this.currentState.name}`);
  }
}
