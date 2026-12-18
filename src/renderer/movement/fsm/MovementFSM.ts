import type {
  MovementState,
  MovementStateName,
  MovementStateContext,
} from "./MovementState";

import { MovementTransition } from "./MovementTransition";

import { StationaryState } from "./states/StationaryState";
import { WalkingState } from "./states/WalkingState";
import { RunningState } from "./states/RunningState";
import { RotatingState } from "./states/RotatingState";
import { FallingState } from "./states/FallingState";

export interface MovementFSMDependencies {
  setSpeed(speed: number): void;
  stopMovement(): void;
  stopRotation(): void;
  isMoving(): boolean;
  isRotating(): boolean;
  isFalling(): boolean;
}

export class MovementFSM {
  private states: Record<MovementStateName, MovementState>;
  private currentState: MovementState;
  private stateTransition: MovementTransition;
  private context: MovementStateContext;

  constructor(dependencies: MovementFSMDependencies) {
    this.states = {
      stationary: new StationaryState(),
      walking: new WalkingState(),
      running: new RunningState(),
      rotating: new RotatingState(),
      falling: new FallingState(),
    };

    this.currentState = this.states.stationary;
    this.stateTransition = new MovementTransition();

    this.context = {
      setSpeed: (speed) => dependencies.setSpeed(speed),
      stopMovement: () => dependencies.stopMovement(),
      stopRotation: () => dependencies.stopRotation(),
      isMoving: () => dependencies.isMoving(),
      isRotating: () => dependencies.isRotating(),
      isFalling: () => dependencies.isFalling(),
      transitionTo: (state) => this.changeState(state),
    };

    this.currentState.enter(this.context);
    console.log("[MovementFSM] Initialized.");
  }

  walk(): void {
    this.changeState("walking");
  }

  run(): void {
    this.changeState("running");
  }

  rotate(): void {
    this.changeState("rotating");
  }

  fall(): void {
    this.changeState("falling");
  }

  stop(): void {
    this.changeState("stationary");
  }

  update(delta: number): void {
    this.currentState.update(this.context, delta);
  }

  private changeState(next: MovementStateName): void {
    if (this.currentState.name === next) return;

    this.stateTransition.transition(this.currentState.name, next);
    this.currentState.exit(this.context);
    this.currentState = this.states[next];
    this.currentState.enter(this.context);

    console.log(`[MovementFSM] State changed: ${this.currentState.name}`);
  }

  getCurrentState(): MovementStateName {
    return this.currentState.name;
  }

  isCurrentState(state: MovementStateName): boolean {
    return this.currentState.name === state;
  }

  dispose(): void {
    this.changeState("stationary");
    console.log("[MovementFSM] Disposed.");
  }
}
