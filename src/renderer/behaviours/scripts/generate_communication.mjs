import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Communication_behaviour";
const CATEGORY = "communication";
const STATE_DEFAULT = "standing";
const IDLE_STANDING = "Standing_Idle_Breathing";
const IDLE_SITTING = "Sitting_Idle_1";
const IDLE_LYING = "Lying_On_Back_Idle";

const FACE = "front";
const MOTION = "still";

const SKIP_DUPLICATES = false;

const COMMUNICATION_GROUPS = [
  // ─── acknowledgement ───
  {
    subCategory: "acknowledgement",
    group: "communication_acknowledgement",
    clips: [{ clip: "Acknowledging_With_Head_Nod", state: "standing" }],
  },
  // ─── agreement ───
  {
    subCategory: "agreement",
    group: "communication_agreement",
    clips: [
      { clip: "Agreeing_Casually_With_Gesture", state: "standing" },
      { clip: "Agreeing_With_Head_Nod", state: "standing" },
      { clip: "Agreeing_With_Long_Head_Nod", state: "standing" },
      { clip: "Agreeing_With_Strong_Head_Nod", state: "standing" },
    ],
  },
  // ─── disagreement ───
  {
    subCategory: "disagreement",
    group: "communication_disagreement",
    clips: [
      { clip: "Saying_No_With_Index_Finger", state: "standing" },
      { clip: "Shaking_Head_No", state: "standing" },
      {
        clip: "Sitting_Disapproval_Gesture_With_Index_Finger",
        state: "sitting",
      },
      { clip: "Sitting_Disbelief_Gesture_1", state: "sitting" },
      { clip: "Sitting_Disbelief_Gesture_2", state: "sitting" },
    ],
  },
  // ─── uncertainty ───
  {
    subCategory: "uncertainty",
    group: "communication_uncertainty",
    clips: [
      { clip: "Expressing_Uncertainty_With_Head_Gesture", state: "standing" },
      { clip: "Expressing_Uncertainty_With_Head_Movement", state: "standing" },
    ],
  },
  // ─── thoughtful ───
  {
    subCategory: "thoughtful",
    group: "communication_thoughtful",
    clips: [
      { clip: "Thinking_Gesture", state: "standing" },
      { clip: "Thoughtful_Head_Nod", state: "standing" },
    ],
  },
  // ─── sarcasm ───
  {
    subCategory: "sarcasm",
    group: "communication_sarcasm",
    clips: [{ clip: "Sarcastic_Head_Nod", state: "standing" }],
  },
  // ─── talking ───
  {
    subCategory: "talking",
    group: "communication_talking",
    clips: [
      { clip: "Talking_With_Both_Hands_Open_Gestures", state: "standing" },
      { clip: "Talking_With_One_Hand_Gestures", state: "standing" },
      {
        clip: "Talking_With_Simple_Arguing_Gestures_1",
        state: "standing",
        alsoIn: "emotion",
      },
      {
        clip: "Talking_With_Simple_Arguing_Gestures_2",
        state: "standing",
        alsoIn: "emotion",
      },
      {
        clip: "Talking_With_Simple_Arguing_Gestures_3",
        state: "standing",
        alsoIn: "emotion",
      },
    ],
  },
  // ─── dismissal ───
  {
    subCategory: "dismissal",
    group: "communication_dismissal",
    clips: [
      { clip: "Casually_Dismissing_Someone_With_Gesture", state: "standing" },
      { clip: "Dismissing_Someone_With_Gesture", state: "standing" },
    ],
  },
  // ─── pointing ───
  {
    subCategory: "pointing",
    group: "communication_pointing",
    clips: [
      { clip: "Casually_Standing_And_Pointing_At_Viewer", state: "standing" },
      { clip: "Standing_And_Pointing_At_Viewer", state: "standing" },
      { clip: "Sitting_And_Pointing_At_Something", state: "sitting" },
      { clip: "Sitting_And_Pointing_At_Viewer", state: "sitting" },
      { clip: "Pointing_Backward_With_Thumb", state: "standing" },
      {
        clip: "Angry_Listening_And_Pointing_At_Viewer",
        state: "standing",
        alsoIn: "emotion",
      },
      {
        clip: "Angry_Pointing_Finger_At_Viewer",
        state: "standing",
        alsoIn: "emotion",
      },
    ],
  },
  // ─── beckoning ───
  {
    subCategory: "beckoning",
    group: "communication_beckoning",
    clips: [{ clip: "Beckoning_Someone_To_Come_Here", state: "standing" }],
  },
  // ─── greeting ───
  {
    subCategory: "greeting",
    group: "communication_greeting",
    clips: [
      { clip: "Casual_Bow", state: "standing" },
      { clip: "Formal_Head_Bow", state: "standing" },
      { clip: "Formal_Handshake", state: "standing" },
      { clip: "Friendly_Handshake", state: "standing" },
      { clip: "Leaning_Waving_Hello_With_Hand_On_Hip", state: "standing" },
      { clip: "Salute", state: "standing" },
      { clip: "Two_Handed_Waving_Hello", state: "standing" },
      { clip: "Waving_Hello_1", state: "standing" },
    ],
  },
  // ─── taunting ───
  {
    subCategory: "taunting",
    group: "communication_taunting",
    clips: [
      { clip: "Taunting_Butt_Slap_Gesture", state: "standing" },
      { clip: "Taunting_Come_On_Gesture", state: "standing" },
      { clip: "Taunting_Pointing_At_Watch", state: "standing" },
      { clip: "Taunting_Self_Praise", state: "standing", alsoIn: "emotion" },
    ],
  },
  // ─── sitting gestures ───
  {
    subCategory: "sitting_gesture",
    group: "communication_sitting",
    clips: [
      { clip: "Sitting_And_Talking", state: "sitting" },
      { clip: "Sitting_Cross_Legged_And_Talking", state: "sitting" },
      { clip: "Sitting_Thumbs_Up_Gesture", state: "sitting" },
      { clip: "Sitting_Victory_Gesture", state: "sitting" },
      {
        clip: "Sitting_Excited_Fist_Pump_Gesture",
        state: "sitting",
        alsoIn: "emotion",
      },
    ],
  },
  // ─── lying gestures ───
  {
    subCategory: "lying_gesture",
    group: "communication_lying",
    clips: [
      { clip: "Lying_Down_Hand_Gesture", state: "lying", alsoIn: "lying" },
      { clip: "Lying_Down_Head_Nodding", state: "lying", alsoIn: "lying" },
      { clip: "Lying_Down_Shaking_Head", state: "lying", alsoIn: "lying" },
    ],
  },
  // ─── phone talking while walking ───
  {
    subCategory: "phone_talk",
    group: "communication_phone",
    clips: [
      { clip: "Walking_Around_While_Talking_On_Phone_1", state: "standing" },
      { clip: "Walking_Around_While_Talking_On_Phone_2", state: "standing" },
      { clip: "Walking_Around_While_Talking_On_Phone_3", state: "standing" },
      { clip: "Walking_Around_While_Talking_On_Phone_4", state: "standing" },
    ],
  },
  // ─── emotion gestures ───
  {
    subCategory: "emotion_gesture",
    group: "communication_emotion",
    clips: [
      { clip: "Annoyed_Head_Nodding", state: "standing", alsoIn: "emotion" },
      {
        clip: "Arguing_Aggressively_While_Talking_On_Phone",
        state: "standing",
        alsoIn: "emotion",
      },
      { clip: "Bashful_Gesture", state: "standing", alsoIn: "emotion" },
      { clip: "Blowing_A_Kiss", state: "standing", alsoIn: "emotion" },
      { clip: "Cocky_Confident_Gesture", state: "standing", alsoIn: "emotion" },
      { clip: "Crazy_Gesture", state: "standing", alsoIn: "emotion" },
      {
        clip: "Excited_Dancing_And_Pointing_With_Both_Index_Fingers",
        state: "standing",
        alsoIn: "emotion",
      },
      {
        clip: "Expressing_Gratitude_Gesture",
        state: "standing",
        alsoIn: "emotion",
      },
      {
        clip: "Extremely_Excited_Yes_Gesture",
        state: "standing",
        alsoIn: "emotion",
      },
      { clip: "Loser_Gesture", state: "standing", alsoIn: "emotion" },
      { clip: "Rejection_Gesture", state: "standing", alsoIn: "emotion" },
      {
        clip: "Standing_Frustrated_Arguing",
        state: "standing",
        alsoIn: "emotion",
      },
      { clip: "Standing_Mild_Arguing", state: "standing", alsoIn: "emotion" },
      {
        clip: "Threatening_Gesture_Furious",
        state: "standing",
        alsoIn: "emotion",
      },
      {
        clip: "Threatening_Gesture_Smooth",
        state: "standing",
        alsoIn: "emotion",
      },
      { clip: "Whatever_Gesture", state: "standing", alsoIn: "emotion" },
      { clip: "Whispering_A_Secret", state: "standing", alsoIn: "emotion" },
      { clip: "Wiping_Sweat_Gesture", state: "standing", alsoIn: "emotion" },
      { clip: "Yawning_Gesture", state: "standing", alsoIn: "emotion" },
    ],
  },
  // ─── other gestures ───
  {
    subCategory: "other_gesture",
    group: "communication_other",
    clips: [
      { clip: "Elbow_Stretching", state: "standing", alsoIn: "exercise" },
      { clip: "Looking_Away_Gesture", state: "standing" },
      {
        clip: "Standing_Weight_Shifting_With_Gesture",
        state: "standing",
        alsoIn: "standing",
      },
    ],
  },
];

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

