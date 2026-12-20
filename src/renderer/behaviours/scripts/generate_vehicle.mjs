import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Vehicle_behaviour";
const CATEGORY = "daily";
const SUBCATEGORY = "vehicle";
const STATE = "standing";

const IDLE_CLIP = "Standing_Natural_Idle";

const EDGE = 20;
const STOP_MIN = -13;
const STOP_MAX = 13;

const ENTER_CLIP = "Entering_Car";
const DRIVE_CLIP = "Driving";
const EXIT_CLIP = "Exiting_Car";

const DRIVE_SPEED = 6;

const POSE_BURST_SECONDS = 0.3;
const POSE_BURST_FADE = 0.15;

// Motion classification for all vehicle sequences — they translate the character
const MOTION = "moving";

// ─────────────────────────────────────────────────────────────
// Driving "last frame only" for #5 / #6
// ─────────────────────────────────────────────────────────────
const DRIVING_LAST_FRAME = {
  startFrame: 119,
  endFrame: 120,
  fps: 30,
};

// ─────────────────────────────────────────────────────────────
// Facing helpers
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
}) {
  const prefix = `[${state ?? "none"} | ${category ?? "none"} | ${subCategory ?? "none"} | ${group ?? "none"} | ${face ?? "front"} | ${motion ?? "still"}]`;
  return `${prefix} ${prettyName(clip)}`;
}

function randomStop() {
  return Math.floor(Math.random() * (STOP_MAX - STOP_MIN + 1)) + STOP_MIN;
}

function drivingLoopStep() {
  return {
    type: "animate",
    animation: DRIVE_CLIP,
    fill: "loop",
    inPlace: true,
  };
}

function drivingLastFrameStep() {
  return {
    type: "animate",
    animation: DRIVE_CLIP,
    fill: "hold",
    startFrame: DRIVING_LAST_FRAME.startFrame,
    endFrame: DRIVING_LAST_FRAME.endFrame,
    fps: DRIVING_LAST_FRAME.fps,
    inPlace: true,
  };
}

// ─────────────────────────────────────────────────────────────
// Step builders
// ─────────────────────────────────────────────────────────────

function driveAcrossSteps(fromSide) {
  const startX = fromSide === "left" ? -EDGE : EDGE;
  const endX = fromSide === "left" ? EDGE : -EDGE;
  const rotY = fromSide === "left" ? 90 : -90;

  return [
    { type: "teleport", to: { x: startX, y: 0, z: 0 } },
    { type: "rotate", y: rotY },
    {
      type: "parallel",
      steps: [
        drivingLoopStep(),
        {
          type: "move",
          to: { x: endX, y: 0, z: 0 },
          movement: "walking",
          speed: DRIVE_SPEED,
        },
      ],
    },
  ];
}

function driveInExitSteps(fromSide) {
  const startX = fromSide === "left" ? -EDGE : EDGE;
  const stopX = randomStop();
  const rotY = fromSide === "left" ? 90 : -90;

  return [
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: POSE_BURST_SECONDS,
      inPlace: true,
      movement: "stationary",
    },
    { type: "teleport", to: { x: startX, y: 0, z: 0 } },
    { type: "rotate", y: rotY },
    {
      type: "parallel",
      steps: [
        drivingLoopStep(),
        {
          type: "move",
          to: { x: stopX, y: 0, z: 0 },
          movement: "walking",
          speed: DRIVE_SPEED,
        },
      ],
    },
    {
      type: "animate",
      animation: EXIT_CLIP,
      fill: "hold",
      inPlace: true,
      movement: "stationary",
    },
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: POSE_BURST_SECONDS,
      inPlace: true,
      movement: "stationary",
      fade: POSE_BURST_FADE,
    },
    { type: "rotate", y: 0 },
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

function enterCarDriveOffSteps(exitSide) {
  const edgeX = exitSide === "left" ? -EDGE : EDGE;
  const rotY = exitSide === "left" ? -90 : 90;

  return [
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: POSE_BURST_SECONDS,
      inPlace: true,
      movement: "stationary",
    },
    {
      type: "animate",
      animation: ENTER_CLIP,
      fill: "hold",
      inPlace: true,
      movement: "stationary",
    },
    {
      type: "animate",
      animation: IDLE_CLIP,
      fill: "loop",
      duration: POSE_BURST_SECONDS,
      inPlace: true,
      movement: "stationary",
      fade: POSE_BURST_FADE,
    },
    { type: "rotate", y: rotY },
    {
      type: "parallel",
      steps: [
        drivingLastFrameStep(),
        {
          type: "move",
          to: { x: edgeX, y: 0, z: 0 },
          movement: "walking",
          speed: DRIVE_SPEED,
        },
      ],
    },
  ];
}

