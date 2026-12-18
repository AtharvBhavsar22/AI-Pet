import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Farming_behaviour";
const CATEGORY = "farming";
const IDLE_CLIP = "Standing_Idle_Breathing";

const FARMING = [
  "Digging",
  "Digging_And_Planting_Seeds",
  "Harvesting_Crops",
  "Kneeling_Pulling_And_Throwing_Plant",
  "Milking_Cow",
  "Picking_Fruit_From_Ground",
  "Picking_Fruit_From_Small_Bush",
  "Picking_Fruit_From_Tree",
  "Planting_A_Plant",
  "Planting_A_Tree",
  "Standing_Pulling_And_Throwing_Plant",
  "Watering_Plants",
];

// Positions the pet can randomly appear at — the entry-pack stop points.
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

function farmingSteps(clip) {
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

for (const clip of FARMING) {
  const baseId = slug(clip);
  const baseName = prettyName(clip);

  // Variant 1 — from current position, no teleport
  behaviours.push({
    id: `at_farming_${baseId}`,
    name: `${baseName} (at current position)`,
    category: CATEGORY,
    source: "at_position",
    steps: farmingSteps(clip),
  });

  // Variant 2 — teleport to a random x, then play
  behaviours.push({
    id: `appear_farming_${baseId}`,
    name: `${baseName} (appear at random x)`,
    category: CATEGORY,
    source: "appear_random",
    steps: [
      { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
      ...farmingSteps(clip),
    ],
  });
}

const library = {
  defaultBehaviour: behaviours[0].id,
  behaviours,
};

// ─────────────────────────────────────────────────────────────
// Write files
// ─────────────────────────────────────────────────────────────

const outDir = path.resolve("src/renderer/behaviours/data/packs");
fs.mkdirSync(outDir, { recursive: true });

const jsonPath = path.join(outDir, `${PACK_NAME}.json`);
fs.writeFileSync(jsonPath, JSON.stringify(library, null, 2));

const lines = [];
lines.push(`# ${PACK_NAME}.txt`);
lines.push(`# ${behaviours.length} farming behaviours`);
lines.push(
  `# ${FARMING.length} farming clips × (1 at_position + 1 appear_random)`,
);
lines.push("");

for (const b of behaviours) {
  lines.push(`${b.id}`);
}
lines.push("");

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${behaviours.length} behaviours → ${jsonPath}`);
console.log(`📋 List → ${txtPath}`);
