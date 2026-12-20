import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Magic_behaviour";
const CATEGORY = "magic";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

const FACE = "front";
const MOTION = "still";
const ROTATION = 0;

const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

// ─────────────────────────────────────────────────────────────
// Clip catalogue — grouped by subCategory / group
// ─────────────────────────────────────────────────────────────

const GROUPS = [
  // ─── generic casting ───
  {
    subCategory: "casting",
    group: "magic_casting",
    clips: [
      "Casting_Spell",
      "Magic_Spell_Casting",
      "Spell_Casting_1",
      "Spell_Casting_2",
      "Fireball_Casting",
    ],
  },
  // ─── one-handed ───
  {
    subCategory: "one_hand",
    group: "magic_one_hand",
    clips: [
      "Standing_One_Hand_Spell_Casting",
      "Standing_One_Hand_Magic_Attack_1",
      "Standing_One_Hand_Magic_Attack_2",
      "Standing_One_Hand_Magic_Attack_3",
    ],
  },
  // ─── two-handed ───
  {
    subCategory: "two_hand",
    group: "magic_two_hand",
    clips: [
      "Standing_Two_Hand_Spell_Casting",
      "Two_Hand_Spell_Casting",
      "Standing_Two_Hand_Magic_Attack_1",
      "Standing_Two_Hand_Magic_Attack_2",
      "Standing_Two_Hand_Magic_Attack_3",
      "Standing_Two_Hand_Magic_Attack_4",
      "Standing_Two_Hand_Magic_Attack_5",
    ],
  },
  // ─── area ───
  {
    subCategory: "area",
    group: "magic_area",
    clips: [
      "Standing_Two_Hand_Area_Magic_Attack_1",
      "Standing_Two_Hand_Area_Magic_Attack_2",
    ],
  },
  // ─── wide arm ───
  {
    subCategory: "wide_arm",
    group: "magic_wide_arm",
    clips: ["Wide_Arm_Spell_Casting"],
  },
  // ─── healing ───
  {
    subCategory: "healing",
    group: "magic_healing",
    clips: ["Magic_Healing"],
  },
  // ─── music (non-magic, kept separate) ───
  {
    subCategory: "music",
    group: "magic_music",
    clips: ["Listening_To_Music"],
  },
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

function magicSteps(clip) {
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
const manifest = [];
const seen = new Set();
const duplicates = [];

for (const g of GROUPS) {
  for (const clip of g.clips) {
    if (seen.has(clip)) {
      duplicates.push(clip);
      continue;
    }
    seen.add(clip);

    const common = {
      state: STATE,
      category: CATEGORY,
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
      state: STATE,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: ROTATION,
      source: "at_position",
      steps: magicSteps(clip),
    });

    const appearId = buildId({ variant: "appear", ...common });
    behaviours.push({
      id: appearId,
      name: buildName({ variant: "appear", ...common }),
      state: STATE,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: ROTATION,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...magicSteps(clip),
      ],
    });

    manifest.push({
      state: STATE,
      subCategory: g.subCategory,
      group: g.group,
      clip,
      face: FACE,
      motion: MOTION,
      rotation: ROTATION,
      settle: IDLE_CLIP,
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

const clipCountBySub = {};
for (const m of manifest)
  clipCountBySub[m.subCategory] = (clipCountBySub[m.subCategory] ?? 0) + 1;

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
lines.push(`# MOTION      : still (in place)`);
lines.push(`# ROTATION    : ${ROTATION}°`);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(`# SETTLE CLIPS: standing → ${IDLE_CLIP}`);
lines.push(`# DUPLICATES  : ${duplicates.length} skipped`);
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
lines.push("  By subCategory (clips | behaviours):");
for (const s of Object.keys(subCounts)) {
  lines.push(
    `    ${s.padEnd(20)} ${String(clipCountBySub[s]).padStart(3)} clips | ${String(subCounts[s]).padStart(4)} behaviours`,
  );
}
lines.push("");
lines.push("  By group (behaviours):");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(20)} ${groupCounts[g]}`);
if (duplicates.length > 0) {
  lines.push("");
  lines.push(`  Skipped duplicates: ${duplicates.length}`);
  for (const d of duplicates) lines.push(`    ${d}`);
}

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
if (duplicates.length > 0)
  console.log(`   Skipped ${duplicates.length} duplicates`);
