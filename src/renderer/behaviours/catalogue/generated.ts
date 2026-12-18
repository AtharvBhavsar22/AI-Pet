import type { BehaviourDefinition, BehaviourStep } from "../BehaviourTypes";
import {
  animate,
  behaviour,
  label,
  move,
  parallel,
  rotate,
} from "./primitives";
import {
  DESTINATIONS,
  ENDING_CLIPS,
  ENTRY_POINTS,
  IDLE_CLIP,
  LOCOMOTION_CLIPS,
  WALK_FRAMES,
} from "./spec";
import { parseId } from "./idScheme";

export function buildFromId(id: string): BehaviourDefinition | null {
  const params = parseId(id);
  if (!params) return null;

  // Validate clip belongs to the gait
  if (!LOCOMOTION_CLIPS[params.gait].includes(params.clip)) return null;

  const dest = DESTINATIONS[params.direction];
  const gaitMovement = params.gait === "run" ? "running" : "walking";

  const steps: BehaviourStep[] = [];

  if (params.kind === "enter") {
    steps.push({
      type: "teleport",
      to: ENTRY_POINTS[params.direction],
    } as BehaviourStep);
  }

  steps.push(
    parallel(
      animate(params.clip, {
        startFrame: WALK_FRAMES.start,
        endFrame: WALK_FRAMES.end,
        fill: "loop",
        inPlace: true,
      }),
      move(dest, { movement: gaitMovement, speed: params.speed }),
    ),
    rotate(0),
  );

  const endingClip = ENDING_CLIPS[params.ending];
  if (endingClip) steps.push(animate(endingClip, { fill: "once" }));
  if (params.ending !== "stop") {
    steps.push(animate(IDLE_CLIP, { fill: "loop" }));
  }

  const verb = params.kind === "enter" ? "Enter" : "Move";
  return behaviour(
    id,
    `${verb} ${label(params.gait)} ${label(params.clip)} → ${params.direction} → ${params.ending}`,
    steps,
  );
}
