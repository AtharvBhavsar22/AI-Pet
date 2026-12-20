import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Shared
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Daily_Work_behaviour";
const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];
const EDGE = 19;
const PUSH_SPEED = 2;

const FACE_DEFAULT = "front";
const ROTATION_DEFAULT = 0;

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function prettyName(s) {
  return s.replace(/_/g, " ");
}

// ─────────────────────────────────────────────────────────────
// Pack configs
// ─────────────────────────────────────────────────────────────

// 5 orientation variants for DAILY (camera, right, left, 45° right, 45° left)
const DAILY_ORIENTATIONS = [
  { suffix: "camera", rotY: 0, face: "front", motion: "still" },
  { suffix: "right", rotY: 90, face: "right", motion: "still" },
  { suffix: "left", rotY: -90, face: "left", motion: "still" },
  { suffix: "right_45", rotY: 45, face: "right", motion: "still" },
  { suffix: "left_45", rotY: -45, face: "left", motion: "still" },
];

const DAILY = {
  category: "daily",
  state: "standing",
  idleClip: "Standing_Idle_Breathing",
  clips: [
    // consumption
    {
      clip: "Drinking",
      subCategory: "consumption",
      group: "daily_consumption",
    },
    { clip: "Smoking", subCategory: "consumption", group: "daily_consumption" },
    {
      clip: "Bartending",
      subCategory: "consumption",
      group: "daily_consumption",
    },
    // office
    {
      clip: "Operating_Fax_Machine",
      subCategory: "office",
      group: "daily_office",
    },
    { clip: "Sending_Fax", subCategory: "office", group: "daily_office" },
    // affection
    { clip: "Patting", subCategory: "affection", group: "daily_affection" },
    {
      clip: "Petting_Animal",
      subCategory: "affection",
      group: "daily_affection",
    },
    // fishing
    { clip: "Fishing_Cast", subCategory: "fishing", group: "daily_fishing" },
    { clip: "Fishing_Idle", subCategory: "fishing", group: "daily_fishing" },
    // ★ NEW — spiritual
    { clip: "Praying_1", subCategory: "spiritual", group: "daily_spiritual" },
    { clip: "Praying_2", subCategory: "spiritual", group: "daily_spiritual" },
    { clip: "Praying_3", subCategory: "spiritual", group: "daily_spiritual" },
    { clip: "Praying_4", subCategory: "spiritual", group: "daily_spiritual" },
    { clip: "Praying_5", subCategory: "spiritual", group: "daily_spiritual" },
    // ★ NEW — counting
    { clip: "Counting_1", subCategory: "counting", group: "daily_counting" },
    { clip: "Counting_2", subCategory: "counting", group: "daily_counting" },
    // ★ NEW — gesture
    {
      clip: "Standing_Thumbs_Up",
      subCategory: "gesture",
      group: "daily_gesture",
    },
    {
      clip: "Sitting_Thumbs_Up",
      subCategory: "gesture",
      group: "daily_gesture",
      state: "sitting",
    },
  ],
  orientations: DAILY_ORIENTATIONS,
};

const WORK = {
  category: "work",
  state: "sitting",
  idleClip: "Sitting_Idle_1",
  clips: [
    { clip: "Typing_On_Keyboard", subCategory: "desk", group: "work_desk" },
    { clip: "Writing", subCategory: "desk", group: "work_desk" },
    {
      clip: "Sitting_Down_And_Start_Typing",
      subCategory: "desk",
      group: "work_desk",
    },
    {
      clip: "Sitting_And_Stopping_Typing",
      subCategory: "desk",
      group: "work_desk",
    },
  ],
  orientations: [
    { suffix: "camera", rotY: 0, face: "front", motion: "still" },
    { suffix: "right", rotY: 90, face: "right", motion: "still" },
    { suffix: "left", rotY: -90, face: "left", motion: "still" },
  ],
};

