import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Entry_running_behaviour";
const CATEGORY = "running";
const GROUP = "running_entry";
const STATE = "standing";
const SOURCE = "entry";

// Entry running translates the character
const MOTION = "moving";

const RUNNING = [
  "Jogging",
  "Running_1",
  "Running_2",
  "Running_Fast",
  "Running_Forward_In_A_Hurry",
  "Running_Forward_Playfully",
  "Running_Forward_While_Aiming_Gun",
  "Running_Forward_While_Holding_Slippers",
  "Running_Leaning_Forward_With_Arms_Extended_Backward",
  "Running_Medium",
  "Running_Slow",
  "Running_Standard",
  "Running_While_Hiding_Something_With_Both_Hands",
  "Running_With_Open_Hands",
  "Sprinting_Forward_While_Holding_Gun",
];

const RUN_SPEED_BY_CLIP = {
  Jogging: 6,
  Running_1: 9,
  Running_2: 9,
  Running_Fast: 12,
  Running_Forward_In_A_Hurry: 11,
  Running_Forward_Playfully: 8,
  Running_Forward_While_Aiming_Gun: 7,
  Running_Forward_While_Holding_Slippers: 8,
  Running_Leaning_Forward_With_Arms_Extended_Backward: 11,
  Running_Medium: 9,
  Running_Slow: 5,
  Running_Standard: 9,
  Running_While_Hiding_Something_With_Both_Hands: 8,
  Running_With_Open_Hands: 9,
  Sprinting_Forward_While_Holding_Gun: 13,
};

const RUN_SPEED_DEFAULT = 9;

const STOPS_LEFT = [-13, -10, -5, 0];
const STOPS_RIGHT = [13, 10, 5, 0];

const START_LEFT = -18;
const START_RIGHT = 18;
const IDLE_CLIP = "Standing_Idle_Breathing";
const STOP_IDLE_SECONDS = 0.35;
const STOP_IDLE_FADE = 0.15;

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function prettyClipName(clip) {
  return clip.replace(/_/g, " ");
}

function stopSlug(stopX) {
  return String(stopX).replace("-", "neg");
}

/**
 * 10-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<direction>_<stop>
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
  return [
    variant,
    state ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "front",
    motion ?? "still",
    slug(clip),
    `${direction}_${stopSlug(stopX)}`,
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
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "from current position" : "teleport to start";
  return `${prefix} ${prettyClipName(clip)} — enter from ${direction}, stop at ${stopX} (${variantLabel})`;
}

function buildRun(clip, fromSide, stopX) {
  const startX = fromSide === "L" ? START_LEFT : START_RIGHT;
  const dirWord = fromSide === "L" ? "left" : "right";
  const speed = RUN_SPEED_BY_CLIP[clip] ?? RUN_SPEED_DEFAULT;

  // Face direction — enters from left → faces right (90°); from right → faces left (-90°)
  const rotation = fromSide === "L" ? 90 : -90;
  const face = fromSide === "L" ? "right" : "left";

  const subCategory = `move_${dirWord}`;

  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory,
    group: GROUP,
    face,
    motion: MOTION,
    clip,
    direction: dirWord,
    stopX,
  };

  return {
    id: buildId({ variant: "at", ...common }),
    name: buildName({ variant: "at", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory,
    group: GROUP,
    face,
    motion: MOTION,
    rotation,
    source: SOURCE,
    direction: dirWord,
    stopX,
    steps: [
      { type: "teleport", to: { x: startX, y: 0, z: 0 } },
      {
        type: "parallel",
        steps: [
          { type: "animate", animation: clip, fill: "loop", inPlace: true },
          {
            type: "move",
            to: { x: stopX, y: 0, z: 0 },
            movement: "running",
            speed,
          },
        ],
      },
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        duration: STOP_IDLE_SECONDS,
        inPlace: true,
        movement: "stationary",
        fade: STOP_IDLE_FADE,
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
    ],
  };
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];

for (const clip of RUNNING) {
  for (const stopX of STOPS_LEFT) behaviours.push(buildRun(clip, "L", stopX));
  for (const stopX of STOPS_RIGHT) behaviours.push(buildRun(clip, "R", stopX));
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

const subCategoryCounts = {};
for (const b of behaviours)
  subCategoryCounts[b.subCategory] =
    (subCategoryCounts[b.subCategory] ?? 0) + 1;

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
lines.push(`# GENERATED   : ${totalBehaviours} entry-running behaviours`);
lines.push(`# CLIPS       : ${RUNNING.length} clips × 4 stops × 2 directions`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<direction>_<stop>`,
);
lines.push(`# FACE VALUES : right (from left) | left (from right)`);
lines.push(`# MOTION      : moving (translates across screen)`);
lines.push(`# SOURCE      : entry`);
lines.push(`# START EDGE  : left=${START_LEFT} | right=${START_RIGHT}`);
lines.push(
  `# STOP POINTS : left=${JSON.stringify(STOPS_LEFT)} | right=${JSON.stringify(STOPS_RIGHT)}`,
);
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

const subCategories = [...new Set(behaviours.map((b) => b.subCategory))];

for (const subCat of subCategories) {
  const subBehaviours = behaviours.filter((b) => b.subCategory === subCat);
  const sample = subBehaviours[0];

  lines.push("═══════════════════════════════════════════════════════════════");
  lines.push(`SUBCATEGORY: ${subCat}`);
  lines.push(
    `  state=${sample.state} | category=${sample.category} | group=${sample.group} | face=${sample.face} | motion=${sample.motion}`,
  );
  lines.push("═══════════════════════════════════════════════════════════════");
  lines.push("");

  for (const b of subBehaviours) {
    lines.push(`  CLIP: ${b.id}`);
    lines.push(`    clip      : ${slug(b.id.split("__").slice(-2)[0])}`);
    lines.push(`    direction : ${b.direction}`);
    lines.push(`    stopX     : ${b.stopX}`);
    lines.push(`    face      : ${b.face}`);
    lines.push(`    motion    : ${b.motion}`);
    lines.push(`    rotation  : ${b.rotation}°`);
    lines.push(`    source    : ${b.source}`);
    lines.push(`    steps     : ${b.steps.length}`);
    lines.push("");
  }
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${RUNNING.length}`);
lines.push("");
lines.push("  By subCategory:");
for (const sc of Object.keys(subCategoryCounts))
  lines.push(`    ${sc.padEnd(14)} ${subCategoryCounts[sc]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By direction:");
for (const d of Object.keys(directionCounts))
  lines.push(`    ${d.padEnd(14)} ${directionCounts[d]}`);
lines.push("");
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
