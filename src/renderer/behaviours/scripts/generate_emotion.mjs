import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Emotion_behaviour";
const CATEGORY = "emotion";
const IDLE_STANDING = "Standing_Idle_Breathing";
const IDLE_SITTING = "Sitting_Idle_1";

const FACE = "front";
const MOTION = "still";

const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

const ALL_EMOTIONS = [
  // ─── ANGER ───
  { clip: "Angry_Fist_Banging", group: "anger", state: "sitting" },
  { clip: "Angry_Fist_Shaking_Inward", group: "anger", state: "standing" },
  { clip: "Angry_Fist_Slam", group: "anger", state: "standing" },
  {
    clip: "Angry_Listening_And_Pointing_At_Viewer",
    group: "anger",
    state: "sitting",
  },
  {
    clip: "Angry_Pointing_Finger_At_Viewer",
    group: "anger",
    state: "standing",
  },
  { clip: "Angry_Stance_Holding_Rod", group: "anger", state: "standing" },
  { clip: "Angry_Stance_With_Crossed_Arms", group: "anger", state: "standing" },
  { clip: "Annoyed_Head_Nodding", group: "anger", state: "standing" },
  {
    clip: "Arguing_Aggressively_While_Talking_On_Phone",
    group: "anger",
    state: "standing",
  },
  { clip: "Extremely_Frustrated_Idle", group: "anger", state: "standing" },
  { clip: "Frustrated_Idle", group: "anger", state: "standing" },
  { clip: "Mild_Angry_Fist_Shaking_Inward", group: "anger", state: "standing" },
  { clip: "More_Frustrated_Idle", group: "anger", state: "standing" },
  { clip: "Sitting_And_Yelling", group: "anger", state: "sitting" },
  {
    clip: "Standing_Aggressive_Chest_Thumping",
    group: "anger",
    state: "standing",
  },
  { clip: "Standing_Frustrated_Arguing", group: "anger", state: "standing" },
  { clip: "Standing_Furious_Roar", group: "anger", state: "standing" },
  { clip: "Standing_Loud_Battle_Roar", group: "anger", state: "standing" },
  { clip: "Standing_Mild_Arguing", group: "anger", state: "standing" },
  {
    clip: "Talking_With_Simple_Arguing_Gestures_1",
    group: "anger",
    state: "standing",
  },
  {
    clip: "Talking_With_Simple_Arguing_Gestures_2",
    group: "anger",
    state: "standing",
  },
  {
    clip: "Talking_With_Simple_Arguing_Gestures_3",
    group: "anger",
    state: "standing",
  },
  { clip: "Threatening_Gesture_Furious", group: "anger", state: "standing" },
  { clip: "Threatening_Gesture_Smooth", group: "anger", state: "standing" },
  { clip: "Walking_Furious_And_Angry", group: "anger", state: "standing" },
  { clip: "Yelling_In_Frustration", group: "anger", state: "standing" },
  { clip: "Yelling_With_Force", group: "anger", state: "standing" },

  // ─── SADNESS ───
  { clip: "Crying", group: "sadness", state: "standing" },
  { clip: "Defeated_1", group: "sadness", state: "standing" },
  { clip: "Defeated_2", group: "sadness", state: "standing" },
  { clip: "Disappointed", group: "sadness", state: "standing" },
  { clip: "Disappointed_Head_Shake", group: "sadness", state: "standing" },
  { clip: "Mild_Sad_Idle_1", group: "sadness", state: "standing" },
  { clip: "Mild_Sad_Idle_2", group: "sadness", state: "standing" },
  { clip: "Very_Sad_Idle", group: "sadness", state: "standing" },

  // ─── HAPPINESS ───
  { clip: "Both_Arms_Cheering", group: "happiness", state: "standing" },
  {
    clip: "Double_Index_Finger_Celebration",
    group: "happiness",
    state: "standing",
  },
  {
    clip: "Excited_Dancing_And_Pointing_With_Both_Index_Fingers",
    group: "happiness",
    state: "standing",
  },
  { clip: "Excited_Small_Jumps", group: "happiness", state: "standing" },
  {
    clip: "Extremely_Excited_Yes_Gesture",
    group: "happiness",
    state: "standing",
  },
  { clip: "Happy_Idle_Level_1", group: "happiness", state: "standing" },
  { clip: "Happy_Idle_Level_2", group: "happiness", state: "standing" },
  { clip: "Happy_Idle_Level_3", group: "happiness", state: "standing" },
  { clip: "Jumping_Hooray", group: "happiness", state: "standing" },
  { clip: "Jumping_One_Hand_Up", group: "happiness", state: "standing" },
  { clip: "Laughing", group: "happiness", state: "standing" },
  { clip: "Peace_Sign_Celebration", group: "happiness", state: "standing" },
  { clip: "Sitting_And_Laughing", group: "happiness", state: "sitting" },
  { clip: "Sitting_Cheering_Level_1", group: "happiness", state: "sitting" },
  { clip: "Sitting_Cheering_Level_2", group: "happiness", state: "sitting" },
  { clip: "Sitting_Cheering_Level_3", group: "happiness", state: "sitting" },
  { clip: "Sitting_Clapping", group: "happiness", state: "sitting" },
  {
    clip: "Sitting_Excited_Fist_Pump_Gesture",
    group: "happiness",
    state: "sitting",
  },
  { clip: "Sitting_Fast_Clapping", group: "happiness", state: "sitting" },
  {
    clip: "Sitting_Fast_Clapping_With_Hands_Raised",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Sitting_Intense_Yes_Fist_Pump",
    group: "happiness",
    state: "sitting",
  },
  { clip: "Sitting_Slow_Clapping", group: "happiness", state: "sitting" },
  {
    clip: "Sitting_Slow_Clapping_With_Hands_Raised",
    group: "happiness",
    state: "sitting",
  },
  { clip: "Sitting_Yes_Fist_Pump", group: "happiness", state: "sitting" },
  { clip: "Standing_Clapping", group: "happiness", state: "standing" },
  { clip: "Standing_Clapping_4", group: "happiness", state: "sitting" },
  { clip: "Standing_Fist_Pump_1", group: "happiness", state: "sitting" },
  { clip: "Standing_Yes_Fist_Pump", group: "happiness", state: "standing" },
  {
    clip: "Standing_Up_From_Chair_And_Appreciative_Clapping",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Standing_Up_From_Chair_And_Clapping",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Standing_Up_From_Chair_And_Clapping_High",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Standing_Up_From_Chair_And_Clapping_With_Fast_Repeated_Claps",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Standing_Up_From_Chair_And_Clapping_With_Wide_Arm_Movements",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Standing_Up_From_Chair_And_Intense_Yes_Fist_Pump",
    group: "happiness",
    state: "sitting",
  },
  {
    clip: "Standing_Up_From_Chair_And_Yes_Fist_Pump",
    group: "happiness",
    state: "sitting",
  },

  // ─── FEAR ───
  { clip: "Terrified_Reaction", group: "fear", state: "standing" },

  // ─── RELIEF ───
  { clip: "Relieved_Sigh", group: "relief", state: "standing" },

  // ─── BOREDOM ───
  { clip: "Bored_Idle", group: "boredom", state: "standing" },

  // ─── CONFIDENCE ───
  { clip: "Cocky_Confident_Gesture", group: "confidence", state: "standing" },
  { clip: "Loser_Gesture", group: "confidence", state: "standing" },
  { clip: "Sitting_Gangster_Style", group: "confidence", state: "sitting" },

  // ─── BASHFUL ───
  { clip: "Bashful_Gesture", group: "bashful", state: "standing" },

  // ─── PLAYFUL ───
  { clip: "Crazy_Gesture", group: "playful", state: "standing" },
  { clip: "Whatever_Gesture", group: "playful", state: "standing" },

  // ─── EXTRA ───
  { clip: "Blowing_A_Kiss", group: "extra", state: "standing" },
  { clip: "Expressing_Gratitude_Gesture", group: "extra", state: "standing" },
  { clip: "Rejection_Gesture", group: "extra", state: "standing" },
  { clip: "Taunting_Self_Praise", group: "extra", state: "standing" },
  { clip: "Whispering_A_Secret", group: "extra", state: "standing" },
  { clip: "Yawning_Gesture", group: "extra", state: "standing" },
  { clip: "Wiping_Sweat_Gesture", group: "extra", state: "standing" },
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

/**
 * 9-slot id:
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>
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
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "at current position" : "appear at random x";
  return `${prefix} ${prettyName(clip)} (${variantLabel})`;
}

function emotionSteps(clip, state) {
  const idleClip = state === "sitting" ? IDLE_SITTING : IDLE_STANDING;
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
      animation: idleClip,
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
const manifest = [];

for (const e of ALL_EMOTIONS) {
  const idleClip = e.state === "sitting" ? IDLE_SITTING : IDLE_STANDING;

  const common = {
    state: e.state,
    category: CATEGORY,
    subCategory: e.group,
    group: e.group,
    face: FACE,
    motion: MOTION,
    clip: e.clip,
  };

  const atId = buildId({ variant: "at", ...common });
  behaviours.push({
    id: atId,
    name: buildName({ variant: "at", ...common }),
    state: e.state,
    category: CATEGORY,
    subCategory: e.group,
    group: e.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "at_position",
    steps: emotionSteps(e.clip, e.state),
  });

  const appearId = buildId({ variant: "appear", ...common });
  behaviours.push({
    id: appearId,
    name: buildName({ variant: "appear", ...common }),
    state: e.state,
    category: CATEGORY,
    subCategory: e.group,
    group: e.group,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...emotionSteps(e.clip, e.state),
    ],
  });

  manifest.push({
    state: e.state,
    group: e.group,
    clip: e.clip,
    face: FACE,
    motion: MOTION,
    rotation: 0,
    settle: idleClip,
    variants: [
      { id: atId, variant: "at", source: "at_position" },
      { id: appearId, variant: "appear", source: "appear_random" },
    ],
  });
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

const stateCounts = {};
for (const b of behaviours)
  stateCounts[b.state] = (stateCounts[b.state] ?? 0) + 1;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# CLIPS       : ${ALL_EMOTIONS.length} clips × (at_position + appear_random)`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(`# FACE VALUES : front (0°)`);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(
  `# SETTLE CLIPS: standing → ${IDLE_STANDING} | sitting → ${IDLE_SITTING}`,
);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

// Grouped by state then group
const states = [...new Set(manifest.map((m) => m.state))];

for (const state of states) {
  lines.push("═══════════════════════════════════════════════════════════════");
  lines.push(`STATE: ${state}`);
  lines.push("═══════════════════════════════════════════════════════════════");
  lines.push("");

  const stateManifest = manifest.filter((m) => m.state === state);
  const groups = [...new Set(stateManifest.map((m) => m.group))];

  for (const groupName of groups) {
    lines.push(`── GROUP: ${groupName}`);
    lines.push("");

    const groupManifest = stateManifest.filter((m) => m.group === groupName);
    for (const m of groupManifest) {
      lines.push(`  CLIP: ${m.clip}`);
      lines.push(`    animation : ${m.clip}`);
      lines.push(`    face      : ${m.face}`);
      lines.push(`    motion    : ${m.motion}`);
      lines.push(`    rotation  : ${m.rotation}°`);
      lines.push(`    settle    : ${m.settle}`);
      lines.push(`    variants  :`);
      for (const v of m.variants) {
        const stepDesc =
          v.variant === "at"
            ? `animate(${m.clip}, once) → animate(${m.settle}, loop)`
            : `teleport_random → animate(${m.clip}, once) → animate(${m.settle}, loop)`;
        lines.push(`      - ${v.id}`);
        lines.push(
          `        variant=${v.variant} | source=${v.source} | steps=${stepDesc}`,
        );
      }
      lines.push("");
    }
  }
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${ALL_EMOTIONS.length}`);
lines.push("");
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(10)} ${stateCounts[s]}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(14)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push(
  `  Idle settle clips: standing → ${IDLE_STANDING} | sitting → ${IDLE_SITTING}`,
);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
