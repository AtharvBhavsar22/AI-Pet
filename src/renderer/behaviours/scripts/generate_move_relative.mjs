import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Move_relative_behaviour";
const IDLE_CLIP = "Standing_Idle_Breathing";
const STOP_IDLE_SECONDS = 0.3;
const STOP_IDLE_FADE = 0.15;

// Motion classification — every relative move translates the character
const MOTION = "moving";

const WALK_GROUPS = [
  {
    state: "standing",
    category: "walking",
    subCategory: "normal",
    clip: "Walking_Normal",
    speed: 4,
  },
  {
    state: "standing",
    category: "walking",
    subCategory: "standard",
    clip: "Walking_Standard",
    speed: 4,
  },
  {
    state: "standing",
    category: "walking",
    subCategory: "chill",
    clip: "Walking_Chill",
    speed: 3,
  },
  {
    state: "standing",
    category: "walking",
    subCategory: "gentleman",
    clip: "Walking_Gentleman",
    speed: 3,
  },
  {
    state: "standing",
    category: "walking",
    subCategory: "sneaking",
    clip: "Walking_Sneaking",
    speed: 2.5,
  },
];

const RUN_GROUPS = [
  {
    state: "standing",
    category: "running",
    subCategory: "jogging",
    clip: "Jogging",
    speed: 6,
  },
  {
    state: "standing",
    category: "running",
    subCategory: "1",
    clip: "Running_1",
    speed: 9,
  },
  {
    state: "standing",
    category: "running",
    subCategory: "fast",
    clip: "Running_Fast",
    speed: 12,
  },
  {
    state: "standing",
    category: "running",
    subCategory: "standard",
    clip: "Running_Standard",
    speed: 9,
  },
];

const CLIP_GROUPS = [...WALK_GROUPS, ...RUN_GROUPS];

const DISTANCES = [2, 6];

const DIRECTIONS = [
  { name: "left", dx: -1, dz: 0, face: "left", rotation: -90 },
  { name: "right", dx: 1, dz: 0, face: "right", rotation: 90 },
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
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<direction>_<distance>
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
  direction,
  distance,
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
    `${direction}_${distance}`,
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
  direction,
  distance,
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "from current position" : "appear at random x";
  return `${prefix} ${prettyName(clip)} — move ${direction} ${distance} (${variantLabel})`;
}

function moveSteps(clip, speed, dx, dz, movement) {
  return [
    {
      type: "parallel",
      steps: [
        { type: "animate", animation: clip, fill: "loop", inPlace: true },
        { type: "move", relative: { dx, dz }, movement, speed },
      ],
    },
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: STOP_IDLE_SECONDS,
      inPlace: true,
      movement: "stationary",
      fade: STOP_IDLE_FADE,
    },
    { type: "rotate", y: 0 },
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0,
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];

for (const g of CLIP_GROUPS) {
  const movement = g.category === "running" ? "running" : "walking";

  for (const dir of DIRECTIONS) {
    for (const distance of DISTANCES) {
      const dx = dir.dx * distance;
      const dz = dir.dz * distance;
      const group = `move_${dir.name}`;

      const common = {
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group,
        face: dir.face,
        motion: MOTION,
        clip: g.clip,
        direction: dir.name,
        distance,
      };

      behaviours.push({
        id: buildId({ variant: "at", ...common }),
        name: buildName({ variant: "at", ...common }),
        state: g.state,
        category: g.category,
        subCategory: g.subCategory,
        group,
        face: dir.face,
        motion: MOTION,
        rotation: dir.rotation,
        source: "relative",
        direction: dir.name,
        distance,
        steps: moveSteps(g.clip, g.speed, dx, dz, movement),
      });
    }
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

const totalClips = CLIP_GROUPS.length;
const totalBehaviours = behaviours.length;

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const catCounts = {};
for (const b of behaviours)
  catCounts[b.category] = (catCounts[b.category] ?? 0) + 1;

const subCounts = {};
for (const b of behaviours)
  subCounts[b.subCategory] = (subCounts[b.subCategory] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} relative-move behaviours`);
lines.push(
  `# CLIPS       : ${totalClips} clips × 2 directions × ${DISTANCES.length} distances`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<direction>_<distance>`,
);
lines.push(`# FACE VALUES : left (-90°) | right (90°)`);
lines.push(`# MOTION      : moving (translates across screen)`);
lines.push(`# VARIANT     : at (single variant per behaviour)`);
lines.push(`# SOURCE      : relative`);
lines.push(`# GROUP       : move_left / move_right`);
lines.push(`# SUBCATEGORY : clip style (normal, fast, chill, …)`);
lines.push(`# DISTANCES   : ${DISTANCES.join(", ")}`);
lines.push(`# IDLE SETTLE : ${IDLE_CLIP}`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

let lastGroup = null;
for (const b of behaviours) {
  if (b.group !== lastGroup) {
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push(`GROUP: ${b.group}`);
    lines.push(
      `  direction=${b.direction} | face=${b.face} | motion=${b.motion}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = b.group;
  }

  lines.push(`  CLIP: ${b.id}`);
  lines.push(`    clip      : ${slug(b.id.split("__").slice(-2)[0])}`);
  lines.push(`    direction : ${b.direction}`);
  lines.push(`    distance  : ${b.distance}`);
  lines.push(`    face      : ${b.face}`);
  lines.push(`    motion    : ${b.motion}`);
  lines.push(`    rotation  : ${b.rotation}°`);
  lines.push(`    category  : ${b.category} | subCategory: ${b.subCategory}`);
  lines.push(`    steps     : ${b.steps.length}`);
  lines.push("");

  const stepSummary = b.steps.map((s) => {
    if (s.type === "teleport") return `teleport(${s.to.x})`;
    if (s.type === "rotate") return `rotate(y=${s.y}°)`;
    if (s.type === "parallel") {
      return `parallel(${s.steps
        .map((cs) => {
          if (cs.type === "animate")
            return `animate(${cs.animation}, ${cs.fill ?? "once"})`;
          if (cs.type === "move")
            return `move relative(dx=${cs.relative.dx}, dz=${cs.relative.dz}, speed=${cs.speed})`;
          return cs.type;
        })
        .join(" + ")})`;
    }
    if (s.type === "animate") {
      const fill = s.fill ?? "once";
      const dur = s.duration !== undefined ? ` dur=${s.duration}s` : "";
      return `animate(${s.animation}, ${fill}${dur})`;
    }
    return s.type;
  });
  lines.push(`    step-seq  : ${stepSummary.join(" → ")}`);
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push("");
lines.push("  By group (move side):");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(14)} ${groupCounts[g]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By category (movement type):");
for (const c of Object.keys(catCounts))
  lines.push(`    ${c.padEnd(14)} ${catCounts[c]}`);
lines.push("");
lines.push("  By subCategory (clip style):");
for (const s of Object.keys(subCounts))
  lines.push(`    ${s.padEnd(14)} ${subCounts[s]}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
