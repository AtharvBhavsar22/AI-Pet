import type { Gait, DirectionKey, EndingKey } from "./spec";

export interface LocParams {
  kind: "loc" | "enter";
  gait: Gait;
  clip: string;
  direction: DirectionKey;
  ending: EndingKey;
  speed: number;
}

export type GeneratedParams = LocParams;

export function buildId(p: GeneratedParams): string {
  return `${p.kind}/${p.gait}/${p.clip}/${p.direction}/${p.ending}/${p.speed}`;
}

export function parseId(id: string): GeneratedParams | null {
  const parts = id.split("/");
  if (parts.length !== 6) return null;
  const [kind, gait, clip, direction, ending, speedStr] = parts;
  if (kind !== "loc" && kind !== "enter") return null;
  if (gait !== "walk" && gait !== "run") return null;
  const speed = Number(speedStr);
  if (!Number.isFinite(speed) || speed <= 0) return null;

  return {
    kind,
    gait,
    clip,
    direction: direction as DirectionKey,
    ending: ending as EndingKey,
    speed,
  };
}

export function isGeneratedId(id: string): boolean {
  return /^(loc|enter)\//.test(id);
}