const OBJECT = {
  category: "object",
  state: "standing",
  idleClip: "Standing_Idle_Breathing",
  clips: [
    { clip: "Carrying_Object", subCategory: "carry", group: "object_carry" },
    {
      clip: "Opening_Container_Lid",
      subCategory: "container",
      group: "object_container",
    },
    {
      clip: "Closing_Container_Lid",
      subCategory: "container",
      group: "object_container",
    },
    { clip: "Opening_Door_Inward", subCategory: "door", group: "object_door" },
    { clip: "Opening_Door_Outward", subCategory: "door", group: "object_door" },
    {
      clip: "Picking_Up_Small_Object_With_One_Hand",
      subCategory: "pickup",
      group: "object_pickup",
    },
    {
      clip: "Picking_Up_And_Overhand_Throwing_Object",
      subCategory: "pickup",
      group: "object_pickup",
    },
    { clip: "Pulling_Heavy_Object", subCategory: "pull", group: "object_pull" },
    { clip: "Pulling_Lever", subCategory: "pull", group: "object_pull" },
    {
      clip: "Struggling_To_Lift_Heavy_Object_And_Dropping_It",
      subCategory: "lift",
      group: "object_lift",
    },
  ],
  orientations: [
    { suffix: "camera", rotY: 0, face: "front", motion: "still" },
    { suffix: "right", rotY: 90, face: "right", motion: "still" },
    { suffix: "left", rotY: -90, face: "left", motion: "still" },
  ],
};

const PUSH_CLIPS = [
  { clip: "Pushing_Object_4", subCategory: "push", group: "object_push" },
  {
    clip: "Standing_Pushing_Object",
    subCategory: "push",
    group: "object_push",
  },
  {
    clip: "Standing_Pushing_Object_With_Intense_Effort",
    subCategory: "push",
    group: "object_push",
  },
];

// ─────────────────────────────────────────────────────────────
// Builders — Daily / Work / Object ("at + appear" pattern)
// ─────────────────────────────────────────────────────────────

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
  const parts = [
    variant,
    state ?? "none",
    category ?? "none",
    subCategory ?? "none",
    group ?? "none",
    face ?? "front",
    motion ?? "still",
    slug(clip),
  ];
  if (orientation) parts.push(orientation);
  return parts.join("__");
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
  orientation,
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  const variantLabel =
    variant === "at" ? "at current position" : "appear at random x";
  const orientLabel = orientation ? ` — facing ${orientation}` : "";
  return `${prefix} ${prettyName(clip)}${orientLabel} (${variantLabel})`;
}

function animSteps(clip, idleClip, rotY) {
  const steps = [];
  if (rotY !== null && rotY !== undefined) {
    steps.push({ type: "rotate", y: rotY });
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
      animation: idleClip,
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
  );
  return steps;
}

