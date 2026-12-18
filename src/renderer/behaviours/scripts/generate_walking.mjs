import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Entry_walking_behaviour";

const WALKING = [
  "Walking_Chill",
  "Walking_Furious_And_Angry",
  "Walking_Gentleman",
  "Walking_Holding_Object_With_Both_Hands",
  "Walking_In_Boxing_Guard",
  "Walking_Less_Unconscious",
  "Walking_More_Unconscious",
  "Walking_Normal",
  "Walking_Sideways_In_Boxing_Guard_1",
  "Walking_Sideways_In_Boxing_Guard_2",
  "Walking_Sneaking",
  "Walking_Standard",
  "Walking_Stealth_1",
  "Walking_Stealth_2",
  "Walking_Stealth_Aiming_Gun",
  "Walking_Stealth_Aiming_Gun_Slow",
  "Walking_With_Attitude",
  "Walking_With_One_Leg_Injured",
];

// Per-clip walking speed (matches stride so feet don't slide)
const WALK_SPEED_BY_CLIP = {
  Walking_Chill: 3,
  Walking_Furious_And_Angry: 4,
  Walking_Gentleman: 3,
  Walking_Holding_Object_With_Both_Hands: 4,
  Walking_In_Boxing_Guard: 4,
  Walking_Less_Unconscious: 2.5,
  Walking_More_Unconscious: 2,
  Walking_Normal: 4,
  Walking_Sideways_In_Boxing_Guard_1: 4,
  Walking_Sideways_In_Boxing_Guard_2: 4,
  Walking_Sneaking: 2.5,
  Walking_Standard: 4,
  Walking_Stealth_1: 3,
  Walking_Stealth_2: 3,
  Walking_Stealth_Aiming_Gun: 3,
  Walking_Stealth_Aiming_Gun_Slow: 2.5,
  Walking_With_Attitude: 4,
  Walking_With_One_Leg_Injured: 2.5,
};

const WALK_SPEED_DEFAULT = 4;

const STOPS_LEFT = [-13, -10, -5, 0];
const STOPS_RIGHT = [13, 10, 5, 0];

const START_LEFT = -18;
const START_RIGHT = 18;
const IDLE_CLIP = "Standing_Idle_Breathing";
const STOP_IDLE_SECONDS = 0.35;
const STOP_IDLE_FADE = 0.15;

const CATEGORY = "walking";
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

function buildWalk(clip, fromSide, stopX) {
  const startX = fromSide === "L" ? START_LEFT : START_RIGHT;
  const dirWord = fromSide === "L" ? "left" : "right";
  const stop = stopX;
  const speed = WALK_SPEED_BY_CLIP[clip] ?? WALK_SPEED_DEFAULT;

  const id = `walk_${slug(clip)}_${dirWord}_to_${stop}`;
  const name = `${prettyClipName(clip)} — ${dirWord} → ${stop}`;

  return {
    id,
    name,
    clip,
    category: CATEGORY,
    source: SOURCE,
    steps: [
      // 1. Teleport off-screen to the correct side
      { type: "teleport", to: { x: startX, y: 0, z: 0 } },

      // 2. Walk in while playing the clip (full loop, no slicing)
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
            movement: "walking",
            speed,
          },
        ],
      },

      // 3. Stop the walk animation — short idle burst with blend
      {
        type: "animate",
        animation: IDLE_CLIP,
        fill: "loop",
        duration: STOP_IDLE_SECONDS,
        inPlace: true,
        movement: "stationary",
        fade: STOP_IDLE_FADE,
      },

      // 4. Turn to face the camera
      { type: "rotate", y: 0 },

      // 5. Settle into breathing idle loop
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
// Build the library + per-clip behaviour index
// ─────────────────────────────────────────────────────────────

const behaviours = [];
const byClip = new Map();

for (const clip of WALKING) {
  const idsForClip = [];

  for (const stopX of STOPS_LEFT) {
    const b = buildWalk(clip, "L", stopX);
    behaviours.push(b);
    idsForClip.push(b.id);
  }
  for (const stopX of STOPS_RIGHT) {
    const b = buildWalk(clip, "R", stopX);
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
// Write files: Entry_walking_behaviour.json + .txt
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

// 1. JSON (strip helper `clip` field)
const cleanBehaviours = behaviours.map(({ clip, ...rest }) => rest);
const cleanLibrary = {
  defaultBehaviour: library.defaultBehaviour,
  behaviours: cleanBehaviours,
};

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(cleanLibrary, null, 2));

// 2. Clip-name list (txt) — one clip per line, grouped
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
  `✅ Generated ${behaviours.length} walking behaviours → ${jsonPath}`,
);
console.log(`📋 Clip list → ${txtPath}`);
console.log(`🎬 Default behaviour: ${library.defaultBehaviour}`);
console.log(`🏷️  Category: ${CATEGORY}`);
