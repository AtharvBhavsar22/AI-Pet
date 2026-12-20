import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Phone_behaviour";
const CATEGORY = "daily";
const SUBCATEGORY = "phone";
const GROUP = "daily_phone";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

// All phone behaviours play in place (no move steps)
const MOTION = "still";

const TEXTING_CLIPS = [
  "Texting_On_Phone_1",
  "Texting_On_Phone_2",
  "Arguing_Aggressively_While_Talking_On_Phone",
];

const WALKING_PHONE_CLIPS = [
  "Walking_Around_While_Talking_On_Phone_1",
  "Walking_Around_While_Talking_On_Phone_2",
  "Walking_Around_While_Talking_On_Phone_3",
  "Walking_Around_While_Talking_On_Phone_4",
];

// Orientation → rotation + face label
const ORIENTATIONS = [
  { name: "camera", rotation: 0, face: "front" },
  { name: "right", rotation: 90, face: "right" },
  { name: "left", rotation: -90, face: "left" },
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
 *   <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<orientation>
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
  orientation,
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
    orientation,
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
  orientation,
  variant,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "at current position" : "appear at random x";
  const orientLabel = orientation ? ` — facing ${orientation}` : "";
  return `${prefix} ${prettyName(clip)}${orientLabel} (${variantLabel})`;
}

function phoneSteps(clip, rotation) {
  const steps = [];
  if (rotation !== 0) {
    steps.push({ type: "rotate", y: rotation });
  }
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

function pushPhoneBehaviour({
  variant,
  clip,
  orientation,
  rotation,
  face,
  source,
  steps,
}) {
  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: GROUP,
    face,
    motion: MOTION,
    clip,
    orientation,
  };

  const id = buildId({ variant, ...common });
  const name = buildName({ variant, ...common });

  behaviours.push({
    id,
    name,
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group: GROUP,
    face,
    motion: MOTION,
    rotation,
    source,
    orientation,
    steps,
  });

  manifest.push({
    clip,
    orientation,
    face,
    motion: MOTION,
    rotation,
    variants: [{ id, variant, source }],
  });
}

// ─── Texting / arguing — camera only ───
for (const clip of TEXTING_CLIPS) {
  const o = ORIENTATIONS[0]; // camera

  // at
  pushPhoneBehaviour({
    variant: "at",
    clip,
    orientation: o.name,
    rotation: o.rotation,
    face: o.face,
    source: "at_position",
    steps: phoneSteps(clip, o.rotation),
  });

  // appear
  pushPhoneBehaviour({
    variant: "appear",
    clip,
    orientation: o.name,
    rotation: o.rotation,
    face: o.face,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...phoneSteps(clip, o.rotation),
    ],
  });
}

// ─── Walking-around phone — 3 orientations × 2 variants ───
for (const clip of WALKING_PHONE_CLIPS) {
  for (const o of ORIENTATIONS) {
    // at
    pushPhoneBehaviour({
      variant: "at",
      clip,
      orientation: o.name,
      rotation: o.rotation,
      face: o.face,
      source: "at_position",
      steps: phoneSteps(clip, o.rotation),
    });

    // appear
    pushPhoneBehaviour({
      variant: "appear",
      clip,
      orientation: o.name,
      rotation: o.rotation,
      face: o.face,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...phoneSteps(clip, o.rotation),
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

const totalClips = TEXTING_CLIPS.length + WALKING_PHONE_CLIPS.length;
const totalBehaviours = behaviours.length;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const orientationCounts = {};
for (const b of behaviours)
  orientationCounts[b.orientation] =
    (orientationCounts[b.orientation] ?? 0) + 1;

const sourceCounts = {};
for (const b of behaviours)
  sourceCounts[b.source] = (sourceCounts[b.source] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# CLIPS       : ${totalClips} clips — ${TEXTING_CLIPS.length} texting + ${WALKING_PHONE_CLIPS.length} walking`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>__<orientation>`,
);
lines.push(`# FACE VALUES : front | right | left (derived from rotation)`);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(`# ORIENTATION : camera (0°) | right (90°) | left (-90°)`);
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

// ── Texting/arguing section
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("TEXTING / ARGUING (facing camera only)");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");

for (const m of manifest.filter((m) => TEXTING_CLIPS.includes(m.clip))) {
  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation   : ${m.clip}`);
  lines.push(`    face        : ${m.face}`);
  lines.push(`    motion      : ${m.motion}`);
  lines.push(`    rotation    : ${m.rotation}°`);
  lines.push(`    orientation : ${m.orientation}`);
  lines.push(`    variants    :`);
  for (const v of m.variants) {
    const stepDesc =
      v.variant === "at"
        ? m.rotation !== 0
          ? `rotate(${m.rotation}°) → animate(${m.clip}, once) → animate(${IDLE_CLIP}, loop)`
          : `animate(${m.clip}, once) → animate(${IDLE_CLIP}, loop)`
        : m.rotation !== 0
          ? `teleport_random → rotate(${m.rotation}°) → animate(${m.clip}, once) → animate(${IDLE_CLIP}, loop)`
          : `teleport_random → animate(${m.clip}, once) → animate(${IDLE_CLIP}, loop)`;
    lines.push(`      - ${v.id}`);
    lines.push(
      `        variant=${v.variant} | source=${v.source} | steps=${stepDesc}`,
    );
  }
  lines.push("");
}

// ── Walking phone section
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("WALKING ON PHONE (3 orientations × 2 variants)");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");

for (const clip of WALKING_PHONE_CLIPS) {
  lines.push(`  CLIP: ${clip}`);
  for (const o of ORIENTATIONS) {
    const m = manifest.find((m) => m.clip === clip && m.orientation === o.name);
    if (!m) continue;

    lines.push(`    ORIENTATION: ${o.name}`);
    lines.push(`      animation   : ${clip}`);
    lines.push(`      face        : ${m.face}`);
    lines.push(`      motion      : ${m.motion}`);
    lines.push(`      rotation    : ${m.rotation}°`);
    lines.push(`      variants    :`);
    for (const v of m.variants) {
      const stepDesc =
        v.variant === "at"
          ? m.rotation !== 0
            ? `rotate(${m.rotation}°) → animate(${clip}, once) → animate(${IDLE_CLIP}, loop)`
            : `animate(${clip}, once) → animate(${IDLE_CLIP}, loop)`
          : m.rotation !== 0
            ? `teleport_random → rotate(${m.rotation}°) → animate(${clip}, once) → animate(${IDLE_CLIP}, loop)`
            : `teleport_random → animate(${clip}, once) → animate(${IDLE_CLIP}, loop)`;
      lines.push(`        - ${v.id}`);
      lines.push(
        `          variant=${v.variant} | source=${v.source} | steps=${stepDesc}`,
      );
    }
  }
  lines.push("");
}

// ── Summary
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${totalBehaviours}`);
lines.push(`  Total clips      : ${totalClips}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By orientation:");
for (const o of Object.keys(orientationCounts))
  lines.push(`    ${o.padEnd(14)} ${orientationCounts[o]}`);
lines.push("");
lines.push("  By source:");
for (const s of Object.keys(sourceCounts))
  lines.push(`    ${s.padEnd(16)} ${sourceCounts[s]}`);
lines.push("");
lines.push(`  By state: ${STATE}`);
lines.push(`  By category: ${CATEGORY}`);
lines.push(`  By subCategory: ${SUBCATEGORY}`);
lines.push(`  Idle settle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