// ─────────────────────────────────────────────────────────────
// Build — 6 behaviours
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const manifest = [];

function pushVehicleBehaviour({
  idClip,
  group,
  source,
  direction,
  face,
  pattern,
  steps,
  clipsUsed,
  notes,
}) {
  const common = {
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group,
    face,
    motion: MOTION,
    clip: idClip,
  };

  const id = buildId({ variant: "at", ...common });
  const name = buildName(common);

  behaviours.push({
    id,
    name,
    state: STATE,
    category: CATEGORY,
    subCategory: SUBCATEGORY,
    group,
    face,
    motion: MOTION,
    source,
    direction,
    pattern,
    steps,
  });

  manifest.push({
    id,
    clip: idClip,
    group,
    face,
    motion: MOTION,
    direction,
    pattern,
    source,
    steps,
    clipsUsed,
    notes,
  });
}

// #1 — drive across right → left
pushVehicleBehaviour({
  idClip: "drive_across_right_to_left",
  group: "vehicle_drive_across",
  source: "vehicle_sequence",
  direction: "right_to_left",
  face: "left",
  pattern: "drive_across",
  clipsUsed: [DRIVE_CLIP],
  notes: `Driving loops for the full move. Start +${EDGE} → end −${EDGE}.`,
  steps: driveAcrossSteps("right"),
});

// #2 — drive across left → right
pushVehicleBehaviour({
  idClip: "drive_across_left_to_right",
  group: "vehicle_drive_across",
  source: "vehicle_sequence",
  direction: "left_to_right",
  face: "right",
  pattern: "drive_across",
  clipsUsed: [DRIVE_CLIP],
  notes: `Driving loops for the full move. Start −${EDGE} → end +${EDGE}.`,
  steps: driveAcrossSteps("left"),
});

// #3 — drive in from right → random stop → exit → idle → face camera
pushVehicleBehaviour({
  idClip: "drive_in_exit_from_right",
  group: "vehicle_drive_in_exit",
  source: "vehicle_sequence",
  direction: "from_right",
  face: "left",
  pattern: "drive_in_exit",
  clipsUsed: [IDLE_CLIP, DRIVE_CLIP, EXIT_CLIP],
  notes: `Teleport +${EDGE} → drive to random stop (${STOP_MIN}..${STOP_MAX}) → Exiting_Car (hold) → idle → rotate y:0 → idle`,
  steps: driveInExitSteps("right"),
});

// #4 — drive in from left → random stop → exit → idle → face camera
pushVehicleBehaviour({
  idClip: "drive_in_exit_from_left",
  group: "vehicle_drive_in_exit",
  source: "vehicle_sequence",
  direction: "from_left",
  face: "right",
  pattern: "drive_in_exit",
  clipsUsed: [IDLE_CLIP, DRIVE_CLIP, EXIT_CLIP],
  notes: `Teleport −${EDGE} → drive to random stop (${STOP_MIN}..${STOP_MAX}) → Exiting_Car (hold) → idle → rotate y:0 → idle`,
  steps: driveInExitSteps("left"),
});

// #5 — enter car → drive off right
pushVehicleBehaviour({
  idClip: "enter_car_drive_off_right",
  group: "vehicle_enter_drive_off",
  source: "vehicle_sequence",
  direction: "to_right",
  face: "right",
  pattern: "enter_drive_off",
  clipsUsed: [IDLE_CLIP, ENTER_CLIP, DRIVE_CLIP],
  notes: `From CURRENT x — no teleport. Entering_Car (hold) → idle → rotate y:90 → Driving LAST FRAME (hold, frames ${DRIVING_LAST_FRAME.startFrame}-${DRIVING_LAST_FRAME.endFrame} @ ${DRIVING_LAST_FRAME.fps}fps) + move to +${EDGE}`,
  steps: enterCarDriveOffSteps("right"),
});

// #6 — enter car → drive off left
pushVehicleBehaviour({
  idClip: "enter_car_drive_off_left",
  group: "vehicle_enter_drive_off",
  source: "vehicle_sequence",
  direction: "to_left",
  face: "left",
  pattern: "enter_drive_off",
  clipsUsed: [IDLE_CLIP, ENTER_CLIP, DRIVE_CLIP],
  notes: `From CURRENT x — no teleport. Entering_Car (hold) → idle → rotate y:-90 → Driving LAST FRAME (hold, frames ${DRIVING_LAST_FRAME.startFrame}-${DRIVING_LAST_FRAME.endFrame} @ ${DRIVING_LAST_FRAME.fps}fps) + move to −${EDGE}`,
  steps: enterCarDriveOffSteps("left"),
});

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

