import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Water_behaviour";
const CATEGORY = "water";
const SUBCATEGORY = "swim";
const STATE = "standing";

const EDGE = 21;
const EDGE_STOP = 14;

const PADDLE_CLIP = "Paddling";
const SWIM_CLIP = "Swimming";
const TO_EDGE_CLIP = "Swimming_Towards_Edge";
const IDLE_CLIP = "Standing_Idle_Breathing";

const PADDLE_SPEED = 4;
const SWIM_SPEED = 5;

const TO_EDGE_FADE = 0.2;
const IDLE_BURST_SECONDS = 0.3;
const IDLE_BURST_FADE = 0.15;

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
 * Structured 9-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>
 *   - face   : facing direction (front, left, right, back, front_right, ...)
 *   - motion : still (in place) | moving (translates across screen)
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
  suffix,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  return `${prefix} ${prettyName(clip)}${suffix ? ` — ${suffix}` : ""}`;
}

// ─────────────────────────────────────────────────────────────
// Step builders
// ─────────────────────────────────────────────────────────────

function moveAcrossSteps(clip, speed, direction) {
  const fromRight = direction === "right_to_left";
  const startX = fromRight ? EDGE : -EDGE;
  const endX = fromRight ? -EDGE : EDGE;
  const rotY = fromRight ? -90 : 90;

  return {
    face: fromRight ? "left" : "right",
    motion: "moving",
    steps: [
      { type: "teleport", to: { x: startX, y: 0, z: 0 } },
      { type: "rotate", y: rotY },
      {
        type: "parallel",
        steps: [
          { type: "animate", animation: clip, fill: "loop", inPlace: true },
          {
            type: "move",
            to: { x: endX, y: 0, z: 0 },
            movement: "walking",
            speed,
          },
        ],
      },
    ],
  };
}

function moveToEdgeSteps(direction) {
  const fromRight = direction === "right_to_left";
  const startX = fromRight ? EDGE : -EDGE;
  const endX = fromRight ? -EDGE_STOP : EDGE_STOP;
  const rotY = fromRight ? -90 : 90;

  return {
    face: fromRight ? "left" : "right",
    motion: "moving",
    steps: [
      { type: "teleport", to: { x: startX, y: 0, z: 0 } },
      { type: "rotate", y: rotY },
      {
        type: "parallel",
        steps: [
          {
            type: "animate",
            animation: SWIM_CLIP,
            fill: "loop",
            inPlace: true,
          },
          {
            type: "move",
            to: { x: endX, y: 0, z: 0 },
            movement: "walking",
            speed: SWIM_SPEED,
          },
        ],
      },
      {
        type: "animate",
        animation: TO_EDGE_CLIP,
        fill: "hold",
        inPlace: true,
        movement: "stationary",
        fade: TO_EDGE_FADE,
      },
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        duration: IDLE_BURST_SECONDS,
        inPlace: true,
        movement: "stationary",
        fade: IDLE_BURST_FADE,
      },
      { type: "rotate", y: 0 },
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        inPlace: true,
        movement: "stationary",
        fade: 0.15,
      },
    ],
  };
}

// ─────────────────────────────────────────────────────────────
// Build — 6 behaviours
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

function pushWaterBehaviour({
  variant,
  group,
  clip,
  source,
  direction,
  built,
  suffix,
}) {
  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group,
    face: built.face,
    motion: built.motion,
    clip,
  };

  const id = buildId({ variant, ...common });
  const name = buildName({ ...common, suffix });

  behaviours.push({
    id,
    name,
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group,
    face: built.face,
    motion: built.motion,
    source,
    direction,
    steps: built.steps,
  });

  manifest.push({
    group,
    clip,
    variant,
    face: built.face,
    motion: built.motion,
    source,
    direction,
    id,
    steps: built.steps,
  });
}

pushWaterBehaviour({
  variant: "at",
  group: "water_paddling",
  clip: "paddling_right_to_left",
  source: "water_move",
  direction: "right_to_left",
  suffix: "move right → left",
  built: moveAcrossSteps(PADDLE_CLIP, PADDLE_SPEED, "right_to_left"),
});

pushWaterBehaviour({
  variant: "at",
  group: "water_paddling",
  clip: "paddling_left_to_right",
  source: "water_move",
  direction: "left_to_right",
  suffix: "move left → right",
  built: moveAcrossSteps(PADDLE_CLIP, PADDLE_SPEED, "left_to_right"),
});

pushWaterBehaviour({
  variant: "at",
  group: "water_swimming",
  clip: "swimming_right_to_left",
  source: "water_move",
  direction: "right_to_left",
  suffix: "move right → left",
  built: moveAcrossSteps(SWIM_CLIP, SWIM_SPEED, "right_to_left"),
});

pushWaterBehaviour({
  variant: "at",
  group: "water_swimming",
  clip: "swimming_left_to_right",
  source: "water_move",
  direction: "left_to_right",
  suffix: "move left → right",
  built: moveAcrossSteps(SWIM_CLIP, SWIM_SPEED, "left_to_right"),
});

pushWaterBehaviour({
  variant: "at",
  group: "water_swimming",
  clip: "swimming_to_edge_left",
  source: "water_move",
  direction: "left_to_right",
  suffix: "move left → 14, then Towards Edge → idle → rotate to camera",
  built: moveToEdgeSteps("left_to_right"),
});

pushWaterBehaviour({
  variant: "at",
  group: "water_swimming",
  clip: "swimming_to_edge_right",
  source: "water_move",
  direction: "right_to_left",
  suffix: "move right → -14, then Towards Edge → idle → rotate to camera",
  built: moveToEdgeSteps("right_to_left"),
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

const directionCounts = {};
for (const b of behaviours)
  directionCounts[b.direction] = (directionCounts[b.direction] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(
  `# FACE        : facing direction (front | left | right | back | front_right | front_left | back_right | back_left)`,
);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (no teleport_random — teleport uses fixed edge coordinates)`,
);
lines.push(`# SOURCE      : water_move`);
lines.push(`# EDGE        : ±${EDGE}`);
lines.push(`# EDGE_STOP   : ±${EDGE_STOP}`);
lines.push(`# PADDLE_SPEED: ${PADDLE_SPEED}`);
lines.push(`# SWIM_SPEED  : ${SWIM_SPEED}`);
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
      `  state=${STATE} | category=${CATEGORY} | subCategory=${SUBCATEGORY}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    variant   : ${m.variant}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    direction : ${m.direction}`);
  lines.push(`    source    : ${m.source}`);
  lines.push(`    steps     : ${m.steps.length}`);
  lines.push(`    id        : ${m.id}`);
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
  lines.push(`    ${g.padEnd(20)} ${groupCounts[g]}`);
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
lines.push("  By direction:");
for (const d of Object.keys(directionCounts)) {
  lines.push(`    ${d.padEnd(14)} ${directionCounts[d]}`);
}
lines.push("");
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
