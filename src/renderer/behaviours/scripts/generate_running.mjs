import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Entry_running_behaviour";

const RUNNING = [
  "Jogging",
  "Running_1",
  "Running_2",
  "Running_Fast",
  "Running_Forward_In_A_Hurry",
  "Running_Forward_Playfully",
  "Running_Forward_While_Aiming_Gun",
  "Running_Forward_While_Holding_Slippers",
  "Running_Leaning_Forward_With_Arms_Extended_Backward",
  "Running_Medium",
  "Running_Slow",
  "Running_Standard",
  "Running_While_Hiding_Something_With_Both_Hands",
  "Running_With_Open_Hands",
  "Sprinting_Forward_While_Holding_Gun",
];

// Per-clip speed — matches stride so feet don't slide
const RUN_SPEED_BY_CLIP = {
  Jogging: 6,
  Running_1: 9,
  Running_2: 9,
  Running_Fast: 12,
  Running_Forward_In_A_Hurry: 12,
  Running_Forward_Playfully: 10,
  Running_Forward_While_Aiming_Gun: 8,
  Running_Forward_While_Holding_Slippers: 9,
  Running_Leaning_Forward_With_Arms_Extended_Backward: 11,
  Running_Medium: 10,
  Running_Slow: 5,
  Running_Standard: 9,
  Running_While_Hiding_Something_With_Both_Hands: 9,
  Running_With_Open_Hands: 9,
  Sprinting_Forward_While_Holding_Gun: 13,
};

const RUN_SPEED_DEFAULT = 10;

const STOPS_LEFT = [-13, -10, -5, 0];
const STOPS_RIGHT = [13, 10, 5, 0];

const START_LEFT = -18;
const START_RIGHT = 18;
const IDLE_CLIP = "Standing_Idle_Breathing";
const STOP_IDLE_SECONDS = 0.35;
const STOP_IDLE_FADE = 0.15;

const CATEGORY = "running";
const SOURCE = "entry";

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

function buildRun(clip, fromSide, stopX) {
  const startX = fromSide === "L" ? START_LEFT : START_RIGHT;
  const dirWord = fromSide === "L" ? "left" : "right";
  const stop = stopX;
  const speed = RUN_SPEED_BY_CLIP[clip] ?? RUN_SPEED_DEFAULT;

  const id = `entry_running_${slug(clip)}_${dirWord}_to_${stop}`;
  const name = `${prettyClipName(clip)} — ${dirWord} → ${stop}`;

  return {
    id,
    name,
    clip,
    category: CATEGORY,
    source: SOURCE,
    steps: [
      { type: "teleport", to: { x: startX, y: 0, z: 0 } },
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
            to: { x: stop, y: 0, z: 0 },
            movement: "running",
            speed,
          },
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
    ],
  };
}

// ─────────────────────────────────────────────────────────────
// Build
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const byClip = new Map();

for (const clip of RUNNING) {
  const idsForClip = [];

  for (const stopX of STOPS_LEFT) {
    const b = buildRun(clip, "L", stopX);
    behaviours.push(b);
    idsForClip.push(b.id);
  }
  for (const stopX of STOPS_RIGHT) {
    const b = buildRun(clip, "R", stopX);
    behaviours.push(b);
    idsForClip.push(b.id);
  }

  byClip.set(clip, idsForClip);
}

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write files: Entry_running_behaviour.json + .txt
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

const lines = [];
lines.push(`# ${PACK_NAME}.txt`);
lines.push(
  `# Generated behaviours per clip — ${behaviours.length} behaviours, ${byClip.size} clips`,
);
lines.push(`# Format: <clip> — <N> behaviours`);
lines.push("");

for (const [clip, ids] of byClip) {
  lines.push(`${clip} — ${ids.length}`);
  for (const id of ids) {
    lines.push(`  ${id}`);
  }
  lines.push("");
}

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(
  `✅ Generated ${behaviours.length} running behaviours → ${jsonPath}`,
);
console.log(`📋 Clip list → ${txtPath}`);
console.log(`🎬 Default behaviour: ${library.defaultBehaviour}`);
console.log(`🏷️  Category: ${CATEGORY}`);
