import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Emotion_behaviour";
const CATEGORY = "emotion";
const IDLE_CLIP = "Standing_Idle_Breathing";

// Positions the pet can randomly appear at — the entry-pack stop points.
const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

// All emotion clips — flat list, deduped.
const ALL_EMOTIONS = [
  // ANGER
  "Angry_Fist_Banging",
  "Angry_Fist_Shaking_Inward",
  "Angry_Fist_Slam",
  "Angry_Listening_And_Pointing_At_Viewer",
  "Angry_Pointing_Finger_At_Viewer",
  "Angry_Stance_Holding_Rod",
  "Angry_Stance_With_Crossed_Arms",
  "Annoyed_Head_Nodding",
  "Arguing_Aggressively_While_Talking_On_Phone",
  "Extremely_Frustrated_Idle",
  "Frustrated_Idle",
  "Mild_Angry_Fist_Shaking_Inward",
  "More_Frustrated_Idle",
  "Sitting_And_Yelling",
  "Standing_Aggressive_Chest_Thumping",
  "Standing_Frustrated_Arguing",
  "Standing_Furious_Roar",
  "Standing_Loud_Battle_Roar",
  "Standing_Mild_Arguing",
  "Talking_With_Simple_Arguing_Gestures_1",
  "Talking_With_Simple_Arguing_Gestures_2",
  "Talking_With_Simple_Arguing_Gestures_3",
  "Threatening_Gesture_Furious",
  "Threatening_Gesture_Smooth",
  "Walking_Furious_And_Angry",
  "Yelling_In_Frustration",
  "Yelling_With_Force",

  // SADNESS
  "Crying",
  "Defeated_1",
  "Defeated_2",
  "Disappointed",
  "Disappointed_Head_Shake",
  "Mild_Sad_Idle_1",
  "Mild_Sad_Idle_2",
  "Very_Sad_Idle",

  // HAPPINESS / JOY
  "Both_Arms_Cheering",
  "Double_Index_Finger_Celebration",
  "Excited_Dancing_And_Pointing_With_Both_Index_Fingers",
  "Excited_Small_Jumps",
  "Extremely_Excited_Yes_Gesture",
  "Happy_Idle_Level_1",
  "Happy_Idle_Level_2",
  "Happy_Idle_Level_3",
  "Jumping_Hooray",
  "Jumping_One_Hand_Up",
  "Laughing",
  "Peace_Sign_Celebration",
  "Sitting_And_Laughing",
  "Sitting_Cheering_Level_1",
  "Sitting_Cheering_Level_2",
  "Sitting_Cheering_Level_3",
  "Sitting_Clapping",
  "Sitting_Excited_Fist_Pump_Gesture",
  "Sitting_Fast_Clapping",
  "Sitting_Fast_Clapping_With_Hands_Raised",
  "Sitting_Intense_Yes_Fist_Pump",
  "Sitting_Slow_Clapping",
  "Sitting_Slow_Clapping_With_Hands_Raised",
  "Sitting_Yes_Fist_Pump",
  "Standing_Clapping",
  "Standing_Clapping_4",
  "Standing_Fist_Pump_1",
  "Standing_Yes_Fist_Pump",
  "Standing_Up_From_Chair_And_Appreciative_Clapping",
  "Standing_Up_From_Chair_And_Clapping",
  "Standing_Up_From_Chair_And_Clapping_High",
  "Standing_Up_From_Chair_And_Clapping_With_Fast_Repeated_Claps",
  "Standing_Up_From_Chair_And_Clapping_With_Wide_Arm_Movements",
  "Standing_Up_From_Chair_And_Intense_Yes_Fist_Pump",
  "Standing_Up_From_Chair_And_Yes_Fist_Pump",

  // FEAR / TERROR
  "Fearful_Backward_Running",
  "Terrified_Reaction",

  // RELIEF
  "Relieved_Sigh",

  // BOREDOM
  "Bored_Idle",

  // CONFIDENCE / ATTITUDE
  "Cocky_Confident_Gesture",
  "Loser_Gesture",
  "Sitting_Gangster_Style",
  "Walking_Gentleman",
  "Walking_With_Attitude",

  // BASHFUL / SHY
  "Bashful_Gesture",

  // PLAYFUL / UNUSUAL
  "Crazy_Gesture",
  "Whatever_Gesture",

  // EMOTION-RELATED GESTURES
  "Blowing_A_Kiss",
  "Expressing_Gratitude_Gesture",
  "Rejection_Gesture",
  "Taunting_Self_Praise",
  "Whispering_A_Secret",
  "Yawning_Gesture",
  "Wiping_Sweat_Gesture",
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

function emotionSteps(clip) {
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

for (const clip of ALL_EMOTIONS) {
  const baseId = slug(clip);
  const baseName = prettyName(clip);

  // Variant 1 — from current position, no teleport
  behaviours.push({
    id: `at_emotion_${baseId}`,
    name: `${baseName} (at current position)`,
    category: CATEGORY,
    source: "at_position",
    steps: emotionSteps(clip),
  });

  // Variant 2 — teleport to a random x, then play
  behaviours.push({
    id: `appear_emotion_${baseId}`,
    name: `${baseName} (appear at random x)`,
    category: CATEGORY,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...emotionSteps(clip),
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
lines.push(`# ${behaviours.length} emotion behaviours`);
lines.push(
  `# ${ALL_EMOTIONS.length} clips × (1 at_position + 1 appear_random)`,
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
