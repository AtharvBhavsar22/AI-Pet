export type MovementState = "idle" | "moving";
export type MovementStateCallback = (state: MovementState) => void;

export class MovementSynchronizer {
  private currentState: MovementState = "idle";
  private onStateChange?: MovementStateCallback;

  constructor(onStateChange?: MovementStateCallback) {
    this.onStateChange = onStateChange;
  }

  setState(state: MovementState): void {
    if (this.currentState === state) return;
    this.currentState = state;
    this.onStateChange?.(state);
    console.log("[MovementSynchronizer] Movement state:", state);
  }

  getState(): MovementState {
    return this.currentState;
  }

  isMoving(): boolean {
    return this.currentState === "moving";
  }

  reset(): void {
    this.setState("idle");
  }
}