function buildBehaviours(config) {
  const out = [];

  for (const c of config.clips) {
    const clipState = c.state ?? config.state;
    const clipIdle =
      clipState === "sitting" ? "Sitting_Idle_1" : config.idleClip;

    for (const o of config.orientations) {
      const common = {
        state: clipState,
        category: config.category,
        subCategory: c.subCategory,
        group: c.group,
        face: o.face ?? FACE_DEFAULT,
        motion: o.motion ?? "still",
        clip: c.clip,
        orientation: o.suffix,
      };

      const at = {
        id: buildId({ variant: "at", ...common }),
        name: buildName({ variant: "at", ...common }),
        state: clipState,
        category: config.category,
        subCategory: c.subCategory,
        group: c.group,
        face: o.face ?? FACE_DEFAULT,
        motion: o.motion ?? "still",
        rotation: o.rotY,
        source: "at_position",
        orientation: o.suffix,
        steps: animSteps(c.clip, clipIdle, o.rotY),
      };
      out.push(at);

      const appear = {
        id: buildId({ variant: "appear", ...common }),
        name: buildName({ variant: "appear", ...common }),
        state: clipState,
        category: config.category,
        subCategory: c.subCategory,
        group: c.group,
        face: o.face ?? FACE_DEFAULT,
        motion: o.motion ?? "still",
        rotation: o.rotY,
        source: "appear_random",
        orientation: o.suffix,
        steps: [
          { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
          ...animSteps(c.clip, clipIdle, o.rotY),
        ],
      };
      out.push(appear);
    }
  }

  return out;
}

// ─────────────────────────────────────────────────────────────
// Builder — Push clips ("move across" pattern)
// ─────────────────────────────────────────────────────────────

function buildMoveSteps(clip, speed, startX, endX, rotY) {
  return [
    { type: "teleport", to: { x: startX, y: 0, z: 0 } },
    { type: "rotate", y: rotY },
    {
      type: "parallel",
      steps: [
        { type: "animate", animation: clip, fill: "loop", inPlace: true },
        {
          type: "move",
          to: { x: endX, y: 0, z: 0 },
          movement: "walking",
          speed,
        },
      ],
    },
    {
      type: "animate",
      animation: "Standing_Idle_Breathing",
      fill: "loop",
      inPlace: true,
      movement: "stationary",
      fade: 0.15,
    },
    { type: "rotate", y: 0 },
  ];
}

function buildPushBehaviours() {
  const out = [];
  const state = "standing";
  const category = "object";

  for (const c of PUSH_CLIPS) {
    out.push({
      id: buildId({
        variant: "at",
        state,
        category,
        subCategory: c.subCategory,
        group: c.group,
        face: "left",
        motion: "moving",
        clip: `${c.clip}_right_to_left`,
      }),
      name: `[${state} | ${category} | ${c.subCategory} | ${c.group} | left | moving] ${prettyName(c.clip)} — move right_to_left`,
      state,
      category,
      subCategory: c.subCategory,
      group: c.group,
      face: "left",
      motion: "moving",
      rotation: -90,
      source: "object_move",
      direction: "right_to_left",
      steps: buildMoveSteps(c.clip, PUSH_SPEED, EDGE, -EDGE, -90),
    });

    out.push({
      id: buildId({
        variant: "at",
        state,
        category,
        subCategory: c.subCategory,
        group: c.group,
        face: "right",
        motion: "moving",
        clip: `${c.clip}_left_to_right`,
      }),
      name: `[${state} | ${category} | ${c.subCategory} | ${c.group} | right | moving] ${prettyName(c.clip)} — move left_to_right`,
      state,
      category,
      subCategory: c.subCategory,
      group: c.group,
      face: "right",
      motion: "moving",
      rotation: 90,
      source: "object_move",
      direction: "left_to_right",
      steps: buildMoveSteps(c.clip, PUSH_SPEED, -EDGE, EDGE, 90),
    });
  }

  return out;
}

// ─────────────────────────────────────────────────────────────
// Build merged library
// ─────────────────────────────────────────────────────────────

const dailyBehaviours = buildBehaviours(DAILY);
const workBehaviours = buildBehaviours(WORK);
const objectBehaviours = buildBehaviours(OBJECT);
const pushBehaviours = buildPushBehaviours();

const behaviours = [
  ...dailyBehaviours,
  ...workBehaviours,
  ...objectBehaviours,
  ...pushBehaviours,
];

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write ONE json + ONE detailed txt
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(library, null, 2));

const lines = [];

const stateCounts = {};
for (const b of behaviours)
  stateCounts[b.state] = (stateCounts[b.state] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const subCounts = {};
for (const b of behaviours)
  subCounts[b.subCategory] = (subCounts[b.subCategory] ?? 0) + 1;

const catCounts = {};
for (const b of behaviours)
  catCounts[b.category] = (catCounts[b.category] ?? 0) + 1;

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${behaviours.length} behaviours`);
lines.push(
  `# BREAKDOWN   : daily=${dailyBehaviours.length} | work=${workBehaviours.length} | object=${objectBehaviours.length} | push=${pushBehaviours.length}`,
);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>[__<orientation>]`,
);
lines.push(`# FACE VALUES : front | right | left (orientation-matched)`);
lines.push(`# MOTION      : still | moving`);
lines.push(`# ROTATION    : 0 / ±45 / ±90 (baked per orientation)`);
lines.push(`# SOURCE      : at_position | appear_random | object_move`);
lines.push(
  `# SETTLE CLIPS: standing → Standing_Idle_Breathing | sitting → Sitting_Idle_1`,
);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push("");
lines.push("");

