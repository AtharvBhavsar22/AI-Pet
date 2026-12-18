import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Lying_behaviour";
const CATEGORY = "lying";
const IDLE_CLIP = "Standing_Idle_Breathing";

const LYING = [
  // ─────────────── LYING DOWN ───────────────
  "Lying_Cross_Legged_On_Ground_Peacefully_Idle",
  "Lying_Down_And_Breathing_Heavily",
  "Lying_Down_And_Falling_Asleep",
  "Lying_Down_Hand_Gesture",
  "Lying_Down_Head_Nodding",
  "Lying_Down_Mild_Coughing",
  "Lying_Down_Moaning",
  "Lying_Down_Reaching_Down_With_One_Arm",
  "Lying_Down_Severe_Coughing",
  "Lying_Down_Shaking_Head",
  "Lying_Down_Shrugging",
  "Lying_Down_Sleeping_Idle",
  "Lying_Left_Roll_While_Holding_Gun",
  "Lying_On_Back_Idle",
  "Lying_With_Legs_Crossed_And_Stretched_Idle",

  // ─────────────── SLEEPING ───────────────
  "Sleeping",
  "Sleeping_Still_Idle",
  "Sleeping_With_Hand_Movement_1",
  "Sleeping_With_Hand_Movement_2",
  "Sleeping_With_Head_Movement",
  "Sleeping_With_Slight_Movement_Idle",

  // ─────────────── LYING → STANDING ───────────────
  "Getting_Up_From_Prone_Position_Into_Guard",
  "Getting_Up_From_Supine_Position_Into_Guard",
  "Kip_Up_From_Ground",
  "Rising_From_Floor_3",
  "Waking_Up_From_Unconsciousness",
  "Waking_Up_From_Unconsciousness_2",
];

// Positions the pet can randomly appear at — the entry-pack stop points.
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

function lyingSteps(clip) {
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
      animation: IDLE_CLIP,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];

for (const clip of LYING) {
  const baseId = slug(clip);
  const baseName = prettyName(clip);

  // Variant 1 — from current position, no teleport
  behaviours.push({
    id: `at_lying_${baseId}`,
    name: `${baseName} (at current position)`,
    category: CATEGORY,
    source: "at_position",
    steps: lyingSteps(clip),
  });

  // Variant 2 — teleport to a random x, then play
  behaviours.push({
    id: `appear_lying_${baseId}`,
    name: `${baseName} (appear at random x)`,
    category: CATEGORY,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...lyingSteps(clip),
    ],
  });
}

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write files
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(library, null, 2));

const lines = [];
lines.push(`# ${PACK_NAME}.txt`);
lines.push(`# ${behaviours.length} lying behaviours`);
lines.push(`# ${LYING.length} clips × (1 at_position + 1 appear_random)`);
lines.push("");

for (const b of behaviours) {
  lines.push(`${b.id}`);
}
lines.push("");

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} behaviours → ${jsonPath}`);
console.log(`📋 List → ${txtPath}`);
