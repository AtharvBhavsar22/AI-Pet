import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Move_relative";

const WALK_CLIPS = [
  "Walking_Normal",
  "Walking_Standard",
  "Walking_Chill",
  "Walking_Gentleman",
  "Walking_Sneaking",
];

const RUN_CLIPS = ["Jogging", "Running_1", "Running_Fast", "Running_Standard"];

// Distances — how far each shift goes
const DISTANCES = [2, 6];

// Directions
const DIRECTIONS = [
  { name: "left", dx: -1, dz: 0 },
  { name: "right", dx: 1, dz: 0 },
];

const IDLE_CLIP = "Standing_Idle_Breathing";
const STOP_IDLE_SECONDS = 0.3;
const STOP_IDLE_FADE = 0.15;

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function prettyClipName(clip) {
  return clip.replace(/_/g, " ");
}

function buildMove(clip, movement, direction, distance) {
  const dx = direction.dx * distance;
  const dz = direction.dz * distance;

  const id = `move_${movement}_${direction.name}_${distance}_${slug(clip)}`;
  const name = `${movement === "walking" ? "Walk" : "Run"} ${direction.name} ${distance} (${prettyClipName(clip)})`;

  return {
    id,
    name,
    clip,
    category: movement,
    source: "relative",
    steps: [
      // 1. Walk/run relative — from current position
      {
        type: "parallel",
        steps: [
          {
            type: "animate",
            animation: clip,
            fill: "loop",
            inPlace: true,
          },
          {
            type: "move",
            relative: { dx, dz },
            movement,
            speed: movement === "running" ? 9 : 4,
          },
        ],
      },
      // 2. Stop animation
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        duration: STOP_IDLE_SECONDS,
        inPlace: true,
        movement: "stationary",
        fade: STOP_IDLE_FADE,
      },
      // 3. Turn to face camera
      { type: "rotate", y: 0 },
      // 4. Idle at new position
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        inPlace: true,
        movement: "stationary",
        fade: 0,
      },
    ],
  };
}

// ─────────────────────────────────────────────────────────────
// Build the library
// ─────────────────────────────────────────────────────────────

const behaviours = [];

// Walking relative moves
for (const clip of WALK_CLIPS) {
  for (const dir of DIRECTIONS) {
    for (const distance of DISTANCES) {
      behaviours.push(buildMove(clip, "walking", dir, distance));
    }
  }
}

// Running relative moves
for (const clip of RUN_CLIPS) {
  for (const dir of DIRECTIONS) {
    for (const distance of DISTANCES) {
      behaviours.push(buildMove(clip, "running", dir, distance));
    }
  }
}

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write files: Move_relative.json + .txt
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

const cleanBehaviours = behaviours.map(({ clip, ...rest }) => rest);
const cleanLibrary = {
  defaultBehaviour: library.defaultBehaviour,
  behaviours: cleanBehaviours,
};

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(cleanLibrary, null, 2));

// Txt list
const lines = [];
lines.push(`# ${PACK_NAME}.txt`);
lines.push(`# ${behaviours.length} relative-move behaviours`);
lines.push("");

for (const b of behaviours) {
  lines.push(`${b.id}`);
}
lines.push("");

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} relative moves → ${jsonPath}`);
console.log(`📋 Behaviour list → ${txtPath}`);
