import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Hanging_behaviour";
const CATEGORY = "hanging";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";
const LANDING_CLIP = "Releasing_Ledge_And_Landing_On_Floor";

const FACE_LTR = "right"; // moving left → right
const FACE_RTL = "left"; // moving right → left
const MOTION = "moving";

const ROTATION_LTR = 90;
const ROTATION_RTL = -90;

const EDGE = 19;

// Range for hanging Y
const Y_MIN = 5;
const Y_MAX = 10;

const HANG_SPEED = 3;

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

function randomY() {
  return Math.floor(Math.random() * (Y_MAX - Y_MIN + 1)) + Y_MIN;
}

function randomStop() {
  // random X within screen range, avoiding edges
  return Math.floor(Math.random() * 21) - 10; // -10..+10
}

function stopSlug(stopX) {
  return String(stopX).replace("-", "neg");
}

function dirWord(direction) {
  return direction === "left_to_right" ? "left" : "right";
}

function faceFor(direction) {
  return direction === "left_to_right" ? FACE_LTR : FACE_RTL;
}

function rotationFor(direction) {
  return direction === "left_to_right" ? ROTATION_LTR : ROTATION_RTL;
}

/**
 * 10-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<direction>_<stop>
 *
 * For move-across (no stop) we use stop = "edge".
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
  direction,
  stopX,
}) {
  const dir = dirWord(direction);
  const stop = stopX === undefined || stopX === null ? "edge" : stopSlug(stopX);
  return [
    variant,
    state ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "front",
    motion ?? "still",
    slug(clip),
    `${dir}_${stop}`,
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
  direction,
  stopX,
  hangY,
  suffix,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const dirLabel =
    direction === "left_to_right" ? "left → right" : "right → left";
  const stopLabel =
    stopX === undefined || stopX === null
      ? "across to edge"
      : `stop ${stopX} @ y=${hangY} → drop → land → idle`;
  return `${prefix} ${prettyName(clip)} — ${dirLabel}, ${stopLabel}${suffix ? ` (${suffix})` : ""}`;
}

// ─────────────────────────────────────────────────────────────
// Step builders
// ─────────────────────────────────────────────────────────────

function moveAcrossSteps(clip, direction, hangY) {
  const leftToRight = direction === "left_to_right";
  const startX = leftToRight ? -EDGE : EDGE;
  const endX = leftToRight ? EDGE : -EDGE;

  return [
    { type: "teleport", to: { x: startX, y: hangY, z: 0 } },
    {
      type: "parallel",
      steps: [
        { type: "animate", animation: clip, fill: "loop", inPlace: true },
        {
          type: "move",
          to: { x: endX, y: hangY, z: 0 },
          movement: "walking",
          speed: HANG_SPEED,
        },
        { type: "rotate", y: 180 },
      ],
    },
  ];
}

/**
 * Hanging across to a random stop X at random Y, then drop to y=0,
 * land, idle, face camera.
 */
