import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Walk_all_behaviour";
const CATEGORY = "walking";
const SUBCATEGORY = "walk";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

const WALK_CLIPS = [
  "Walking_Chill",
  "Walking_Furious_And_Angry",
  "Walking_Gentleman",
  "Walking_Holding_Object_With_Both_Hands",
  "Walking_In_Boxing_Guard",
  "Walking_Less_Unconscious",
  "Walking_More_Unconscious",
  "Walking_Normal",
  "Walking_Sideways_In_Boxing_Guard_1",
  "Walking_Sideways_In_Boxing_Guard_2",
  "Walking_Sneaking",
  "Walking_Standard",
  "Walking_Stealth_1",
  "Walking_Stealth_2",
  "Walking_Stealth_Aiming_Gun",
  "Walking_Stealth_Aiming_Gun_Slow",
  "Walking_With_Attitude",
  "Walking_With_One_Leg_Injured",
];

const SPEED_BY_CLIP = {
  Walking_Chill: 3,
  Walking_Furious_And_Angry: 4,
  Walking_Gentleman: 3,
  Walking_Holding_Object_With_Both_Hands: 4,
  Walking_In_Boxing_Guard: 4,
  Walking_Less_Unconscious: 2.5,
  Walking_More_Unconscious: 2,
  Walking_Normal: 4,
  Walking_Sideways_In_Boxing_Guard_1: 4,
  Walking_Sideways_In_Boxing_Guard_2: 4,
  Walking_Sneaking: 2.5,
  Walking_Standard: 4,
  Walking_Stealth_1: 3,
  Walking_Stealth_2: 3,
  Walking_Stealth_Aiming_Gun: 3,
  Walking_Stealth_Aiming_Gun_Slow: 2.5,
  Walking_With_Attitude: 4,
  Walking_With_One_Leg_Injured: 2.5,
};

const DEFAULT_SPEED = 4;

const EDGE = 19;
const STOP_EDGE = 18;
const ENTRY_STOPS = {
  left: [-13, -10, -5, 0],
  right: [13, 10, 5, 0],
};

const RANDOM_STOP_MIN = -13;
const RANDOM_STOP_MAX = 13;
const HALFWAY_RANDOM_PER_DIRECTION = 2;

const IDLE_BURST_DURATION = 0.35;
const IDLE_BURST_FADE = 0.15;

// Motion classification — all walk patterns translate the character
const MOTION = "moving";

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

