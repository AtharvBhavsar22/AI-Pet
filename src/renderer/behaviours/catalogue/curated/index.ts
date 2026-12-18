import type { BehaviourDefinition } from "../../BehaviourTypes";
import { EMOTION_BEHAVIOURS } from "./emotions";
import { COMMUNICATION_BEHAVIOURS } from "./communication";
import { DANCE_BEHAVIOURS } from "./dance";
import { EXERCISE_BEHAVIOURS } from "./exercise";
// import the rest as you add them:
// import { WORK_BEHAVIOURS } from "./work";
// import { DAILY_LIFE_BEHAVIOURS } from "./dailyLife";
// import { HOBBIES_BEHAVIOURS } from "./hobbies";
// import { FARMING_BEHAVIOURS } from "./farming";
// import { OBJECT_BEHAVIOURS } from "./objectInteraction";
// import { WATER_BEHAVIOURS } from "./water";
// import { COMBAT_BEHAVIOURS } from "./combat";
// import { HANGING_BEHAVIOURS } from "./hanging";
// import { POSTURE_BEHAVIOURS } from "./posture";
// import { ATTENTION_BEHAVIOURS } from "./attention";
// import { IDLE_BEHAVIOURS } from "./idles";

export function allCuratedBehaviours(): BehaviourDefinition[] {
  return [
    ...EMOTION_BEHAVIOURS,
    ...COMMUNICATION_BEHAVIOURS,
    ...DANCE_BEHAVIOURS,
    ...EXERCISE_BEHAVIOURS,
    // ...WORK_BEHAVIOURS,
    // ...DAILY_LIFE_BEHAVIOURS,
    // ...HOBBIES_BEHAVIOURS,
    // ...FARMING_BEHAVIOURS,
    // ...OBJECT_BEHAVIOURS,
    // ...WATER_BEHAVIOURS,
    // ...COMBAT_BEHAVIOURS,
    // ...HANGING_BEHAVIOURS,
    // ...POSTURE_BEHAVIOURS,
    // ...ATTENTION_BEHAVIOURS,
    // ...IDLE_BEHAVIOURS,
  ];
}
