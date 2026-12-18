import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Sitting_behaviour";
const CATEGORY = "sitting";
const IDLE_CLIP = "Standing_Idle_Breathing";

const SITTING_ALL = [
  // ─────────────── SITTING IDLES & POSES ───────────────
  "Sitting_Idle_1",
  "Sitting_Idle_2",
  "Sitting_Idle_3",
  "Sitting_Cross_Legged",
  "Sitting_Gangster_Style",
  "Sitting_In_Masti",
  "Sitting_On_Floor_Idle",
  "Sitting_On_Ground_Dazed",
  "Sitting_And_Looking_Around_1",
  "Sitting_And_Looking_Around_2",

  // ─────────────── SITTING ACTIONS ───────────────
  "Sitting_And_Laughing",
  "Sitting_And_Listening_With_Hand_To_Ear",
  "Sitting_And_Pointing_At_Something",
  "Sitting_And_Pointing_At_Viewer",
  "Sitting_And_Pushing_Object_Then_Standing_Up",
  "Sitting_And_Stopping_Typing",
  "Sitting_And_Talking",
  "Sitting_And_Yelling",
  "Sitting_Bicep_Flex",
  "Sitting_Cheering_Level_1",
  "Sitting_Cheering_Level_2",
  "Sitting_Cheering_Level_3",
  "Sitting_Clapping",
  "Sitting_Cross_Legged_And_Talking",
  "Sitting_Disapproval_Gesture_With_Index_Finger",
  "Sitting_Disbelief_Gesture_1",
  "Sitting_Disbelief_Gesture_2",
  "Sitting_Down_And_Start_Typing",
  "Sitting_Excited_Fist_Pump_Gesture",
  "Sitting_Fast_Clapping",
  "Sitting_Fast_Clapping_With_Hands_Raised",
  "Sitting_Intense_Yes_Fist_Pump",
  "Sitting_Slow_Clapping",
  "Sitting_Slow_Clapping_With_Hands_Raised",
  "Sitting_Thumbs_Up_Gesture",
  "Sitting_Victory_Gesture",
  "Sitting_Yes_Fist_Pump",

  // ─────────────── SIT ↔ STAND TRANSITIONS ───────────────
  "Sitting_To_Standing",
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

function sittingSteps(clip) {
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

for (const clip of SITTING_ALL) {
  const baseId = slug(clip);
  const baseName = prettyName(clip);

  // Variant 1 — from current position, no teleport
  behaviours.push({
    id: `at_sitting_${baseId}`,
    name: `${baseName} (at current position)`,
    category: CATEGORY,
    source: "at_position",
    steps: sittingSteps(clip),
  });

  // Variant 2 — teleport to a random x, then play
  behaviours.push({
    id: `appear_sitting_${baseId}`,
    name: `${baseName} (appear at random x)`,
    category: CATEGORY,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...sittingSteps(clip),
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
lines.push(`# ${behaviours.length} sitting behaviours`);
lines.push(`# ${SITTING_ALL.length} clips × (1 at_position + 1 appear_random)`);
lines.push("");

for (const b of behaviours) {
  lines.push(`${b.id}`);
}
lines.push("");

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} behaviours → ${jsonPath}`);
console.log(`📋 List → ${txtPath}`);