function idleForState(state) {
  switch (state) {
    case "sitting":
      return IDLE_SITTING;
    case "lying":
      return IDLE_LYING;
    case "standing":
    default:
      return IDLE_STANDING;
  }
}

function commSteps(clip, state) {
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
      animation: idleForState(state),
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
const skipped = [];

for (const g of COMMUNICATION_GROUPS) {
  for (const c of g.clips) {
    if (SKIP_DUPLICATES && c.alsoIn) {
      skipped.push(`${c.clip} (also in ${c.alsoIn})`);
      continue;
    }

    const state = c.state ?? STATE_DEFAULT;
    const idleClip = idleForState(state);

    const common = {
      state,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      clip: c.clip,
    };

    const atId = buildId({ variant: "at", ...common });
    behaviours.push({
      id: atId,
      name: buildName({ variant: "at", ...common }),
      state,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: 0,
      source: "at_position",
      steps: commSteps(c.clip, state),
    });

    const appearId = buildId({ variant: "appear", ...common });
    behaviours.push({
      id: appearId,
      name: buildName({ variant: "appear", ...common }),
      state,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: 0,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...commSteps(c.clip, state),
      ],
    });

    manifest.push({
      state,
      subCategory: g.subCategory,
      group: g.group,
      clip: c.clip,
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

const totalClips = manifest.length;
const totalBehaviours = behaviours.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const stateCounts = {};
for (const b of behaviours)
  stateCounts[b.state] = (stateCounts[b.state] ?? 0) + 1;

const subCounts = {};
for (const b of behaviours)
  subCounts[b.subCategory] = (subCounts[b.subCategory] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# CLIPS       : ${totalClips} clips × (at_position + appear_random)`,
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
  `# SETTLE CLIPS: standing → ${IDLE_STANDING} | sitting → ${IDLE_SITTING} | lying → ${IDLE_LYING}`,
);
lines.push(`# SKIP_DUPLICATES: ${SKIP_DUPLICATES}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

// Grouped detail
let lastGroup = null;
for (const m of manifest) {
  if (m.group !== lastGroup) {
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push(`GROUP: ${m.group}`);
    lines.push(
      `  state=${m.state} | category=${CATEGORY} | subCategory=${m.subCategory}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation : ${m.clip}`);
  lines.push(`    state     : ${m.state}`);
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

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${totalClips}`);
lines.push("");
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(10)} ${stateCounts[s]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By subCategory:");
for (const s of Object.keys(subCounts))
  lines.push(`    ${s.padEnd(20)} ${subCounts[s]}`);
if (skipped.length > 0) {
  lines.push("");
  lines.push(`  Skipped (duplicates): ${skipped.length}`);
  for (const s of skipped) lines.push(`    ${s}`);
}

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
if (skipped.length > 0) console.log(`   Skipped ${skipped.length} duplicates`);
