import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Sitting_behaviour";
const CATEGORY = "sitting";
const STATE = "sitting";
const IDLE_CLIP = "Sitting_Idle_1";

// Motion classification — sitting behaviours do not translate
const MOTION = "still";

// 3 orientations for sitting (front, right, left)
const ORIENTATIONS = [
  { suffix: "front", rotation: 0 },
  { suffix: "right", rotation: 90 },
  { suffix: "left", rotation: -90 },
];

const SITTING_GROUPS = [
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_plain",
    clips: ["Sitting_Idle_1", "Sitting_Idle_2", "Sitting_Idle_3"],
  },
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_cross_legged",
    clips: ["Sitting_Cross_Legged"],
  },
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_gangster",
    clips: ["Sitting_Gangster_Style"],
  },
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_masti",
    clips: ["Sitting_In_Masti"],
  },
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_floor",
    clips: ["Sitting_On_Floor_Idle"],
  },
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_dazed",
    clips: ["Sitting_On_Ground_Dazed"],
  },
  {
    state: "sitting",
    category: "sitting",
    subCategory: "idle",
    group: "sitting_idle_looking_around",
    clips: ["Sitting_And_Looking_Around_1", "Sitting_And_Looking_Around_2"],
  },
];

const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function prettyName(s) {
  return s.replace(/_/g, " ");
}

/**
 * 9-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>
 */
function buildId({
  variant,
  state,
  category,
  subCategory,
  group,
  face,
  motion,
  clip,
}) {
  return [
    variant,
    state ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "front",
    motion ?? "still",
    slug(clip),
  ].join("__");
}

function buildName({
  state,
  category,
  subCategory,
  group,
  face,
  motion,
  clip,
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "at current position" : "appear at random x";
  return `${prefix} ${prettyName(clip)} (${variantLabel})`;
}

function sittingSteps(clip, idleClip, rotation) {
  const steps = [];
  if (rotation !== 0) {
    steps.push({ type: "rotate", y: rotation });
  }
  steps.push(
    {
      type: "animate",
      animation: clip,
      fill: "once",
      inPlace: true,
      movement: "stationary",
    },
    {
      type: "animate",
      animation: idleClip,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
  );
  return steps;
}

// ─────────────────────────────────────────────────────────────
// Build — 2 variants × 3 faces × clips
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

for (const g of SITTING_GROUPS) {
  const idleClip = g.idleClip ?? IDLE_CLIP;

  for (const clip of g.clips) {
    for (const o of ORIENTATIONS) {
      const common = {
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group: g.group,
        face: o.suffix,
        motion: MOTION,
        clip,
      };

      const atId = buildId({ variant: "at", ...common });
      behaviours.push({
        id: atId,
        name: buildName({ variant: "at", ...common }),
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group: g.group,
        face: o.suffix,
        motion: MOTION,
        rotation: o.rotation,
        source: "at_position",
        steps: sittingSteps(clip, idleClip, o.rotation),
      });

      const appearId = buildId({ variant: "appear", ...common });
      behaviours.push({
        id: appearId,
        name: buildName({ variant: "appear", ...common }),
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group: g.group,
        face: o.suffix,
        motion: MOTION,
        rotation: o.rotation,
        source: "appear_random",
        steps: [
          { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
          ...sittingSteps(clip, idleClip, o.rotation),
        ],
      });

      manifest.push({
        clip,
        idleClip,
        group: g.group,
        subCategory: g.subCategory,
        face: o.suffix,
        motion: MOTION,
        rotation: o.rotation,
        variants: [
          { id: atId, variant: "at", source: "at_position" },
          { id: appearId, variant: "appear", source: "appear_random" },
        ],
      });
    }
  }
}

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write JSON
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(library, null, 2));

// ─────────────────────────────────────────────────────────────
// Write detailed TXT
// ─────────────────────────────────────────────────────────────

const totalClips = SITTING_GROUPS.reduce((n, g) => n + g.clips.length, 0);
const totalBehaviours = behaviours.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(`# CLIPS       : ${totalClips} clips × 3 orientations × 2 variants`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(`# FACE VALUES : front (0°) | right (90°) | left (-90°)`);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

let lastGroup = null;
for (const m of manifest) {
  if (m.group !== lastGroup) {
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push(`GROUP: ${m.group}`);
    lines.push(
      `  state=${STATE} | category=${CATEGORY} | subCategory=${m.subCategory}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation : ${m.clip}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    rotation  : ${m.rotation}°`);
  lines.push(`    settle    : ${m.idleClip}`);
  lines.push(`    variants  :`);
  for (const v of m.variants) {
    const stepDesc =
      v.variant === "at"
        ? m.rotation !== 0
          ? `rotate(${m.rotation}°) → animate(${m.clip}, once) → animate(${m.idleClip}, loop)`
          : `animate(${m.clip}, once) → animate(${m.idleClip}, loop)`
        : m.rotation !== 0
          ? `teleport_random → rotate(${m.rotation}°) → animate(${m.clip}, once) → animate(${m.idleClip}, loop)`
          : `teleport_random → animate(${m.clip}, once) → animate(${m.idleClip}, loop)`;
    lines.push(`      - ${v.id}`);
    lines.push(
      `        variant=${v.variant} | source=${v.source} | steps=${stepDesc}`,
    );
  }
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${totalClips}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(30)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
lines.push("");
lines.push(`  By state: ${STATE}`);
lines.push(`  By category: ${CATEGORY}`);
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
