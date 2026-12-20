import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Attention_behaviour";
const CATEGORY = "attention";
const IDLE_STANDING = "Standing_Idle_Breathing";
const IDLE_SITTING = "Sitting_Idle_1";

const FACE = "front";
const MOTION = "still";

const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

const CLIPS = [
  // fidget
  {
    clip: "Searching_Pockets",
    state: "standing",
    subCategory: "fidget",
    group: "attention_fidget",
  },
  {
    clip: "Standing_Checking_Floor",
    state: "standing",
    subCategory: "fidget",
    group: "attention_fidget",
  },

  // looking
  {
    clip: "Looking_Downward",
    state: "standing",
    subCategory: "look",
    group: "attention_look",
  },
  {
    clip: "Looking_Away_Gesture",
    state: "standing",
    subCategory: "look",
    group: "attention_look",
  },
  {
    clip: "Looking_Back_Over_Shoulder",
    state: "standing",
    subCategory: "look",
    group: "attention_look",
  },
  {
    clip: "Suddenly_Looking_Back_In_Shock",
    state: "standing",
    subCategory: "look",
    group: "attention_look",
  },

  // self examination
  {
    clip: "Examining_Himself_1",
    state: "standing",
    subCategory: "self",
    group: "attention_self",
  },
  {
    clip: "Examining_Himself_2",
    state: "standing",
    subCategory: "self",
    group: "attention_self",
  },

  // scan
  {
    clip: "Rapidly_Looking_Around_With_Head",
    state: "standing",
    subCategory: "scan",
    group: "attention_scan",
  },
  {
    clip: "Standing_Alert_Idle_Looking_Around_And_Observing",
    state: "standing",
    subCategory: "scan",
    group: "attention_scan",
  },
  {
    clip: "Standing_Looking_Around_To_Alert",
    state: "standing",
    subCategory: "scan",
    group: "attention_scan",
  },

  // sitting scan
  {
    clip: "Sitting_And_Looking_Around_1",
    state: "sitting",
    subCategory: "scan",
    group: "attention_scan",
  },
  {
    clip: "Sitting_And_Looking_Around_2",
    state: "sitting",
    subCategory: "scan",
    group: "attention_scan",
  },
];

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

function idleForState(state) {
  return state === "sitting" ? IDLE_SITTING : IDLE_STANDING;
}

function attentionSteps(clip, state) {
  return [
    {
      type: "animate",
      animation: clip,
      fill: "once",
      inPlace: true,
      movement: "stationary",
    },
    {
      type: "animate",
      animation: idleForState(state),
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// Build — 26 behaviours
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

for (const c of CLIPS) {
  const idleClip = idleForState(c.state);

  const common = {
    state: c.state,
    category: CATEGORY,
    subCategory: c.subCategory,
    group: c.group,
    face: FACE,
    motion: MOTION,
    clip: c.clip,
  };

  const atId = buildId({ variant: "at", ...common });
  behaviours.push({
    id: atId,
    name: buildName({ variant: "at", ...common }),
    state: c.state,
    category: CATEGORY,
    subCategory: c.subCategory,
    group: c.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "at_position",
    steps: attentionSteps(c.clip, c.state),
  });

  const appearId = buildId({ variant: "appear", ...common });
  behaviours.push({
    id: appearId,
    name: buildName({ variant: "appear", ...common }),
    state: c.state,
    category: CATEGORY,
    subCategory: c.subCategory,
    group: c.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...attentionSteps(c.clip, c.state),
    ],
  });

  manifest.push({
    state: c.state,
    subCategory: c.subCategory,
    group: c.group,
    clip: c.clip,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    settle: idleClip,
    variants: [
      { id: atId, variant: "at", source: "at_position" },
      { id: appearId, variant: "appear", source: "appear_random" },
    ],
  });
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

const totalBehaviours = behaviours.length;
const totalClips = CLIPS.length;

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

const subCounts = {};
for (const b of behaviours)
  subCounts[b.subCategory] = (subCounts[b.subCategory] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# CLIPS       : ${totalClips} clips × (at_position + appear_random)`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(`# FACE VALUES : front (0°)`);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(
  `# SETTLE CLIPS: standing → ${IDLE_STANDING} | sitting → ${IDLE_SITTING}`,
);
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
      `  state=${m.state} | category=${CATEGORY} | subCategory=${m.subCategory}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation : ${m.clip}`);
  lines.push(`    state     : ${m.state}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    rotation  : ${m.rotation}°`);
  lines.push(`    settle    : ${m.settle}`);
  lines.push(`    variants  :`);
  for (const v of m.variants) {
    const stepDesc =
      v.variant === "at"
        ? `animate(${m.clip}, once) → animate(${m.settle}, loop)`
        : `teleport_random → animate(${m.clip}, once) → animate(${m.settle}, loop)`;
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
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(10)} ${stateCounts[s]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By subCategory:");
for (const s of Object.keys(subCounts))
  lines.push(`    ${s.padEnd(20)} ${subCounts[s]}`);
lines.push("");
lines.push(
  `  Idle settle clips: standing → ${IDLE_STANDING} | sitting → ${IDLE_SITTING}`,
);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
