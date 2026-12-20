import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Dance_behaviour";
const CATEGORY = "dance";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

// Motion classification — dance clips stay in place
const MOTION = "still";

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
// Dance routines (chained clips)
// ─────────────────────────────────────────────────────────────

const DANCE_ROUTINES = [
  {
    id: "breakdance_footwork",
    name: "Breakdance Footwork",
    subCategory: "breakdance",
    group: "dance_breakdance_footwork",
    mode: "chain",
    rotation: 0,
    clips: [
      "Breakdance_Footwork_1",
      "Breakdance_Footwork_2",
      "Breakdance_Footwork_3",
      "Breakdance_Footwork_To_Freeze",
      "Breakdance_Footwork_To_Idle",
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// Dance singles
// ─────────────────────────────────────────────────────────────

const DANCE_SINGLES = [
  // Breakdance
  {
    clip: "Breakdance_Ready",
    subCategory: "breakdance",
    group: "dance_breakdance_ready",
    rotation: 0,
  },
  {
    clip: "Breakdance_Ready_1",
    subCategory: "breakdance",
    group: "dance_breakdance_ready",
    rotation: 0,
  },
  {
    clip: "Breakdance_Ready_2",
    subCategory: "breakdance",
    group: "dance_breakdance_ready",
    rotation: 0,
  },
  {
    clip: "Breakdance_Ending_1",
    subCategory: "breakdance",
    group: "dance_breakdance_ending",
    rotation: 0,
  },
  {
    clip: "Breakdance_Ending_2",
    subCategory: "breakdance",
    group: "dance_breakdance_ending",
    rotation: 0,
  },
  {
    clip: "Breakdance_Ending_3",
    subCategory: "breakdance",
    group: "dance_breakdance_ending",
    rotation: 0,
  },
  {
    clip: "Breakdance_Flair_1",
    subCategory: "breakdance",
    group: "dance_breakdance_flair",
    rotation: 0,
  },
  {
    clip: "Breakdance_Flair_2",
    subCategory: "breakdance",
    group: "dance_breakdance_flair",
    rotation: 0,
  },
  {
    clip: "Breakdance_Flair_3",
    subCategory: "breakdance",
    group: "dance_breakdance_flair",
    rotation: 0,
  },
  {
    clip: "Breakdance_Freeze_1",
    subCategory: "breakdance",
    group: "dance_breakdance_freeze",
    rotation: 0,
  },
  {
    clip: "Breakdance_Freeze_2",
    subCategory: "breakdance",
    group: "dance_breakdance_freeze",
    rotation: 0,
  },
  {
    clip: "Breakdance_Freeze_3",
    subCategory: "breakdance",
    group: "dance_breakdance_freeze",
    rotation: 0,
  },
  {
    clip: "Breakdance_Freeze_4",
    subCategory: "breakdance",
    group: "dance_breakdance_freeze",
    rotation: 0,
  },
  {
    clip: "Breakdance_Uprock_01_Start",
    subCategory: "breakdance",
    group: "dance_breakdance_uprock",
    rotation: 0,
  },
  {
    clip: "Breakdance_Uprock_02_Middle",
    subCategory: "breakdance",
    group: "dance_breakdance_uprock",
    rotation: 0,
  },
  {
    clip: "Breakdance_Uprock_03_End",
    subCategory: "breakdance",
    group: "dance_breakdance_uprock",
    rotation: 0,
  },
  {
    clip: "Breakdance_1990",
    subCategory: "breakdance",
    group: "dance_breakdance_1990",
    rotation: 0,
  },
  {
    clip: "Breakdance_1990_2",
    subCategory: "breakdance",
    group: "dance_breakdance_1990",
    rotation: 0,
  },
  {
    clip: "Breakdance_1990_3",
    subCategory: "breakdance",
    group: "dance_breakdance_1990",
    rotation: 0,
  },

  // Uprock / Brooklyn
  {
    clip: "Brooklyn_Uprock_Dance_1",
    subCategory: "uprock",
    group: "dance_brooklyn_uprock",
    rotation: 0,
  },
  {
    clip: "Brooklyn_Uprock_Dance_2",
    subCategory: "uprock",
    group: "dance_brooklyn_uprock",
    rotation: 0,
  },
  {
    clip: "Brooklyn_Uprock_Dance_3",
    subCategory: "uprock",
    group: "dance_brooklyn_uprock",
    rotation: 0,
  },
  {
    clip: "Brooklyn_Uprock_Dance_4",
    subCategory: "uprock",
    group: "dance_brooklyn_uprock",
    rotation: 0,
  },
  {
    clip: "Brooklyn_Uprock_Dance_5",
    subCategory: "uprock",
    group: "dance_brooklyn_uprock",
    rotation: 0,
  },
  {
    clip: "Bboy_Hip_Hop_Move_1",
    subCategory: "uprock",
    group: "dance_bboy_hiphop",
    rotation: 0,
  },
  {
    clip: "Bboy_Hip_Hop_Move_2",
    subCategory: "uprock",
    group: "dance_bboy_hiphop",
    rotation: 0,
  },
  {
    clip: "Bboy_Uprock_01_Start",
    subCategory: "uprock",
    group: "dance_bboy_uprock",
    rotation: 0,
  },
  {
    clip: "Bboy_Uprock_02_Main",
    subCategory: "uprock",
    group: "dance_bboy_uprock",
    rotation: 0,
  },

  // Hip Hop
  {
    clip: "Booty_Hip_Hop_Dance",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_1",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_2",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_3",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_4",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_5",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_6",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_7",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_8",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_9",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_10",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_11",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_12",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_13",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_14",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_15",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_16",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_17",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Hip_Hop_Dance_18",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Locking_Hip_Hop_Dance",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Robot_Hip_Hop_Dance",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Slide_Hip_Hop_Dance",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Snake_Hip_Hop_Dance",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Step_Hip_Hop_Dance",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Tut_Hip_Hop_Dance_1",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Tut_Hip_Hop_Dance_2",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Wave_Hip_Hop_Dance_1",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Wave_Hip_Hop_Dance_2",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },
  {
    clip: "Wave_Hip_Hop_Dance_3",
    subCategory: "hip_hop",
    group: "dance_hip_hop",
    rotation: 0,
  },

  // Latin
  {
    clip: "Rumba_Dance",
    subCategory: "latin",
    group: "dance_rumba",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_1",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_2",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_3",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_4",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_5",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_6",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_7",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_8",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_9",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Salsa_Dance_10",
    subCategory: "latin",
    group: "dance_salsa",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_1",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_2",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_3",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_4",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_5",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_6",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_7",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },
  {
    clip: "Samba_Dance_8",
    subCategory: "latin",
    group: "dance_samba",
    rotation: 0,
  },

  // Classic / Novelty
  {
    clip: "Chicken_Dance",
    subCategory: "classic",
    group: "dance_classic",
    rotation: 0,
  },
  {
    clip: "Gangnam_Dance",
    subCategory: "novelty",
    group: "dance_novelty",
    rotation: 0,
  },
  {
    clip: "Macarena_Dance",
    subCategory: "classic",
    group: "dance_classic",
    rotation: 0,
  },
  {
    clip: "Moonwalk_Dance",
    subCategory: "classic",
    group: "dance_classic",
    rotation: 0,
  },
  {
    clip: "Shopping_Cart_Dance",
    subCategory: "novelty",
    group: "dance_novelty",
    rotation: 0,
  },
  {
    clip: "Silly_Dance_1",
    subCategory: "novelty",
    group: "dance_novelty",
    rotation: 0,
  },
  {
    clip: "Silly_Dance_2",
    subCategory: "novelty",
    group: "dance_novelty",
    rotation: 0,
  },
  {
    clip: "Twist_Dance",
    subCategory: "classic",
    group: "dance_classic",
    rotation: 0,
  },
  {
    clip: "YMCA_Dance",
    subCategory: "novelty",
    group: "dance_novelty",
    rotation: 0,
  },
  {
    clip: "Hokey_Pokey_Dance",
    subCategory: "novelty",
    group: "dance_novelty",
    rotation: 0,
  },
  {
    clip: "Can_Can_Dance",
    subCategory: "classic",
    group: "dance_classic",
    rotation: 0,
  },

  // House
  {
    clip: "House_Dance_1",
    subCategory: "house",
    group: "dance_house",
    rotation: 0,
  },
  {
    clip: "House_Dance_2",
    subCategory: "house",
    group: "dance_house",
    rotation: 0,
  },
  {
    clip: "House_Dance_3",
    subCategory: "house",
    group: "dance_house",
    rotation: 0,
  },

  // Jazz
  {
    clip: "Jazz_Dance_1",
    subCategory: "jazz",
    group: "dance_jazz",
    rotation: 0,
  },
  {
    clip: "Jazz_Dance_2",
    subCategory: "jazz",
    group: "dance_jazz",
    rotation: 0,
  },
  {
    clip: "Jazz_Dance_3",
    subCategory: "jazz",
    group: "dance_jazz",
    rotation: 0,
  },
  {
    clip: "Jazz_Dance_4",
    subCategory: "jazz",
    group: "dance_jazz",
    rotation: 0,
  },
  {
    clip: "Jazz_Dance_5",
    subCategory: "jazz",
    group: "dance_jazz",
    rotation: 0,
  },

  // Belly
  {
    clip: "Belly_Dance_1",
    subCategory: "belly",
    group: "dance_belly",
    rotation: 0,
  },
  {
    clip: "Belly_Dance_2",
    subCategory: "belly",
    group: "dance_belly",
    rotation: 0,
  },

  // Swing
  {
    clip: "Swing_Dance_1",
    subCategory: "swing",
    group: "dance_swing",
    rotation: 0,
  },
  {
    clip: "Swing_Dance_2",
    subCategory: "swing",
    group: "dance_swing",
    rotation: 0,
  },
  {
    clip: "Swing_Dance_3",
    subCategory: "swing",
    group: "dance_swing",
    rotation: 0,
  },
  {
    clip: "Swing_Dance_4",
    subCategory: "swing",
    group: "dance_swing",
    rotation: 0,
  },
  {
    clip: "Swing_Dance_5",
    subCategory: "swing",
    group: "dance_swing",
    rotation: 0,
  },

  // Creepy / Horror
  {
    clip: "Creepy_Dance_Intro",
    subCategory: "horror",
    group: "dance_horror",
    rotation: 0,
  },
  {
    clip: "Eerie_Horror_Dance",
    subCategory: "horror",
    group: "dance_horror",
    rotation: 0,
  },
  {
    clip: "Intense_Horror_Dance",
    subCategory: "horror",
    group: "dance_horror",
    rotation: 0,
  },
  {
    clip: "Dark_Dance_Finale",
    subCategory: "horror",
    group: "dance_horror",
    rotation: 0,
  },

  // Acrobatic / Excited
  {
    clip: "Butterfly_Twirl",
    subCategory: "acrobatic",
    group: "dance_acrobatic",
    rotation: 0,
  },
  {
    clip: "Excited_Dancing_And_Pointing_With_Both_Index_Fingers",
    subCategory: "acrobatic",
    group: "dance_excited",
    rotation: 0,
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
 * 10-slot id:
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

function chainSteps(clips, rotation) {
  const steps = [];
  if (rotation !== 0) steps.push({ type: "rotate", y: rotation });
  for (const clip of clips) {
    steps.push({
      type: "animate",
      animation: clip,
      fill: "once",
      inPlace: true,
      movement: "stationary",
    });
  }
  steps.push({
    type: "animate",
    animation: IDLE_CLIP,
    fill: "loop",
    inPlace: true,
    movement: "stationary",
    fade: 0.15,
  });
  return steps;
}

function singleSteps(clip, rotation) {
  const steps = [];
  if (rotation !== 0) steps.push({ type: "rotate", y: rotation });
  steps.push(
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
  );
  return steps;
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

// Routines
for (const r of DANCE_ROUTINES) {
  const rotation = r.rotation ?? 0;
  const face = faceFromRotation(rotation);

  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: r.subCategory,
    group: r.group,
    face,
    motion: MOTION,
    clip: r.id,
  };

  const steps = chainSteps(r.clips, rotation);

  const atId = buildId({ variant: "at", ...common });
  behaviours.push({
    id: atId,
    name: buildName({ variant: "at", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: r.subCategory,
    group: r.group,
    face,
    motion: MOTION,
    rotation,
    source: "at_position",
    mode: r.mode,
    clips: r.clips,
    steps,
  });

  const appearId = buildId({ variant: "appear", ...common });
  behaviours.push({
    id: appearId,
    name: buildName({ variant: "appear", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: r.subCategory,
    group: r.group,
    face,
    motion: MOTION,
    rotation,
    source: "appear_random",
    mode: r.mode,
    clips: r.clips,
    steps: [{ type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 }, ...steps],
  });

  manifest.push({
    kind: "routine",
    group: r.group,
    subCategory: r.subCategory,
    clip: r.id,
    animation: r.clips.join(" → "),
    face,
    motion: MOTION,
    rotation,
    mode: r.mode,
    clips: r.clips,
    variants: [
      { id: atId, variant: "at", source: "at_position" },
      { id: appearId, variant: "appear", source: "appear_random" },
    ],
  });
}

// Singles
for (const s of DANCE_SINGLES) {
  const rotation = s.rotation ?? 0;
  const face = faceFromRotation(rotation);

  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: s.subCategory,
    group: s.group,
    face,
    motion: MOTION,
    clip: s.clip,
  };

  const atId = buildId({ variant: "at", ...common });
  behaviours.push({
    id: atId,
    name: buildName({ variant: "at", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: s.subCategory,
    group: s.group,
    face,
    motion: MOTION,
    rotation,
    source: "at_position",
    steps: singleSteps(s.clip, rotation),
  });

  const appearId = buildId({ variant: "appear", ...common });
  behaviours.push({
    id: appearId,
    name: buildName({ variant: "appear", ...common }),
    state: STATE,
    category: CATEGORY,
    subCategory: s.subCategory,
    group: s.group,
    face,
    motion: MOTION,
    rotation,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...singleSteps(s.clip, rotation),
    ],
  });

  manifest.push({
    kind: "single",
    group: s.group,
    subCategory: s.subCategory,
    clip: s.clip,
    animation: s.clip,
    face,
    motion: MOTION,
    rotation,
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

const subCategoryCounts = {};
for (const b of behaviours)
  subCategoryCounts[b.subCategory] =
    (subCategoryCounts[b.subCategory] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# CLIPS       : ${totalClips} (${DANCE_ROUTINES.length} routines + ${DANCE_SINGLES.length} singles) × 2 variants`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(
  `# FACE VALUES : front | front_right | right | back_right | back | back_left | left | front_left`,
);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("CHAINED ROUTINES");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");

for (const m of manifest.filter((x) => x.kind === "routine")) {
  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation : ${m.animation}`);
  lines.push(`    mode      : ${m.mode} | clips=${m.clips.length}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    rotation  : ${m.rotation}°`);
  lines.push(`    group     : ${m.group} | subCategory: ${m.subCategory}`);
  lines.push(`    variants  :`);
  for (const v of m.variants) {
    lines.push(`      - ${v.id}`);
    lines.push(`        variant=${v.variant} | source=${v.source}`);
  }
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SINGLE-CLIP DANCES");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");

let lastGroup = null;
for (const m of manifest.filter((x) => x.kind === "single")) {
  if (m.group !== lastGroup) {
    lines.push(`── GROUP: ${m.group} | subCategory: ${m.subCategory}`);
    lines.push("");
    lastGroup = m.group;
  }
  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation : ${m.animation}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    rotation  : ${m.rotation}°`);
  lines.push(`    variants  :`);
  for (const v of m.variants) {
    lines.push(`      - ${v.id}`);
    lines.push(`        variant=${v.variant} | source=${v.source}`);
  }
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${totalClips}`);
lines.push(`  Routines         : ${DANCE_ROUTINES.length}`);
lines.push(`  Singles          : ${DANCE_SINGLES.length}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(32)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By subCategory:");
for (const sc of Object.keys(subCategoryCounts))
  lines.push(`    ${sc.padEnd(14)} ${subCategoryCounts[sc]}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Clips: ${totalClips} | Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
