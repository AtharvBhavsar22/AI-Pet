import review from "./review.json";

export interface ManifestEntry {
  id: string;
  good: boolean;
  tweak?: string;
}

export function buildManifest(allIds: string[]): ManifestEntry[] {
  const good = new Set(review.good);
  const bad = new Set(review.bad);
  const tweaks = review.tweaks as Record<string, string>;

  return allIds.map((id) => ({
    id,
    good: good.has(id) && !bad.has(id),
    tweak: tweaks[id],
  }));
}

export function goodIds(): string[] {
  return review.good;
}
