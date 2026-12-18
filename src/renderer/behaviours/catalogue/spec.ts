import type { Vector3JSON } from "../BehaviourTypes";

// ────────────────────────────────────────────────────────────
// LOCOMOTION — the axes for generated behaviours
// ────────────────────────────────────────────────────────────

export type Gait = "walk" | "run";

/** Clean, general-purpose walk clips (everything else is curated). */
export const WALK_CLIPS: readonly string[] = [
  "Walking_Normal",
  "Walking_Standard",
  "Walking_Chill",
  "Walking_Gentleman",
  "Walking_With_Attitude",
  "Walking_Sneaking",
  "Walking_Stealth_1",
  "Walking_Stealth_2",
];

/** Clean, general-purpose run clips. */
export const RUN_CLIPS: readonly string[] = [
  "Jogging",
  "Running_1",
  "Running_2",
  "Running_Fast",
  "Running_Slow",
  "Running_Medium",
  "Running_Standard",
  "Running_Forward_Playfully",
  "Running_With_Open_Hands",
];

export const LOCOMOTION_CLIPS: Record<Gait, readonly string[]> = {
  walk: WALK_CLIPS,
  run: RUN_CLIPS,
};

export const GAIT_SPEED: Record<Gait, number> = { walk: 4, run: 8 };

export const WALK_FRAMES = { start: 0, end: 30 } as const;

export const IDLE_CLIP = "Standing_Natural_Idle";

export type DirectionKey =
  | "right_near"
  | "right_far"
  | "left_near"
  | "left_far"
  | "front_near"
  | "front_far"
  | "back_near"
  | "back_far";

export const DESTINATIONS: Record<DirectionKey, Vector3JSON> = {
  right_near: { x: 4, y: 0, z: 0 },
  right_far: { x: 8, y: 0, z: 0 },
  left_near: { x: -4, y: 0, z: 0 },
  left_far: { x: -8, y: 0, z: 0 },
  front_near: { x: 0, y: 0, z: 4 },
  front_far: { x: 0, y: 0, z: 8 },
  back_near: { x: 0, y: 0, z: -4 },
  back_far: { x: 0, y: 0, z: -8 },
};

/** Opposite of destination — where the pet teleports before entering. */
export const ENTRY_POINTS: Record<DirectionKey, Vector3JSON> = {
  right_near: { x: -4, y: 0, z: 0 },
  right_far: { x: -8, y: 0, z: 0 },
  left_near: { x: 4, y: 0, z: 0 },
  left_far: { x: 8, y: 0, z: 0 },
  front_near: { x: 0, y: 0, z: -4 },
  front_far: { x: 0, y: 0, z: -8 },
  back_near: { x: 0, y: 0, z: 4 },
  back_far: { x: 0, y: 0, z: 8 },
};

export type EndingKey = "idle" | "wave" | "bow" | "salute" | "cheer" | "stop";

export const ENDING_CLIPS: Record<EndingKey, string | null> = {
  idle: null,
  wave: "Waving_Hello_1",
  bow: "Formal_Head_Bow",
  salute: "Salute",
  cheer: "Both_Arms_Cheering",
  stop: null,
};
