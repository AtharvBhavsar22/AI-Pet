import { AnimationPlayer } from "../AnimationPlayer";

export type AnimationStateName =
  | "stopped"
  | "playing"
  | "looping"
  | "transitioning"
  | "paused";

export interface AnimationStateContext {
  player: AnimationPlayer;
  transitionTo(state: AnimationStateName): void;
  isCurrentActionFinished(): boolean;
  advanceTransition(delta: number): void;
}

export interface AnimationState {
  readonly name: AnimationStateName;
  enter(context: AnimationStateContext): void;
  update(context: AnimationStateContext, delta: number): void;
  exit(context: AnimationStateContext): void;
}
