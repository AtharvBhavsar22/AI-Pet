import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Exercise_behaviour";
const CATEGORY = "exercise";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

const FACE = "front";
const MOTION = "still";

const SINGLES = [
  {
    clip: "Barbell_Shoulder_Squat_Exercise",
    subCategory: "strength",
    group: "exercise_barbell_shoulder_squat",
  },
  { clip: "Bicep_Curl", subCategory: "strength", group: "exercise_bicep_curl" },
  {
    clip: "Bicycle_Crunch",
    subCategory: "core",
    group: "exercise_bicycle_crunch",
  },
  {
    clip: "Boxing_Speed_Bag_Training",
    subCategory: "boxing",
    group: "exercise_boxing_speed_bag",
  },
  {
    clip: "Circle_Crunch",
    subCategory: "core",
    group: "exercise_circle_crunch",
  },
  {
    clip: "Clean_And_Jerk",
    subCategory: "strength",
    group: "exercise_clean_and_jerk",
  },
  {
    clip: "Dumbbell_Front_Raises",
    subCategory: "strength",
    group: "exercise_dumbbell_front_raises",
  },
  {
    clip: "Explosive_Push_Up",
    subCategory: "strength",
    group: "exercise_explosive_push_up",
  },
  {
    clip: "Neck_Stretching",
    subCategory: "stretch",
    group: "exercise_neck_stretching",
  },
  {
    clip: "Push_Up_03_Return_To_Standing",
    subCategory: "strength",
    group: "exercise_push_up_return",
  },
  {
    clip: "Squat_Bent_Arms_2",
    subCategory: "strength",
    group: "exercise_squat_bent_arms",
  },
  {
    clip: "Squat_Hands_Raised_1",
    subCategory: "strength",
    group: "exercise_squat_hands_raised",
  },
  { clip: "Warming_Up", subCategory: "warmup", group: "exercise_warming_up" },
];

const ROUTINES = [
  {
    id: "barbell_snatch",
    name: "Barbell Snatch",
    subCategory: "strength",
    group: "routine_barbell_snatch",
    clips: [
      "Barbell_Snatch_01_Start",
      "Barbell_Snatch_02_Middle",
      "Barbell_Snatch_03_End",
    ],
  },
  {
    id: "burpee",
    name: "Burpee",
    subCategory: "cardio",
    group: "routine_burpee",
    clips: [
      "Burpee_01_Starting_Position",
      "Burpee_02_Exercise",
      "Burpee_03_Finishing_Position",
    ],
  },
  {
    id: "jumping_jacks",
    name: "Jumping Jacks",
    subCategory: "cardio",
    group: "routine_jumping_jacks",
    clips: [
      "Jumping_Jacks_01_Start",
      "Jumping_Jacks_02_Exercise",
      "Jumping_Jacks_03_Stop",
    ],
  },
  {
    id: "overhead_squat",
    name: "Overhead Squat",
    subCategory: "strength",
    group: "routine_overhead_squat",
    clips: [
      "Overhead_Squat_01_Start",
      "Overhead_Squat_02_Exercise",
      "Overhead_Squat_03_End",
    ],
  },
  {
    id: "plank",
    name: "Plank",
    subCategory: "core",
    group: "routine_plank",
    clips: ["Plank_01_Start", "Plank_02_Hold", "Plank_03_End"],
  },
  {
    id: "pushups",
    name: "Push Ups",
    subCategory: "strength",
    group: "routine_pushups",
    clips: [
      "Push_Up_01_Get_Down",
      "Push_Up_02_Exercise",
      "Push_Up_03_Return_To_Standing",
    ],
  },
  {
    id: "sit_ups",
    name: "Sit Ups",
    subCategory: "core",
    group: "routine_sit_ups",
    clips: [
      "Sit_Up_01_Get_Down",
      "Sit_Up_02_Exercise",
      "Sit_Up_03_Return_To_Standing",
    ],
  },
  {
    id: "sumo_high_pull",
    name: "Sumo High Pull",
    subCategory: "strength",
    group: "routine_sumo_high_pull",
    clips: [
      "Sumo_High_Pull_01_Start",
      "Sumo_High_Pull_02_Middle",
      "Sumo_High_Pull_03_End",
    ],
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

function exerciseSteps(clips) {
  const steps = clips.map((clip) => ({
    type: "animate",
    animation: clip,
    fill: "once",
    inPlace: true,
    movement: "stationary",
  }));
  steps.push({
    type: "animate",
    animation: IDLE_CLIP,
    fill: "loop",
    inPlace: true,
    movement: "stationary",
    fade: 0.15,
  });
  return steps;
}

// ─────────────────────────────────────────────────────────────
// Build — singles + routines
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

// Singles
for (const s of SINGLES) {
  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: s.subCategory,
    group: s.group,
    face: FACE,
    motion: MOTION,
    clip: s.clip,
  };

  const atId = buildId({ variant: "at", ...common });
  behaviours.push({
    id: atId,
    name: buildName({ variant: "at", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: s.subCategory,
    group: s.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "at_position",
    steps: exerciseSteps([s.clip]),
  });

  const appearId = buildId({ variant: "appear", ...common });
  behaviours.push({
    id: appearId,
    name: buildName({ variant: "appear", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: s.subCategory,
    group: s.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...exerciseSteps([s.clip]),
    ],
  });

  manifest.push({
    kind: "single",
    clip: s.clip,
    animation: s.clip,
    subCategory: s.subCategory,
    group: s.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    settle: IDLE_CLIP,
    variants: [
      { id: atId, variant: "at", source: "at_position" },
      { id: appearId, variant: "appear", source: "appear_random" },
    ],
  });
}

// Routines
for (const r of ROUTINES) {
  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: r.subCategory,
    group: r.group,
    face: FACE,
    motion: MOTION,
    clip: r.id,
  };

  const atId = buildId({ variant: "at", ...common });
  behaviours.push({
    id: atId,
    name: buildName({ variant: "at", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: r.subCategory,
    group: r.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "at_position",
    steps: exerciseSteps(r.clips),
  });

  const appearId = buildId({ variant: "appear", ...common });
  behaviours.push({
    id: appearId,
    name: buildName({ variant: "appear", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: r.subCategory,
    group: r.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...exerciseSteps(r.clips),
    ],
  });

  manifest.push({
    kind: "routine",
    clip: r.id,
    animation: r.clips.join(" → "),
    clips: r.clips,
    subCategory: r.subCategory,
    group: r.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    settle: IDLE_CLIP,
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
const totalSingles = SINGLES.length;
const totalRoutines = ROUTINES.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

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
  `# CLIPS       : ${totalSingles} singles + ${totalRoutines} routines × 2 variants`,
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
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

// Grouped detail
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
  lines.push(`    kind      : ${m.kind}`);
  lines.push(`    animation : ${m.animation}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    rotation  : ${m.rotation}°`);
  lines.push(`    settle    : ${m.settle}`);
  lines.push(`    variants  :`);
  for (const v of m.variants) {
    const stepDesc =
      v.variant === "at"
        ? `animate(${m.animation}, once) → animate(${m.settle}, loop)`
        : `teleport_random → animate(${m.animation}, once) → animate(${m.settle}, loop)`;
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
lines.push(`  Singles          : ${totalSingles}`);
lines.push(`  Routines         : ${totalRoutines}`);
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
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By subCategory:");
for (const s of Object.keys(subCounts))
  lines.push(`    ${s.padEnd(14)} ${subCounts[s]}`);
lines.push("");
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
