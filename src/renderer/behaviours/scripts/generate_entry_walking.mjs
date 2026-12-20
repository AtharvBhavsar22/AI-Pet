import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Entry_walking_behaviour";
const CATEGORY = "walking";
const SUBCATEGORY = "move";
const GROUP = "walking_entry";
const STATE = "standing";
const SOURCE = "entry";

// Entry walking translates the character
const MOTION = "moving";

const WALKING = [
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

const WALK_SPEED_BY_CLIP = {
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

const WALK_SPEED_DEFAULT = 4;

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

function buildWalk(clip, fromSide, stopX) {
  const startX = fromSide === "L" ? START_LEFT : START_RIGHT;
  const dirWord = fromSide === "L" ? "left" : "right";
  const speed = WALK_SPEED_BY_CLIP[clip] ?? WALK_SPEED_DEFAULT;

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
            movement: "walking",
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

for (const clip of WALKING) {
  for (const stopX of STOPS_LEFT) behaviours.push(buildWalk(clip, "L", stopX));
  for (const stopX of STOPS_RIGHT) behaviours.push(buildWalk(clip, "R", stopX));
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
lines.push(`# GENERATED   : ${totalBehaviours} entry-walking behaviours`);
lines.push(`# CLIPS       : ${WALKING.length} clips × 4 stops × 2 directions`);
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
lines.push(`  Total clips      : ${WALKING.length}`);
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
