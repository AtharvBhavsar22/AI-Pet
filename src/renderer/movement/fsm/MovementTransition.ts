import type { MovementStateName } from "./MovementState";

const ALLOWED_TRANSITIONS: Record<MovementStateName, MovementStateName[]> = {
  stationary: ["walking", "running", "rotating", "falling"],
  walking: ["stationary", "running", "rotating", "falling"],
  running: ["stationary", "walking", "rotating", "falling"],
  rotating: ["stationary", "walking", "running", "falling"],
  falling: ["stationary"],
};

export class MovementTransition {
  canTransition(current: MovementStateName, next: MovementStateName): boolean {
    return ALLOWED_TRANSITIONS[current].includes(next);
  }

  transition(current: MovementStateName, next: MovementStateName): void {
    if (!this.canTransition(current, next)) {
      console.error(
        `[MovementTransition] Invalid transition: ${current} -> ${next}`,
      );
      throw new Error(
        `[MovementTransition] Invalid transition: ${current} -> ${next}`,
      );
    }
  }
}
