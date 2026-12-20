import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Lying_behaviour";

const IDLE_LYING = "Lying_On_Back_Idle";
const IDLE_SLEEPING = "Sleeping_Still_Idle";

// Face is "none" — lying is a state, not a facing direction
const FACE = "none";

// Motion classification — lying behaviours stay in place
const MOTION = "still";

// The 3 lying orientation variants
const ORIENTATIONS = [
  {
    suffix: "head_right_legs_left",
    rotation: -90,
    label: "head right, legs left (side)",
  },
  {
    suffix: "head_left_legs_right",
    rotation: 90,
    label: "head left, legs right (side)",
  },
  {
    suffix: "legs_toward_head_away",
    rotation: 180,
    label: "legs toward camera, head away",
  },
];

const LYING_GROUPS = [
  {
    state: "lying",
    category: "lying",
    subCategory: "idle",
    group: "lying_idle",
    idleClip: IDLE_LYING,
    clips: [
      "Lying_Cross_Legged_On_Ground_Peacefully_Idle",
      "Lying_On_Back_Idle",
      "Lying_With_Legs_Crossed_And_Stretched_Idle",
      "Lying_Down_Sleeping_Idle",
    ],
  },
  {
    state: "lying",
    category: "lying",
    subCategory: "transition",
    group: "sit_to_lie",
    idleClip: IDLE_LYING,
    clips: ["Lying_Down_And_Falling_Asleep"],
  },
  {
    state: "lying",
    category: "lying",
    subCategory: "coughing",
    group: "lying_coughing",
    idleClip: IDLE_LYING,
    clips: [
      "Lying_Down_And_Breathing_Heavily",
      "Lying_Down_Mild_Coughing",
      "Lying_Down_Severe_Coughing",
    ],
  },
  {
    state: "lying",
    category: "lying",
    subCategory: "moaning",
    group: "lying_moaning",
    idleClip: IDLE_LYING,
    clips: ["Lying_Down_Moaning"],
  },
  {
    state: "lying",
    category: "lying",
    subCategory: "gesture",
    group: "lying_gestures",
    idleClip: IDLE_LYING,
    clips: [
      "Lying_Down_Hand_Gesture",
      "Lying_Down_Head_Nodding",
      "Lying_Down_Shaking_Head",
      "Lying_Down_Shrugging",
    ],
  },
  {
    state: "lying",
    category: "lying",
    subCategory: "reaching",
    group: "lying_reaching",
    idleClip: IDLE_LYING,
    clips: ["Lying_Down_Reaching_Down_With_One_Arm"],
  },
  {
    state: "lying",
    category: "lying",
    subCategory: "gun",
    group: "lying_rolling",
    idleClip: IDLE_LYING,
    clips: ["Lying_Left_Roll_While_Holding_Gun"],
  },
  {
    state: "lying",
    category: "sleeping",
    subCategory: "sleep",
    group: "sleeping",
    idleClip: IDLE_SLEEPING,
    clips: [
      "Sleeping",
      "Sleeping_Still_Idle",
      "Sleeping_With_Hand_Movement_1",
      "Sleeping_With_Hand_Movement_2",
      "Sleeping_With_Head_Movement",
      "Sleeping_With_Slight_Movement_Idle",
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
 * 10-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<orientation>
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
  orient,
}) {
  return [
    variant,
    state ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "none",
    motion ?? "still",
    slug(clip),
    orient ?? "none",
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
  orient,
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "none"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "at current position" : "appear at random x";
  return `${prefix} ${prettyName(clip)} — ${orient} (${variantLabel})`;
}

function lyingSteps(clip, idleClip, rotation) {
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
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

for (const g of LYING_GROUPS) {
  const idleClip = g.idleClip ?? IDLE_LYING;

  for (const clip of g.clips) {
    for (const o of ORIENTATIONS) {
      const common = {
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group: g.group,
        face: FACE,
        motion: MOTION,
        clip,
        orient: o.suffix,
      };

      const atId = buildId({ variant: "at", ...common });
      behaviours.push({
        id: atId,
        name: buildName({ variant: "at", ...common }),
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group: g.group,
        face: FACE,
        motion: MOTION,
        orientation: o.suffix,
        rotation: o.rotation,
        source: "at_position",
        steps: lyingSteps(clip, idleClip, o.rotation),
      });

      const appearId = buildId({ variant: "appear", ...common });
      behaviours.push({
        id: appearId,
        name: buildName({ variant: "appear", ...common }),
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group: g.group,
        face: FACE,
        motion: MOTION,
        orientation: o.suffix,
        rotation: o.rotation,
        source: "appear_random",
        steps: [
          { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
          ...lyingSteps(clip, idleClip, o.rotation),
        ],
      });

      manifest.push({
        group: g.group,
        subCategory: g.subCategory,
        clip,
        orientation: o.suffix,
        rotation: o.rotation,
        face: FACE,
        motion: MOTION,
        settle: idleClip,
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

const totalClips = LYING_GROUPS.reduce((n, g) => n + g.clips.length, 0);
const totalBehaviours = behaviours.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const orientCounts = {};
for (const b of behaviours)
  orientCounts[b.orientation] = (orientCounts[b.orientation] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(`# CLIPS       : ${totalClips} clips × 3 orientations × 2 variants`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<orientation>`,
);
lines.push(
  `# FACE        : ${FACE} (lying is a state, not a facing direction)`,
);
lines.push(`# MOTION      : ${MOTION} (lying behaviours stay in place)`);
lines.push(
  `# ORIENTATIONS: head_right_legs_left (-90°) | head_left_legs_right (90°) | legs_toward_head_away (180°)`,
);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(
  `# SETTLE CLIPS: lying → ${IDLE_LYING} | sleeping → ${IDLE_SLEEPING}`,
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
    lines.push(`  subCategory=${m.subCategory} | settle=${m.settle}`);
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    orientation : ${m.orientation} | rotation=${m.rotation}°`);
  lines.push(`    face        : ${m.face}`);
  lines.push(`    motion      : ${m.motion}`);
  lines.push(`    settle      : ${m.settle}`);
  lines.push(`    variants    :`);
  for (const v of m.variants) {
    const stepDesc =
      v.variant === "at"
        ? m.rotation !== 0
          ? `rotate(${m.rotation}°) → animate(${m.clip}, once) → animate(${m.settle}, loop)`
          : `animate(${m.clip}, once) → animate(${m.settle}, loop)`
        : m.rotation !== 0
          ? `teleport_random → rotate(${m.rotation}°) → animate(${m.clip}, once) → animate(${m.settle}, loop)`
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
lines.push(`  Total clips      : ${totalClips} × 3 orientations × 2 variants`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(20)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By orientation:");
for (const o of Object.keys(orientCounts))
  lines.push(`    ${o.padEnd(24)} ${orientCounts[o]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push(
  `  Idle settle clips: lying → ${IDLE_LYING} | sleeping → ${IDLE_SLEEPING}`,
);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Motion: ${Object.keys(motionCounts).join(", ")} | Orientations: ${Object.keys(orientCounts).join(", ")}`,
);