function writeSection(title, config, list) {
  lines.push("═══════════════════════════════════════════════════════════════");
  lines.push(`${title} — ${list.length} behaviours`);
  lines.push("═══════════════════════════════════════════════════════════════");
  lines.push("");
  for (const c of config.clips) {
    const clipSlug = slug(c.clip);
    const clipBehaviours = list.filter((b) => b.id.includes(`__${clipSlug}`));
    const sample = clipBehaviours[0];
    lines.push(`── ${c.clip}`);
    lines.push(
      `   subCategory=${c.subCategory} | group=${c.group} | state=${sample?.state} | ${clipBehaviours.length} behaviours`,
    );
    for (const b of clipBehaviours) {
      lines.push(`  ${b.id}`);
      lines.push(
        `    face=${b.face} | motion=${b.motion} | rotation=${b.rotation}° | orientation=${b.orientation} | source=${b.source} | steps=${b.steps.length}`,
      );
    }
    lines.push("");
  }
}

writeSection("DAILY", DAILY, dailyBehaviours);
writeSection("WORK", WORK, workBehaviours);
writeSection("OBJECT", OBJECT, objectBehaviours);

// Push section
lines.push("═══════════════════════════════════════════════════════════════");
lines.push(`PUSH (move across ±${EDGE}) — ${pushBehaviours.length} behaviours`);
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
for (const c of PUSH_CLIPS) {
  const clipSlug = slug(c.clip);
  const clipBehaviours = pushBehaviours.filter((b) =>
    b.id.includes(`__${clipSlug}_`),
  );
  lines.push(`── ${c.clip}`);
  lines.push(`   subCategory=${c.subCategory} | group=${c.group}`);
  for (const b of clipBehaviours) {
    lines.push(`  ${b.id}`);
    lines.push(
      `    direction=${b.direction} | face=${b.face} | motion=${b.motion} | rotation=${b.rotation}° | source=${b.source} | steps=${b.steps.length}`,
    );
  }
  lines.push("");
}

lines.push("═══════════════════════════════════════════════════════════════");
lines.push("SUMMARY");
lines.push("═══════════════════════════════════════════════════════════════");
lines.push("");
lines.push(`  Total behaviours : ${behaviours.length}`);
lines.push(`  Daily behaviours : ${dailyBehaviours.length}`);
lines.push(`  Work behaviours  : ${workBehaviours.length}`);
lines.push(`  Object behaviours: ${objectBehaviours.length}`);
lines.push(`  Push behaviours  : ${pushBehaviours.length}`);
lines.push("");
lines.push("  By category:");
for (const c of Object.keys(catCounts))
  lines.push(`    ${c.padEnd(12)} ${catCounts[c]}`);
lines.push("");
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(12)} ${stateCounts[s]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(12)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(12)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By subCategory:");
for (const s of Object.keys(subCounts))
  lines.push(`    ${s.padEnd(20)} ${subCounts[s]}`);
lines.push("");
lines.push(
  `  Daily clips  : ${DAILY.clips.length}  (standing/sitting × 5 orientations)`,
);
lines.push(`  Work clips   : ${WORK.clips.length}  (sitting × 3 orientations)`);
lines.push(
  `  Object clips : ${OBJECT.clips.length}  (standing × 3 orientations)`,
);
lines.push(`  Push clips   : ${PUSH_CLIPS.length}  (move across ±${EDGE})`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} behaviours → ${jsonPath}`);
console.log(
  `   daily: ${dailyBehaviours.length}, work: ${workBehaviours.length}, object: ${objectBehaviours.length}, push: ${pushBehaviours.length}`,
);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
