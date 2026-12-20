import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Standing_behaviour";
const IDLE_CLIP = "Standing_Idle_Breathing";

// Motion classification — standing behaviours do not translate
const MOTION = "still";

// ─────────────────────────────────────────────────────────────
// Facing / rotation helpers
// ─────────────────────────────────────────────────────────────

function faceFromRotation(rotationDeg) {
  let deg = ((rotationDeg % 360) + 360) % 360;
  const step = Math.round(deg / 45) % 8;
  switch (step) {
    case 0:
      return "front";
    case 1:
      return "front_right";
    case 2:
      return "right";
    case 3:
      return "back_right";
    case 4:
      return "back";
    case 5:
      return "back_left";
    case 6:
      return "left";
    case 7:
      return "front_left";
    default:
      return "front";
  }
}

function rotationFromFace(face) {
  switch (face) {
    case "front":
      return 0;
    case "front_right":
      return 45;
    case "right":
      return 90;
    case "back_right":
      return 135;
    case "back":
      return 180;
    case "back_left":
      return -135;
    case "left":
      return -90;
    case "front_left":
      return -45;
    default:
      return 0;
  }
}

// ─────────────────────────────────────────────────────────────
// Standing clips + groups
// ─────────────────────────────────────────────────────────────

const STANDING_GROUPS = [
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_natural",
    clips: [
      { clip: "Standing_Natural_Idle", rotation: 0 },
      { clip: "Standing_Natural_Idle_2", rotation: 0 },
    ],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_still",
    clips: [{ clip: "Standing_Still_Idle", rotation: 0 }],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_breathing",
    clips: [
      { clip: "Standing_Still_Idle_With_Breathing", rotation: 0 },
      { clip: "Standing_Idle_Breathing", rotation: 0 },
    ],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_casual",
    clips: [{ clip: "Standing_Casual_Leaning_Idle", rotation: 0 }],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_weight_shift",
    clips: [
      { clip: "Standing_Weight_Shifting", rotation: 0 },
      { clip: "Standing_Weight_Shifting_With_Gesture", rotation: 0 },
    ],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_monk",
    clips: [{ clip: "Standing_Monk_Idle", rotation: 0 }],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "idle",
    group: "standing_idle_sinister",
    clips: [{ clip: "Sinister_Dance_Idle", rotation: 0 }],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "alert",
    group: "standing_idle_alert",
    clips: [
      { clip: "Standing_Alert_Idle_Legs_Together", rotation: 0 },
      { clip: "Standing_Alert_Idle_Looking_Around_And_Observing", rotation: 0 },
      { clip: "Standing_Alert_Idle_With_Intense_Breathing", rotation: 0 },
      { clip: "Standing_Looking_Around_To_Alert", rotation: 0 },
    ],
  },
  {
    state: "standing",
    category: "standing",
    subCategory: "gun",
    group: "standing_idle_gun",
    clips: [{ clip: "Standing_Idle_Holding_Gun", rotation: 0 }],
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

function standingSteps(clip, rotationDeg) {
  const steps = [];
  if (rotationDeg !== 0) {
    steps.push({ type: "rotate", y: rotationDeg });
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
      animation: IDLE_CLIP,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
  );
  return steps;
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const clipManifest = [];

for (const g of STANDING_GROUPS) {
  for (const entry of g.clips) {
    const clip = typeof entry === "string" ? entry : entry.clip;
    const rotation = typeof entry === "string" ? 0 : (entry.rotation ?? 0);
    const face = faceFromRotation(rotation);

    const common = {
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face,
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
      face,
      motion: MOTION,
      rotation,
      source: "at_position",
      steps: standingSteps(clip, rotation),
    });

    const appearId = buildId({ variant: "appear", ...common });
    behaviours.push({
      id: appearId,
      name: buildName({ variant: "appear", ...common }),
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face,
      motion: MOTION,
      rotation,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...standingSteps(clip, rotation),
      ],
    });

    clipManifest.push({
      group: g.group,
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      clip,
      animation: clip,
      face,
      motion: MOTION,
      rotation,
      variants: [
        { id: atId, variant: "at", source: "at_position" },
        { id: appearId, variant: "appear", source: "appear_random" },
      ],
    });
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
// Write DETAILED TXT
// ─────────────────────────────────────────────────────────────

const totalClips = clipManifest.length;
const totalBehaviours = behaviours.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const stateCounts = {};
for (const b of behaviours)
  stateCounts[b.state] = (stateCounts[b.state] ?? 0) + 1;

const categoryCounts = {};
for (const b of behaviours)
  categoryCounts[b.category] = (categoryCounts[b.category] ?? 0) + 1;

const subCategoryCounts = {};
for (const b of behaviours)
  subCategoryCounts[b.subCategory] =
    (subCategoryCounts[b.subCategory] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# CLIPS       : ${totalClips} clips × 2 variants (at_position + appear_random)`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(
  `# FACE VALUES : front | front_right | right | back_right | back | back_left | left | front_left`,
);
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
for (const entry of clipManifest) {
  if (entry.group !== lastGroup) {
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push(`GROUP: ${entry.group}`);
    lines.push(
      `  state=${entry.state} | category=${entry.category} | subCategory=${entry.subCategory}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = entry.group;
  }

  lines.push(`  CLIP: ${entry.clip}`);
  lines.push(`    animation : ${entry.animation}`);
  lines.push(`    face      : ${entry.face}`);
  lines.push(`    motion    : ${entry.motion}`);
  lines.push(`    rotation  : ${entry.rotation}°`);
  lines.push(`    variants  :`);
  for (const v of entry.variants) {
    const stepDesc =
      v.variant === "at"
        ? entry.rotation !== 0
          ? `rotate(${entry.rotation}°) → animate(${entry.clip}, once) → animate(${IDLE_CLIP}, loop)`
          : `animate(${entry.clip}, once) → animate(${IDLE_CLIP}, loop)`
        : entry.rotation !== 0
          ? `teleport_random → rotate(${entry.rotation}°) → animate(${entry.clip}, once) → animate(${IDLE_CLIP}, loop)`
          : `teleport_random → animate(${entry.clip}, once) → animate(${IDLE_CLIP}, loop)`;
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
lines.push(
  `  Total variants   : at_position (${totalClips}) + appear_random (${totalClips})`,
);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(28)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(14)} ${stateCounts[s]}`);
lines.push("");
lines.push("  By category:");
for (const c of Object.keys(categoryCounts))
  lines.push(`    ${c.padEnd(14)} ${categoryCounts[c]}`);
lines.push("");
lines.push("  By subCategory:");
for (const sc of Object.keys(subCategoryCounts))
  lines.push(`    ${sc.padEnd(14)} ${subCategoryCounts[sc]}`);
lines.push("");
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
