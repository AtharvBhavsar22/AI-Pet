import type { BehaviourDefinition } from "../../BehaviourTypes";
import { animate, behaviour } from "../primitives";
import { IDLE_CLIP } from "../spec";

/** Loop-only: one clip, played forever. */
export function idle(
  id: string,
  name: string,
  clip: string,
): BehaviourDefinition {
  return behaviour(id, name, [animate(clip, { fill: "loop" })]);
}

/** One-shot gesture, settle into idle. */
export function gesture(
  id: string,
  name: string,
  clip: string,
): BehaviourDefinition {
  return behaviour(id, name, [
    animate(clip, { fill: "once" }),
    animate(IDLE_CLIP, { fill: "loop" }),
  ]);
}

/** Multiple one-shot clips in sequence, settle into idle. */
export function sequence(
  id: string,
  name: string,
  clips: string[],
): BehaviourDefinition {
  return behaviour(id, name, [
    ...clips.map((c) => animate(c, { fill: "once" })),
    animate(IDLE_CLIP, { fill: "loop" }),
  ]);
}

/** Same as sequence, but no final idle (stays on last clip). */
export function sequenceNoSettle(
  id: string,
  name: string,
  clips: string[],
): BehaviourDefinition {
  return behaviour(
    id,
    name,
    clips.map((c) => animate(c, { fill: "once" })),
  );
}
