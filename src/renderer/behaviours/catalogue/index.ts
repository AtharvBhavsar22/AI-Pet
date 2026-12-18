import type { BehaviourDefinition, BehaviourLibrary } from "../BehaviourTypes";
import { allCuratedBehaviours } from "./curated";
import { buildFromId } from "./generated";
import { buildId, type LocParams } from "./idScheme";
import {
  DESTINATIONS,
  ENDING_CLIPS,
  GAIT_SPEED,
  LOCOMOTION_CLIPS,
} from "./spec";

export const DEFAULT_BEHAVIOUR_ID = "comm_wave"; // or whatever you want at boot

/** Curated behaviours + default wrapper. */
export function buildBehaviourLibrary(): BehaviourLibrary {
  const curated = allCuratedBehaviours();
  return {
    defaultBehaviour: DEFAULT_BEHAVIOUR_ID,
    behaviours: curated,
  };
}

/** Generated parser function for the registry. */
export function generatedParser(id: string): BehaviourDefinition | null {
  return buildFromId(id);
}

/** Enumerate all generated ids (for search/manifest). */
export function enumerateGeneratedIds(): string[] {
  const ids: string[] = [];
  const directions = Object.keys(DESTINATIONS) as (keyof typeof DESTINATIONS)[];
  const endings = Object.keys(ENDING_CLIPS) as (keyof typeof ENDING_CLIPS)[];

  for (const gait of ["walk", "run"] as const) {
    const clips = LOCOMOTION_CLIPS[gait];
    const speed = GAIT_SPEED[gait];
    for (const clip of clips) {
      for (const direction of directions) {
        for (const ending of endings) {
          const p: LocParams = {
            kind: "loc",
            gait,
            clip,
            direction,
            ending,
            speed,
          };
          ids.push(buildId(p));
          ids.push(buildId({ ...p, kind: "enter" }));
        }
      }
    }
  }
  return ids;
}
