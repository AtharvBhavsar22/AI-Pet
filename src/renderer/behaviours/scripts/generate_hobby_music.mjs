import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Hobby_music_behaviour";
const IDLE_STANDING = "Standing_Idle_Breathing";
const IDLE_SITTING = "Sitting_Idle_1";

const FACE = "front";
const MOTION = "still";

const MUSIC_GROUPS = [
  {
    state: "standing",
    category: "hobby_music",
    subCategory: "instrument",
    group: "hobby_music_drums",
    clips: ["Playing_Drums"],
  },
  {
    state: "standing",
    category: "hobby_music",
    subCategory: "instrument",
    group: "hobby_music_electric_guitar",
    clips: ["Playing_Electric_Guitar_Rock"],
  },
  {
    state: "standing",
    category: "hobby_music",
    subCategory: "instrument",
    group: "hobby_music_guitar",
    clips: ["Playing_Guitar_Casually_And_Vibing"],
  },
  {
    state: "sitting",
    category: "hobby_music",
    subCategory: "instrument",
    group: "hobby_music_piano",
    clips: ["Playing_Piano_1", "Playing_Piano_2"],
  },
  {
    state: "standing",
    category: "hobby_music",
    subCategory: "instrument",
    group: "hobby_music_violin",
    clips: ["Playing_Violin"],
  },
  {
    state: "standing",
    category: "hobby_music",
    subCategory: "vocal",
    group: "hobby_music_rapping",
    clips: ["Rapping"],
  },
  {
    state: "standing",
    category: "hobby_music",
    subCategory: "vocal",
    group: "hobby_music_singing",
    clips: ["Singing"],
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

function musicSteps(clip, state) {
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

for (const g of MUSIC_GROUPS) {
  const idleClip = g.state === "sitting" ? IDLE_SITTING : IDLE_STANDING;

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
      steps: musicSteps(clip, g.state),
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
        ...musicSteps(clip, g.state),
      ],
    });

    manifest.push({
      group: g.group,
      subCategory: g.subCategory,
      clip,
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

const totalClips = MUSIC_GROUPS.reduce((n, g) => n + g.clips.length, 0);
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
  `# SETTLE CLIPS: standing → ${IDLE_STANDING} | sitting → ${IDLE_SITTING}`,
);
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
      `  state=${behaviours.find((b) => b.group === m.group)?.state} | category=${behaviours.find((b) => b.group === m.group)?.category} | subCategory=${m.subCategory}`,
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
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${totalClips}`);
lines.push("");
lines.push("  By group:");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(30)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(14)} ${stateCounts[s]}`);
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
