import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Transition_behaviour";
const CATEGORY = "transition";

const IDLE_STANDING = "Standing_Idle_Breathing";
const IDLE_SITTING = "Sitting_Idle_1";
const IDLE_LYING = "Lying_On_Back_Idle";

const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

// Motion classification — transitions don't translate across screen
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

const LYING_POSITIONS = [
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

const DEFAULT_POSITION = [{ suffix: "none", rotation: 0, label: "default" }];

// ─────────────────────────────────────────────────────────────
// Transition clips
// ─────────────────────────────────────────────────────────────

const TRANSITIONS = [
  // sit_stand — sitting ↔ standing
  {
    clip: "Standing_To_Sitting",
    stateStart: "standing",
    stateEnd: "sitting",
    subCategory: "sit_stand",
    group: "transition_sit_stand",
    positions: DEFAULT_POSITION,
  },
  {
    clip: "Standing_To_Sitting_And_Drinking",
    stateStart: "standing",
    stateEnd: "sitting",
    subCategory: "sit_stand",
    group: "transition_sit_stand",
    positions: DEFAULT_POSITION,
  },
  {
    clip: "Sitting_To_Standing",
    stateStart: "sitting",
    stateEnd: "standing",
    subCategory: "sit_stand",
    group: "transition_sit_stand",
    positions: DEFAULT_POSITION,
  },
  {
    clip: "Standing_Up_From_Chair",
    stateStart: "sitting",
    stateEnd: "standing",
    subCategory: "sit_stand",
    group: "transition_sit_stand",
    positions: DEFAULT_POSITION,
  },

  // lie_down — standing → lying
  {
    clip: "Lying_Down_And_Falling_Asleep",
    stateStart: "standing",
    stateEnd: "lying",
    subCategory: "lie_stand",
    group: "transition_lie_down",
    positions: LYING_POSITIONS,
  },

  // wake_up — lying → standing
  {
    clip: "Waking_Up_From_Unconsciousness",
    stateStart: "lying",
    stateEnd: "standing",
    subCategory: "lie_stand",
    group: "transition_wake_up",
    positions: LYING_POSITIONS,
  },
  {
    clip: "Waking_Up_From_Unconsciousness_2",
    stateStart: "lying",
    stateEnd: "standing",
    subCategory: "lie_stand",
    group: "transition_wake_up",
    positions: LYING_POSITIONS,
  },

  // get_up — lying → standing
  {
    clip: "Getting_Up_From_Prone_Position_Into_Guard",
    stateStart: "lying",
    stateEnd: "standing",
    subCategory: "lie_stand",
    group: "transition_get_up",
    positions: LYING_POSITIONS,
  },
  {
    clip: "Getting_Up_From_Supine_Position_Into_Guard",
    stateStart: "lying",
    stateEnd: "standing",
    subCategory: "lie_stand",
    group: "transition_get_up",
    positions: LYING_POSITIONS,
  },
  {
    clip: "Kip_Up_From_Ground",
    stateStart: "lying",
    stateEnd: "standing",
    subCategory: "lie_stand",
    group: "transition_get_up",
    positions: LYING_POSITIONS,
  },
  {
    clip: "Rising_From_Floor_3",
    stateStart: "lying",
    stateEnd: "standing",
    subCategory: "lie_stand",
    group: "transition_get_up",
    positions: LYING_POSITIONS,
  },

  // turn — standing → standing
  {
    clip: "Chill_Turning_Left",
    stateStart: "standing",
    stateEnd: "standing",
    subCategory: "turn",
    group: "transition_turn",
    positions: DEFAULT_POSITION,
  },
  {
    clip: "Chill_Turning_Right",
    stateStart: "standing",
    stateEnd: "standing",
    subCategory: "turn",
    group: "transition_turn",
    positions: DEFAULT_POSITION,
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
 * 10-slot id:
 *   <variant>__<stateStart>__<stateEnd>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<position>
 */
function buildId({
  variant,
  stateStart,
  stateEnd,
  category,
  subCategory,
  group,
  face,
  motion,
  clip,
  position,
}) {
  return [
    variant,
    stateStart ?? "none",
    stateEnd ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "front",
    motion ?? "still",
    slug(clip),
    position ?? "none",
  ].join("__");
}

function buildName({
  stateStart,
  stateEnd,
  category,
  subCategory,
  group,
  face,
  motion,
  clip,
  position,
  variant,
}) {
  const prefix = `[${stateStart ?? "none"} → ${stateEnd ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "at current position" : "appear at random x";
  const posLabel = position && position !== "none" ? ` — ${position}` : "";
  return `${prefix} ${prettyName(clip)}${posLabel} (${variantLabel})`;
}

function idleForState(state) {
  switch (state) {
    case "sitting":
      return IDLE_SITTING;
    case "lying":
      return IDLE_LYING;
    case "standing":
    default:
      return IDLE_STANDING;
  }
}

function transitionSteps(clip, stateEnd, rotation) {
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
      animation: idleForState(stateEnd),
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

for (const t of TRANSITIONS) {
  for (const pos of t.positions) {
    const rotation = pos.rotation ?? 0;
    const face = faceFromRotation(rotation);
    const settle = idleForState(t.stateEnd);

    const common = {
      stateStart: t.stateStart,
      stateEnd: t.stateEnd,
      category: CATEGORY,
      subCategory: t.subCategory,
      group: t.group,
      face,
      motion: MOTION,
      clip: t.clip,
      position: pos.suffix,
    };

    const atId = buildId({ variant: "at", ...common });
    behaviours.push({
      id: atId,
      name: buildName({ variant: "at", ...common }),
      stateStart: t.stateStart,
      stateEnd: t.stateEnd,
      category: CATEGORY,
      subCategory: t.subCategory,
      group: t.group,
      face,
      motion: MOTION,
      rotation,
      position: pos.suffix,
      source: "at_position",
      steps: transitionSteps(t.clip, t.stateEnd, rotation),
    });

    const appearId = buildId({ variant: "appear", ...common });
    behaviours.push({
      id: appearId,
      name: buildName({ variant: "appear", ...common }),
      stateStart: t.stateStart,
      stateEnd: t.stateEnd,
      category: CATEGORY,
      subCategory: t.subCategory,
      group: t.group,
      face,
      motion: MOTION,
      rotation,
      position: pos.suffix,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...transitionSteps(t.clip, t.stateEnd, rotation),
      ],
    });

    manifest.push({
      clip: t.clip,
      stateStart: t.stateStart,
      stateEnd: t.stateEnd,
      subCategory: t.subCategory,
      group: t.group,
      face,
      motion: MOTION,
      rotation,
      position: pos.suffix,
      settle,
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
// Write detailed TXT
// ─────────────────────────────────────────────────────────────

const totalBehaviours = behaviours.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const positionCounts = {};
for (const b of behaviours)
  positionCounts[b.position] = (positionCounts[b.position] ?? 0) + 1;

const stateTransitionCounts = {};
for (const b of behaviours) {
  const key = `${b.stateStart} → ${b.stateEnd}`;
  stateTransitionCounts[key] = (stateTransitionCounts[key] ?? 0) + 1;
}

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# ID FORMAT   : <variant>__<stateStart>__<stateEnd>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<position>`,
);
lines.push(
  `# FACE VALUES : front | front_right | right | back_right | back | back_left | left | front_left`,
);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# POSITIONS   : none (default) | head_right_legs_left | head_left_legs_right | legs_toward_head_away`,
);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(
  `# SETTLE CLIP : per stateEnd — standing→${IDLE_STANDING} | sitting→${IDLE_SITTING} | lying→${IDLE_LYING}`,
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
    lines.push(`  category=${CATEGORY} | subCategory=${m.subCategory}`);
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation  : ${m.clip}`);
  lines.push(`    stateStart : ${m.stateStart}`);
  lines.push(`    stateEnd   : ${m.stateEnd}`);
  lines.push(`    position   : ${m.position}`);
  lines.push(`    face       : ${m.face}`);
  lines.push(`    motion     : ${m.motion}`);
  lines.push(`    rotation   : ${m.rotation}°`);
  lines.push(`    settle     : ${m.settle}`);
  lines.push(`    variants   :`);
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
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts)) {
  lines.push(`    ${g.padEnd(26)} ${groupCounts[g]}`);
}
lines.push("");
lines.push("  By state transition:");
for (const k of Object.keys(stateTransitionCounts)) {
  lines.push(`    ${k.padEnd(24)} ${stateTransitionCounts[k]}`);
}
lines.push("");
lines.push("  By position:");
for (const p of Object.keys(positionCounts)) {
  lines.push(`    ${p.padEnd(24)} ${positionCounts[p]}`);
}
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts)) {
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
}
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts)) {
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
}
lines.push("");
lines.push(`  Category: ${CATEGORY}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
