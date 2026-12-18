import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Standing_behaviour";
const CATEGORY = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

const STANDING_ALL = [
  // ─────────────── STANDING IDLES ───────────────
  "Standing_Natural_Idle",
  "Standing_Natural_Idle_2",
  "Standing_Still_Idle",
  "Standing_Still_Idle_With_Breathing",
  "Standing_Idle_Breathing",
  "Standing_Casual_Leaning_Idle",
  "Standing_Weight_Shifting",
  "Standing_Weight_Shifting_With_Gesture",
  "Standing_Monk_Idle",
  "Standing_Alert_Idle_Legs_Together",
  "Standing_Alert_Idle_Looking_Around_And_Observing",
  "Standing_Alert_Idle_With_Intense_Breathing",
  "Standing_Looking_Around_To_Alert",
  "Standing_Idle_Holding_Gun",

  // ─────────────── STANDING ACTIONS ───────────────
  "Standing_And_Pointing_At_Viewer",
  "Standing_Aggressive_Chest_Thumping",
  "Standing_Checking_Floor",
  "Standing_Clapping",
  "Standing_Clapping_4",
  "Standing_Fist_Pump_1",
  "Standing_Frustrated_Arguing",
  "Standing_Furious_Roar",
  "Standing_Loud_Battle_Roar",
  "Standing_Loud_Yell_With_Cupped_Hands",
  "Standing_Mild_Arguing",
  "Standing_Overhand_Object_Throw",
  "Standing_Pulling_And_Throwing_Plant",
  "Standing_Pushing_Object",
  "Standing_Pushing_Object_With_Intense_Effort",
  "Standing_Underhand_Object_Throw",
  "Standing_Yes_Fist_Pump",

  // ─────────────── STAND ↔ SIT TRANSITIONS ───────────────
  "Standing_To_Sitting",
  "Standing_To_Sitting_And_Drinking",
  "Standing_Up_From_Chair",
  "Standing_Up_From_Chair_And_Appreciative_Clapping",
  "Standing_Up_From_Chair_And_Clapping",
  "Standing_Up_From_Chair_And_Clapping_High",
  "Standing_Up_From_Chair_And_Clapping_With_Fast_Repeated_Claps",
  "Standing_Up_From_Chair_And_Clapping_With_Wide_Arm_Movements",
  "Standing_Up_From_Chair_And_Intense_Yes_Fist_Pump",
  "Standing_Up_From_Chair_And_Yes_Fist_Pump",

  // ─────────────── STANDING TURNS ───────────────
  "Standing_Turning_180_Degrees_Backward_With_Gun_Aimed_From_Stomach",
  "Standing_Turning_360_Degrees_Backward_To_The_Right",
  "Standing_Turning_Left_45_Degrees_With_Gun",
  "Standing_Turning_Left_90_Degrees_With_Gun_3",
  "Standing_Turning_Left_90_Degrees_With_Gun_Aimed_From_Stomach",
  "Standing_Turning_Left_And_Returning_To_Still",
  "Standing_Turning_Right_45_Degrees_With_Gun",
  "Standing_Turning_Right_90_Degrees_With_Gun",
  "Standing_Turning_Right_90_Degrees_With_Gun_Aimed_From_Stomach",
  "Standing_Turning_Right_And_Returning_To_Still",

  // ─────────────── STANDING STANCES (Combat) ───────────────
  "Standing_Boxing_Stance",
  "Standing_Boxing_Stance_2",
  "Standing_Martial_Arts_Stance_1",
  "Standing_Martial_Arts_Stance_2",

  // ─────────────── STANDING → PRONE / ROLL ───────────────
  "Standing_Forward_Dive_Roll_Fast",
  "Standing_Forward_Dive_Roll_Slow",
  "Standing_Forward_Dive_Roll_While_Holding_Gun",

  // ─────────────── STANDING ACROBATICS ───────────────
  "Standing_Backflip",
  "Angled_Standing_Backflip",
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

function standingSteps(clip) {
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

for (const clip of STANDING_ALL) {
  const baseId = slug(clip);
  const baseName = prettyName(clip);

  // Variant 1 — from current position, no teleport
  behaviours.push({
    id: `at_standing_${baseId}`,
    name: `${baseName} (at current position)`,
    category: CATEGORY,
    source: "at_position",
    steps: standingSteps(clip),
  });

  // Variant 2 — teleport to a random x, then play
  behaviours.push({
    id: `appear_standing_${baseId}`,
    name: `${baseName} (appear at random x)`,
    category: CATEGORY,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...standingSteps(clip),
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
lines.push(`# ${behaviours.length} standing behaviours`);
lines.push(
  `# ${STANDING_ALL.length} clips × (1 at_position + 1 appear_random)`,
);
lines.push("");

for (const b of behaviours) {
  lines.push(`${b.id}`);
}
lines.push("");

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} behaviours → ${jsonPath}`);
console.log(`📋 List → ${txtPath}`);