function moveAndDropSteps(clip, direction, stopX, hangY) {
  const leftToRight = direction === "left_to_right";
  const startX = leftToRight ? -EDGE : EDGE;

  return [
    { type: "teleport", to: { x: startX, y: hangY, z: 0 } },
    {
      type: "parallel",
      steps: [
        { type: "animate", animation: clip, fill: "loop", inPlace: true },
        {
          type: "move",
          to: { x: stopX, y: hangY, z: 0 },
          movement: "walking",
          speed: HANG_SPEED,
        },
        { type: "rotate", y: 180 },
      ],
    },
    // Drop to floor at the stop X
    { type: "teleport", to: { x: stopX, y: 0, z: 0 } },
    // Landing clip
    {
      type: "animate",
      animation: LANDING_CLIP,
      fill: "hold",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
    // Idle burst
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: 0.3,
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
    // Face camera
    { type: "rotate", y: 0 },
    // Settle idle
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// Clip mapping (direction ↔ clip swapped — left_to_right uses *_Right)
// ─────────────────────────────────────────────────────────────

const HOP_CLIP_LTR = "Hanging_Hopping_Right";
const HOP_CLIP_RTL = "Hanging_Hopping_Left";
const SHIFT_CLIP_LTR = "Hanging_Shifting_Right";
const SHIFT_CLIP_RTL = "Hanging_Shifting_Left";

// ─────────────────────────────────────────────────────────────
// Build — 8 behaviours (4 across + 4 drop)
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

function addAcross({ subCategory, group, clip, direction }) {
  const hangY = randomY();
  const face = faceFor(direction);
  const rotation = rotationFor(direction);

  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory,
    group,
    face,
    motion: MOTION,
    clip,
    direction,
  };

  const id = buildId({ variant: "at", ...common });
  behaviours.push({
    id,
    name: buildName({ variant: "at", ...common, hangY }),
    state: STATE,
    category: CATEGORY,
    subCategory,
    group,
    face,
    motion: MOTION,
    rotation,
    source: "hanging_move",
    direction,
    hangY,
    steps: moveAcrossSteps(clip, direction, hangY),
  });

  manifest.push({
    subCategory,
    group,
    clip,
    direction,
    stopX: null,
    hangY,
    face,
    motion: MOTION,
    rotation,
    source: "hanging_move",
    stepCount: 2,
    id,
  });
}

function addDrop({ subCategory, group, clip, direction }) {
  const stopX = randomStop();
  const hangY = randomY();
  const face = faceFor(direction);
  const rotation = rotationFor(direction);

  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory,
    group,
    face,
    motion: MOTION,
    clip,
    direction,
    stopX,
  };

  const id = buildId({ variant: "at", ...common });
  behaviours.push({
    id,
    name: buildName({ variant: "at", ...common, hangY }),
    state: STATE,
    category: CATEGORY,
    subCategory,
    group,
    face,
    motion: MOTION,
    rotation,
    source: "hanging_drop",
    direction,
    stopX,
    hangY,
    steps: moveAndDropSteps(clip, direction, stopX, hangY),
  });

  manifest.push({
    subCategory,
    group,
    clip,
    direction,
    stopX,
    hangY,
    face,
    motion: MOTION,
    rotation,
    source: "hanging_drop",
    stepCount: 7,
    id,
  });
}

// 1-2: Hopping across
addAcross({
  subCategory: "hop",
  group: "hanging_hop",
  clip: HOP_CLIP_LTR,
  direction: "left_to_right",
});
addAcross({
  subCategory: "hop",
  group: "hanging_hop",
  clip: HOP_CLIP_RTL,
  direction: "right_to_left",
});

// 3-4: Shifting across
addAcross({
  subCategory: "shift",
  group: "hanging_shift",
  clip: SHIFT_CLIP_LTR,
  direction: "left_to_right",
});
addAcross({
  subCategory: "shift",
  group: "hanging_shift",
  clip: SHIFT_CLIP_RTL,
  direction: "right_to_left",
});

// 5-6: Hopping → drop
addDrop({
  subCategory: "hop",
  group: "hanging_hop_drop",
  clip: HOP_CLIP_LTR,
  direction: "left_to_right",
});
addDrop({
  subCategory: "hop",
  group: "hanging_hop_drop",
  clip: HOP_CLIP_RTL,
  direction: "right_to_left",
});

// 7-8: Shifting → drop
addDrop({
  subCategory: "shift",
  group: "hanging_shift_drop",
  clip: SHIFT_CLIP_LTR,
  direction: "left_to_right",
});
addDrop({
  subCategory: "shift",
  group: "hanging_shift_drop",
  clip: SHIFT_CLIP_RTL,
  direction: "right_to_left",
});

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

const stateCounts = {};
for (const b of behaviours)
  stateCounts[b.state] = (stateCounts[b.state] ?? 0) + 1;

const subCounts = {};
for (const b of behaviours)
  subCounts[b.subCategory] = (subCounts[b.subCategory] ?? 0) + 1;

const dirCounts = {};
for (const m of manifest)
  dirCounts[m.direction] = (dirCounts[m.direction] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<direction>_<stop>`,
);
lines.push(`# FACE VALUES : right (left_to_right) | left (right_to_left)`);
lines.push(`# MOTION      : moving (translates across screen)`);
lines.push(
  `# ROTATION    : left_to_right → ${ROTATION_LTR}° | right_to_left → ${ROTATION_RTL}°`,
);
lines.push(`# SOURCE      : hanging_move | hanging_drop`);
lines.push(`# EDGE        : ±${EDGE}`);
lines.push(
  `# HANG Y      : random in [${Y_MIN}, ${Y_MAX}] (baked at generation time)`,
);
lines.push(
  `# STOP X      : random in [-10, +10] per drop behaviour (baked at generation time)`,
);
lines.push(
  `# CLIP ↔ DIR  : left_to_right uses *_Right clip; right_to_left uses *_Left clip (swapped)`,
);
lines.push(`# LANDING CLIP: ${LANDING_CLIP}`);
lines.push(`# IDLE CLIP   : ${IDLE_CLIP}`);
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
  lines.push(`    direction : ${m.direction}`);
  lines.push(`    stopX     : ${m.stopX === null ? "(edge)" : m.stopX}`);
  lines.push(`    hangY     : ${m.hangY}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    rotation  : ${m.rotation}°`);
  lines.push(`    source    : ${m.source}`);
  lines.push(`    steps     : ${m.stepCount}`);
  lines.push(`    id        : ${m.id}`);
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  (4 across + 4 drop)`);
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
lines.push("  By direction:");
for (const d of Object.keys(dirCounts))
  lines.push(`    ${d.padEnd(16)} ${dirCounts[d]}`);
lines.push("");
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);
lines.push(`  Landing clip    : ${LANDING_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