const groupCounts = {};
for (const b of behaviours)
  groupCounts[b.group] = (groupCounts[b.group] ?? 0) + 1;

const faceCounts = {};
for (const b of behaviours) faceCounts[b.face] = (faceCounts[b.face] ?? 0) + 1;

const motionCounts = {};
for (const b of behaviours)
  motionCounts[b.motion] = (motionCounts[b.motion] ?? 0) + 1;

const directionCounts = {};
for (const b of behaviours)
  directionCounts[b.direction] = (directionCounts[b.direction] ?? 0) + 1;

const patternCounts = {};
for (const b of behaviours)
  patternCounts[b.pattern] = (patternCounts[b.pattern] ?? 0) + 1;

const lines = [];

lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# ---------------------------------------------------------------------------`,
);
lines.push(`# PACK        : ${PACK_NAME}`);
lines.push(`# GENERATED   : ${totalBehaviours} behaviours`);
lines.push(
  `# ID FORMAT   : <variant>__<state>__<category>__<subCategory>__<group>__<face>__<motion>__<clip>`,
);
lines.push(
  `# FACE        : facing direction (front | front_right | right | back_right | back | back_left | left | front_left)`,
);
lines.push(
  `# MOTION      : still (in place) | moving (translates across screen)`,
);
lines.push(
  `# VARIANT     : at (single variant per behaviour — no appear_random)`,
);
lines.push(`# SOURCE      : vehicle_sequence`);
lines.push(`# EDGE        : ±${EDGE}`);
lines.push(`# STOP RANGE  : ${STOP_MIN}..${STOP_MAX}`);
lines.push(`# IDLE CLIP   : ${IDLE_CLIP}`);
lines.push(`# DRIVE SPEED : ${DRIVE_SPEED}`);
lines.push(`# ENTER / EXIT: fill "hold" → idle burst → rotate`);
lines.push(
  `# DRIVE(5/6)  : last frame only (${DRIVING_LAST_FRAME.startFrame}-${DRIVING_LAST_FRAME.endFrame} @ ${DRIVING_LAST_FRAME.fps}fps, hold)`,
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
      `  state=${STATE} | category=${CATEGORY} | subCategory=${SUBCATEGORY}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    pattern   : ${m.pattern}`);
  lines.push(`    direction : ${m.direction}`);
  lines.push(`    face      : ${m.face}`);
  lines.push(`    motion    : ${m.motion}`);
  lines.push(`    source    : ${m.source}`);
  lines.push(`    clips     : ${m.clipsUsed.join(", ")}`);
  lines.push(`    notes     : ${m.notes}`);
  lines.push(`    steps     : ${m.steps.length}`);
  lines.push(`    id        : ${m.id}`);
  lines.push("");

  const stepSummary = m.steps.map((s) => {
    if (s.type === "teleport")
      return `teleport(${s.to.x}, ${s.to.y}, ${s.to.z})`;
    if (s.type === "rotate") return `rotate(y=${s.y}°)`;
    if (s.type === "parallel") {
      return `parallel(${s.steps
        .map((cs) => {
          if (cs.type === "animate") {
            const fill = cs.fill ?? "once";
            const extra =
              cs.startFrame !== undefined
                ? ` frames=${cs.startFrame}-${cs.endFrame}`
                : "";
            const dur = cs.duration !== undefined ? ` dur=${cs.duration}s` : "";
            return `animate(${cs.animation}, ${fill}${dur}${extra})`;
          }
          if (cs.type === "move")
            return `move→(${cs.to.x},${cs.to.y},${cs.to.z})`;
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
lines.push("  By group:");
for (const g of Object.keys(groupCounts)) {
  lines.push(`    ${g.padEnd(26)} ${groupCounts[g]}`);
}
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts)) {
  lines.push(`    ${f.padEnd(14)} ${faceCounts[f]}`);
}
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts)) {
  lines.push(`    ${m.padEnd(14)} ${motionCounts[m]}`);
}
lines.push("");
lines.push("  By pattern:");
for (const p of Object.keys(patternCounts)) {
  lines.push(`    ${p.padEnd(20)} ${patternCounts[p]}`);
}
lines.push("");
lines.push("  By direction:");
for (const d of Object.keys(directionCounts)) {
  lines.push(`    ${d.padEnd(16)} ${directionCounts[d]}`);
}
lines.push("");
lines.push(`  By state: ${STATE}`);
lines.push(`  By category: ${CATEGORY}`);
lines.push(`  By subCategory: ${SUBCATEGORY}`);
lines.push(`  Idle clip: ${IDLE_CLIP}`);

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
