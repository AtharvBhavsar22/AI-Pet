import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Push_Pull_behaviour";
const CATEGORY = "object";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

const EDGE = 19;

const PUSH_SPEED = 2;
const PULL_SPEED = 2;

const PUSH_CLIPS = [
  { clip: "Pushing_Object_4", subCategory: "push", group: "object_push" },
  {
    clip: "Standing_Pushing_Object",
    subCategory: "push",
    group: "object_push",
  },
  {
    clip: "Standing_Pushing_Object_With_Intense_Effort",
    subCategory: "push",
    group: "object_push",
  },
];

const PULL_CLIPS = [
  { clip: "Pulling_Heavy_Object", subCategory: "pull", group: "object_pull" },
];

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
 * Structured 8-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<clip>__<direction>
 */
function buildId({
  variant,
  state,
  category,
  subCategory,
  group,
  face,
  clip,
  direction,
}) {
  return [
    variant,
    state ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "none",
    slug(clip),
    direction,
  ].join("__");
}

function buildName({
  state,
  category,
  subCategory,
  group,
  face,
  clip,
  direction,
  mode,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "none"}]`;
  const modeLabel = mode === "backward" ? " — walking backward" : "";
  return `${prefix} ${prettyName(clip)} — move ${direction}${modeLabel}`;
}

function moveSteps(clip, speed, startX, endX, rotY) {
  return [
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
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
    { type: "rotate", y: 0 },
  ];
}

// ─────────────────────────────────────────────────────────────
// Build — 8 behaviours (4 clips × 2 directions)
// ─────────────────────────────────────────────────────────────

const behaviours = [];

// Pushing — forward
for (const c of PUSH_CLIPS) {
  // right → left, face left (-90)
  {
    const rotation = -90;
    const face = faceFromRotation(rotation);
    behaviours.push({
      id: buildId({
        variant: "at",
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "right_to_left",
      }),
      name: buildName({
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "right_to_left",
        mode: "forward",
      }),
      state: STATE,
      category: CATEGORY,
      subCategory: c.subCategory,
      group: c.group,
      face,
      rotation,
      source: "object_move",
      direction: "right_to_left",
      mode: "forward",
      steps: moveSteps(c.clip, PUSH_SPEED, EDGE, -EDGE, rotation),
    });
  }

  // left → right, face right (+90)
  {
    const rotation = 90;
    const face = faceFromRotation(rotation);
    behaviours.push({
      id: buildId({
        variant: "at",
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "left_to_right",
      }),
      name: buildName({
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "left_to_right",
        mode: "forward",
      }),
      state: STATE,
      category: CATEGORY,
      subCategory: c.subCategory,
      group: c.group,
      face,
      rotation,
      source: "object_move",
      direction: "left_to_right",
      mode: "forward",
      steps: moveSteps(c.clip, PUSH_SPEED, -EDGE, EDGE, rotation),
    });
  }
}

// Pulling — backward, BOTH travel right → left, facing right
for (const c of PULL_CLIPS) {
  // right_to_left
  {
    const rotation = 90;
    const face = faceFromRotation(rotation);
    behaviours.push({
      id: buildId({
        variant: "at",
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "right_to_left",
      }),
      name: buildName({
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "right_to_left",
        mode: "backward",
      }),
      state: STATE,
      category: CATEGORY,
      subCategory: c.subCategory,
      group: c.group,
      face,
      rotation,
      source: "object_move",
      direction: "right_to_left",
      mode: "backward",
      steps: moveSteps(c.clip, PULL_SPEED, EDGE, -EDGE, rotation),
    });
  }

  // left_to_right (same route)
  {
    const rotation = 90;
    const face = faceFromRotation(rotation);
    behaviours.push({
      id: buildId({
        variant: "at",
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "left_to_right",
      }),
      name: buildName({
        state: STATE,
        category: CATEGORY,
        subCategory: c.subCategory,
        group: c.group,
        face,
        clip: c.clip,
        direction: "left_to_right",
        mode: "backward",
      }),
      state: STATE,
      category: CATEGORY,
      subCategory: c.subCategory,
      group: c.group,
      face,
      rotation,
      source: "object_move",
      direction: "left_to_right",
      mode: "backward",
      steps: moveSteps(c.clip, PULL_SPEED, EDGE, -EDGE, rotation),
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

const modeCounts = {};
for (const b of behaviours) modeCounts[b.mode] = (modeCounts[b.mode] ?? 0) + 1;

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
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<clip>__<direction>`,
);
lines.push(`# FACE VALUES : left (-90°) | right (90°)`);
lines.push(`# VARIANT     : at (single variant per behaviour)`);
lines.push(`# SOURCE      : object_move`);
lines.push(`# EDGE        : ±${EDGE}`);
lines.push(`# PUSH_SPEED  : ${PUSH_SPEED}`);
lines.push(`# PULL_SPEED  : ${PULL_SPEED}`);
lines.push(`# MODE        : forward (push) | backward (pull)`);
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
  lines.push(`    mode      : ${b.mode}`);
  lines.push(`    direction : ${b.direction}`);
  lines.push(`    face      : ${b.face}`);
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
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts)) {
  lines.push(`    ${g.padEnd(14)} ${groupCounts[g]}`);
}
lines.push("");
lines.push("  By mode:");
for (const m of Object.keys(modeCounts)) {
  lines.push(`    ${m.padEnd(14)} ${modeCounts[m]}`);
}
lines.push("");
lines.push("  By direction:");
for (const d of Object.keys(directionCounts)) {
  lines.push(`    ${d.padEnd(16)} ${directionCounts[d]}`);
}
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts)) {
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
}
lines.push("");
lines.push(`  By state: ${STATE}`);
lines.push(`  By category: ${CATEGORY}`);
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(`   Faces: ${Object.keys(faceCounts).join(", ")}`);
