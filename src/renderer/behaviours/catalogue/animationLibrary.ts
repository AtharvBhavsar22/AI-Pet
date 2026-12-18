import rawLibrary from "../data/animations.json";

interface RawLibrary {
  folder: string;
  groups: Record<string, string[]>;
}

const lib = rawLibrary as RawLibrary;

/** Base folder for FBX files (used to verify AnimationConfig.basePath). */
export const ANIMATION_FOLDER = lib.folder;

/** Strip the .fbx suffix so names match AnimationConfig lookups. */
const strip = (name: string): string => name.replace(/\.fbx$/i, "");

/** All clip names (no .fbx) for a group. */
export function clipsInGroup(group: string): string[] {
  return (lib.groups[group] ?? []).map(strip);
}

/** All groups (for manifest / search). */
export function allGroups(): string[] {
  return Object.keys(lib.groups);
}

/** All clip names across every group (deduplicated). */
export function allClips(): Set<string> {
  const set = new Set<string>();
  for (const clips of Object.values(lib.groups)) {
    for (const c of clips) set.add(strip(c));
  }
  return set;
}

/** True if a clip exists in the library. */
export function clipExists(clip: string): boolean {
  return allClips().has(clip);
}
