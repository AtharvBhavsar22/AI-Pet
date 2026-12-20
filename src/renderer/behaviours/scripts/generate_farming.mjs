import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Farming_behaviour";
const TESTER_NAME = "Farming_tester";

const IDLE_CLIP = "Standing_Idle_Breathing";
const CATEGORY = "farming";

const FACE = "front";
const MOTION = "still";

const FARMING_GROUPS = [
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "dig",
    group: "farming_digging",
    clips: ["Digging"],
  },
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "plant",
    group: "farming_planting",
    clips: [
      "Digging_And_Planting_Seeds",
      "Planting_A_Plant",
      "Planting_A_Tree",
    ],
  },
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "harvest",
    group: "farming_harvesting",
    clips: ["Harvesting_Crops"],
  },
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "harvest",
    group: "farming_picking_fruit",
    clips: [
      "Picking_Fruit_From_Ground",
      "Picking_Fruit_From_Small_Bush",
      "Picking_Fruit_From_Tree",
    ],
  },
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "plant_handling",
    group: "farming_pulling_plant",
    clips: [
      "Kneeling_Pulling_And_Throwing_Plant",
      "Standing_Pulling_And_Throwing_Plant",
    ],
  },
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "animal",
    group: "farming_milking",
    clips: ["Milking_Cow"],
  },
  {
    state: "standing",
    category: CATEGORY,
    subCategory: "water",
    group: "farming_watering",
    clips: ["Watering_Plants"],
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

function farmingSteps(clip, idleClip = IDLE_CLIP) {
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
// Build — full pack (at + appear)
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

for (const g of FARMING_GROUPS) {
  const idleClip = g.idleClip ?? IDLE_CLIP;

  for (const clip of g.clips) {
    const common = {
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      clip,
    };

    const atId = buildId({ variant: "at", ...common });
    behaviours.push({
      id: atId,
      name: buildName({ variant: "at", ...common }),
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: 0,
      source: "at_position",
      steps: farmingSteps(clip, idleClip),
    });

    const appearId = buildId({ variant: "appear", ...common });
    behaviours.push({
      id: appearId,
      name: buildName({ variant: "appear", ...common }),
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: 0,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...farmingSteps(clip, idleClip),
      ],
    });

    manifest.push({
      clip,
      state: g.state,
      subCategory: g.subCategory,
      group: g.group,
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
// Build — tester pack (at only, one per clip)
// ─────────────────────────────────────────────────────────────

const testerBehaviours = [];

for (const g of FARMING_GROUPS) {
  const idleClip = g.idleClip ?? IDLE_CLIP;

  for (const clip of g.clips) {
    const common = {
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      clip,
    };

    testerBehaviours.push({
      id: buildId({ variant: "at", ...common }),
      name: buildName({ variant: "at", ...common }),
      state: g.state,
      category: g.category,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: 0,
      source: "at_position",
      steps: farmingSteps(clip, idleClip),
    });
  }
}

const testerLibrary = {
  defaultBehaviour: testerBehaviours[0].id,
  behaviours: testerBehaviours,
};

// ─────────────────────────────────────────────────────────────
// Write JSON
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(library, null, 2));

const testerPath = path.join(outDir, `${TESTER_NAME}.json`);
fs.writeFileSync(testerPath, JSON.stringify(testerLibrary, null, 2));

// ─────────────────────────────────────────────────────────────
// Write detailed TXT
// ─────────────────────────────────────────────────────────────

const totalClips = FARMING_GROUPS.reduce((n, g) => n + g.clips.length, 0);
const totalBehaviours = behaviours.length;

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
lines.push(
  `# GENERATED   : ${totalBehaviours} behaviours (${testerBehaviours.length} tester)`,
);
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
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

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
lines.push(`  Total behaviours    : ${totalBehaviours}`);
lines.push(`  Tester behaviours   : ${testerBehaviours.length}`);
lines.push(`  Total clips         : ${totalClips}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(26)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push(`  Category: ${CATEGORY}`);
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} pack behaviours → ${jsonPath}`);
console.log(
  `✅ Generated ${testerBehaviours.length} tester behaviours → ${testerPath}`,
);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
