import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Exit_behaviour";

const WALK_CLIPS = [
  "Walking_Normal",
  "Walking_Standard",
  "Walking_Chill",
  "Walking_Gentleman",
  "Walking_Sneaking",
];

const RUN_CLIPS = ["Jogging", "Running_1", "Running_Fast", "Running_Standard"];

const EXIT_DISTANCE = 19; // off-screen fully (camera halfWidth ~16.94)
const IDLE_CLIP = "Standing_Idle_Breathing";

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

function buildExit(clip, movement) {
  const id = `exit_${movement}_${slug(clip)}`;
  const name = `${movement === "walking" ? "Walk" : "Run"} out nearest side (${prettyClipName(clip)})`;

  return {
    id,
    name,
    clip,
    category: movement,
    source: "exit",
    steps: [
      // 1. NO teleport — he exits from wherever he is
      // 2. Exit to nearest side (left if x < 0, right if x >= 0)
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
            type: "exit",
            movement,
            distance: EXIT_DISTANCE,
          },
        ],
      },
      // 3. Short idle burst to settle the clip (he's off-screen)
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        duration: 0.2,
        inPlace: true,
        movement: "stationary",
        fade: 0.15,
      },
      // 4. Final idle loop — keeps behaviour settled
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

for (const clip of WALK_CLIPS) {
  behaviours.push(buildExit(clip, "walking"));
}

for (const clip of RUN_CLIPS) {
  behaviours.push(buildExit(clip, "running"));
}

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write files: Exit_behaviour.json + .txt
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
lines.push(
  `# ${behaviours.length} exit behaviours — walking + running (nearest side)`,
);
lines.push("");

for (const b of behaviours) {
  lines.push(`${b.id}`);
}
lines.push("");

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} exit behaviours → ${jsonPath}`);
console.log(`📋 Behaviour list → ${txtPath}`);