function rotationForWalkDirection(direction) {
  switch (direction) {
    case "left_to_right":
      return 90;
    case "right_to_left":
      return -90;
    case "to_right":
      return 90;
    case "to_left":
      return -90;
    default:
      return 0;
  }
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function pretty(s) {
  return s.replace(/_/g, " ");
}

function randomStop(min, max, avoid = new Set()) {
  let x;
  let attempts = 0;
  do {
    x = Math.floor(Math.random() * (max - min + 1)) + min;
    attempts++;
  } while ((x === 0 || avoid.has(x)) && attempts < 50);
  return x;
}

/**
 * 9-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<sourceSuffix>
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
  sourceSuffix,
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
    sourceSuffix,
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
  description,
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "from current position" : "appear at random x";
  return `${prefix} ${pretty(clip)} — ${description} (${variantLabel})`;
}

function walkLeg(clip, toX, speed) {
  return {
    type: "parallel",
    steps: [
      { type: "animate", animation: clip, fill: "loop", inPlace: true },
      { type: "move", to: { x: toX, y: 0, z: 0 }, movement: "walking", speed },
    ],
  };
}

function stopTurnIdle() {
  return [
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: IDLE_BURST_DURATION,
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
      fade: 0,
    },
  ];
}

function teleport(x) {
  return { type: "teleport", to: { x, y: 0, z: 0 } };
}

// ─────────────────────────────────────────────────────────────
// Builders
// ─────────────────────────────────────────────────────────────

function buildEntry(clip, side, stopX) {
  const speed = SPEED_BY_CLIP[clip] ?? DEFAULT_SPEED;
  const fromX = side === "left" ? -STOP_EDGE : STOP_EDGE;
  const dirLabel = side === "left" ? "from_left" : "from_right";
  const stopSlug = String(stopX).replace("-", "neg");
  const suffix = `entry_${dirLabel}_stop_${stopSlug}`;

  const direction = side === "left" ? "left_to_right" : "right_to_left";
  const rotation = rotationForWalkDirection(direction);
  const face = faceFromRotation(rotation);

  return {
    id: buildId({
      variant: "at",
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_entry",
      face,
      motion: MOTION,
      clip,
      sourceSuffix: suffix,
    }),
    name: buildName({
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_entry",
      face,
      motion: MOTION,
      clip,
      description: `enter from ${side}, stop at ${stopX}`,
      variant: "at",
    }),
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: "walking_entry",
    face,
    rotation,
    motion: MOTION,
    source: "entry",
    direction,
    steps: [teleport(fromX), walkLeg(clip, stopX, speed), ...stopTurnIdle()],
  };
}

function buildAcross(clip, direction) {
  const speed = SPEED_BY_CLIP[clip] ?? DEFAULT_SPEED;
  const fromX = direction === "right_to_left" ? EDGE : -EDGE;
  const toX = direction === "right_to_left" ? -EDGE : EDGE;
  const suffix = `across_${direction}`;

  const rotation = rotationForWalkDirection(direction);
  const face = faceFromRotation(rotation);

  return {
    id: buildId({
      variant: "at",
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_across",
      face,
      motion: MOTION,
      clip,
      sourceSuffix: suffix,
    }),
    name: buildName({
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_across",
      face,
      motion: MOTION,
      clip,
      description: `across ${direction.replace(/_/g, " → ")}`,
      variant: "at",
    }),
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: "walking_across",
    face,
    rotation,
    motion: MOTION,
    source: "across",
    direction,
    steps: [teleport(fromX), walkLeg(clip, toX, speed)],
  };
}

function buildAcrossBack(clip, direction) {
  const speed = SPEED_BY_CLIP[clip] ?? DEFAULT_SPEED;
  const fromX = direction === "right_to_left" ? EDGE : -EDGE;
  const midX = direction === "right_to_left" ? -EDGE : EDGE;
  const suffix = `across_back_${direction}`;

  const rotation = rotationForWalkDirection(direction);
  const face = faceFromRotation(rotation);

  return {
    id: buildId({
      variant: "at",
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_across_back",
      face,
      motion: MOTION,
      clip,
      sourceSuffix: suffix,
    }),
    name: buildName({
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_across_back",
      face,
      motion: MOTION,
      clip,
      description: `across and back ${direction.replace(/_/g, " → ")}`,
      variant: "at",
    }),
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: "walking_across_back",
    face,
    rotation,
    motion: MOTION,
    source: "across_back",
    direction,
    steps: [
      teleport(fromX),
      walkLeg(clip, midX, speed),
      { type: "rotate", y: 180 },
      walkLeg(clip, fromX, speed),
    ],
  };
}

function buildHalfway(clip, side, stopX) {
  const speed = SPEED_BY_CLIP[clip] ?? DEFAULT_SPEED;
  const fromX = side === "right" ? EDGE : -EDGE;
  const dirLabel = side === "right" ? "from_right" : "from_left";
  const stopSlug = String(stopX).replace("-", "neg");
  const suffix = `halfway_${dirLabel}_stop_${stopSlug}`;

  const direction = side === "left" ? "left_to_right" : "right_to_left";
  const rotation = rotationForWalkDirection(direction);
  const face = faceFromRotation(rotation);

  return {
    id: buildId({
      variant: "at",
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_halfway",
      face,
      motion: MOTION,
      clip,
      sourceSuffix: suffix,
    }),
    name: buildName({
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_halfway",
      face,
      motion: MOTION,
      clip,
      description: `halfway from ${side}, stop at ${stopX}`,
      variant: "at",
    }),
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: "walking_halfway",
    face,
    rotation,
    motion: MOTION,
    source: "halfway",
    direction,
    steps: [teleport(fromX), walkLeg(clip, stopX, speed), ...stopTurnIdle()],
  };
}

function buildAcrossFromCurrent(clip, direction) {
  const speed = SPEED_BY_CLIP[clip] ?? DEFAULT_SPEED;
  const toX = direction === "to_right" ? EDGE : -EDGE;
  const suffix = `from_current_${direction}`;

  const rotation = rotationForWalkDirection(direction);
  const face = faceFromRotation(rotation);

  return {
    id: buildId({
      variant: "at",
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_from_current",
      face,
      motion: MOTION,
      clip,
      sourceSuffix: suffix,
    }),
    name: buildName({
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_from_current",
      face,
      motion: MOTION,
      clip,
      description: `from current → ${direction.replace(/_/g, " ")}`,
      variant: "at",
    }),
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: "walking_from_current",
    face,
    rotation,
    motion: MOTION,
    source: "from_current",
    direction,
    steps: [walkLeg(clip, toX, speed)],
  };
}

function buildWalkHome(clip) {
  const speed = SPEED_BY_CLIP[clip] ?? DEFAULT_SPEED;
  const rotation = 0;
  const face = faceFromRotation(rotation);

  return {
    id: buildId({
      variant: "at",
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_home",
      face,
      motion: MOTION,
      clip,
      sourceSuffix: "home",
    }),
    name: buildName({
      state: STATE,
      category: CATEGORY,
      subCategory: SUBCATEGORY,
      group: "walking_home",
      face,
      motion: MOTION,
      clip,
      description: "walk home to center",
      variant: "at",
    }),
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: "walking_home",
    face,
    rotation,
    motion: MOTION,
    source: "home",
    direction: "to_center",
    steps: [walkLeg(clip, 0, speed), ...stopTurnIdle()],
  };
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];

for (const clip of WALK_CLIPS) {
  for (const stopX of ENTRY_STOPS.left)
    behaviours.push(buildEntry(clip, "left", stopX));
  for (const stopX of ENTRY_STOPS.right)
    behaviours.push(buildEntry(clip, "right", stopX));

  behaviours.push(buildAcross(clip, "right_to_left"));
  behaviours.push(buildAcross(clip, "left_to_right"));
  behaviours.push(buildAcrossBack(clip, "right_to_left"));
  behaviours.push(buildAcrossBack(clip, "left_to_right"));

  const usedStops = new Set();
  for (const side of ["left", "right"]) {
    for (let i = 0; i < HALFWAY_RANDOM_PER_DIRECTION; i++) {
      const stopX = randomStop(RANDOM_STOP_MIN, RANDOM_STOP_MAX, usedStops);
      usedStops.add(stopX);
      behaviours.push(buildHalfway(clip, side, stopX));
    }
  }

  behaviours.push(buildAcrossFromCurrent(clip, "to_right"));
  behaviours.push(buildAcrossFromCurrent(clip, "to_left"));
  behaviours.push(buildWalkHome(clip));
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

const directionCounts = {};
for (const b of behaviours)
  directionCounts[b.direction] = (directionCounts[b.direction] ?? 0) + 1;

const sourceCounts = {};
for (const b of behaviours)
  sourceCounts[b.source] = (sourceCounts[b.source] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(`# CLIPS       : ${WALK_CLIPS.length} walking clips × 19 patterns`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<sourceSuffix>`,
);
lines.push(
  `# FACE        : facing direction (front | front_right | right | back_right | back | back_left | left | front_left)`,
);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (no appear_random — walk patterns are single-variant)`,
);
lines.push(
  `# SOURCE      : entry | across | across_back | halfway | from_current | home`,
);
lines.push(
  `# EDGE        : ±${EDGE} (across) | STOP_EDGE ±${STOP_EDGE} (entry)`,
);
lines.push(
  `# ENTRY STOPS : left=${JSON.stringify(ENTRY_STOPS.left)} | right=${JSON.stringify(ENTRY_STOPS.right)}`,
);
lines.push(
  `# HALFWAY     : ${HALFWAY_RANDOM_PER_DIRECTION} random stops per direction (${RANDOM_STOP_MIN}..${RANDOM_STOP_MAX}, avoid 0)`,
);
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

let lastGroup = null;
for (const b of behaviours) {
  if (b.group !== lastGroup) {
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push(`GROUP: ${b.group}`);
    lines.push(
      `  state=${b.state} | category=${b.category} | subCategory=${b.subCategory}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = b.group;
  }

  lines.push(`  CLIP: ${b.id}`);
  lines.push(`    source    : ${b.source}`);
  lines.push(`    direction : ${b.direction}`);
  lines.push(`    face      : ${b.face}`);
  lines.push(`    motion    : ${b.motion}`);
  lines.push(`    rotation  : ${b.rotation}°`);
  lines.push(`    steps     : ${b.steps.length}`);
  lines.push("");

  const stepSummary = b.steps.map((s) => {
    if (s.type === "teleport") return `teleport(${s.to.x})`;
    if (s.type === "rotate") return `rotate(y=${s.y}°)`;
    if (s.type === "parallel") {
      return `parallel(${s.steps
        .map((cs) => {
          if (cs.type === "animate")
            return `animate(${cs.animation}, ${cs.fill ?? "once"})`;
          if (cs.type === "move")
            return `move→(x=${cs.to.x}, speed=${cs.speed})`;
          return cs.type;
        })
        .join(" + ")})`;
    }
    if (s.type === "animate") {
      const fill = s.fill ?? "once";
      const dur = s.duration !== undefined ? ` dur=${s.duration}s` : "";
      return `animate(${s.animation}, ${fill}${dur})`;
    }
    return s.type;
  });
  lines.push(`    step-seq  : ${stepSummary.join(" → ")}`);
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total clips      : ${WALK_CLIPS.length}`);
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts)) {
  lines.push(`    ${g.padEnd(26)} ${groupCounts[g]}`);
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
lines.push("  By source:");
for (const s of Object.keys(sourceCounts)) {
  lines.push(`    ${s.padEnd(16)} ${sourceCounts[s]}`);
}
lines.push("");
lines.push("  By direction:");
for (const d of Object.keys(directionCounts)) {
  lines.push(`    ${d.padEnd(16)} ${directionCounts[d]}`);
}
lines.push("");
lines.push(`  By state: ${STATE}`);
lines.push(`  By category: ${CATEGORY}`);
lines.push(`  By subCategory: ${SUBCATEGORY}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} walking behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
