import fs from "node:fs";
import path from "node:path";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────

const PACK_NAME = "Combat_behaviour";
const CATEGORY = "combat";
const STATE = "standing";
const IDLE_CLIP = "Standing_Idle_Breathing";

const FACE = "front";
const MOTION = "still";
const ROTATION = 0;

const APPEAR_X = [-13, -10, -5, 0, 5, 10, 13];

// ─────────────────────────────────────────────────────────────
// Clip catalogue — grouped by subCategory / group
// ─────────────────────────────────────────────────────────────

const GROUPS = [
  // ─── weapon: one-handed ───
  {
    subCategory: "weapon_one_hand",
    group: "combat_weapon_one_hand",
    clips: [
      "One_Hand_Club_Fighting",
      "One_Hand_Sword_Fighting",
      "Sword_Fighting",
      "One_Hand_Sword_Death",
    ],
  },
  // ─── weapon: two-handed ───
  {
    subCategory: "weapon_two_hand",
    group: "combat_weapon_two_hand",
    clips: [
      "Two_Hand_Club_Fighting",
      "Two_Hand_Sword_Fighting",
      "Two_Hand_Sword_Death",
    ],
  },
  // ─── weapon: draw / sheath ───
  {
    subCategory: "weapon_draw",
    group: "combat_weapon_draw",
    clips: [
      "Drawing_Sword",
      "Drawing_Great_Sword_From_Back_Start",
      "Drawing_Great_Sword_From_Back_End",
      "Sheathing_Sword_Inward",
      "Sheathing_Sword_Outward",
    ],
  },
  // ─── weapon: attack ───
  {
    subCategory: "weapon_attack",
    group: "combat_weapon_attack",
    clips: [
      "Thrust_Slash",
      "Heavy_Weapon_Swing",
      "Bayonet_Stabbing",
      "Upward_Thrust_Strike",
      "Stabbing_1",
      "Stabbing_2",
      "Stabbing_3",
    ],
  },
  // ─── weapon: dual ───
  {
    subCategory: "weapon_dual",
    group: "combat_weapon_dual",
    clips: ["Double_Dagger_Stabbing", "Dual_Weapon_Fighting_Combo"],
  },
  // ─── block ───
  {
    subCategory: "block",
    group: "combat_block",
    clips: [
      "Blocking",
      "Blocking_1",
      "Blocking_2",
      "Blocking_Counterattack",
      "Body_Defense_Block",
      "Center_Block_1",
      "Center_Block_2",
      "Inward_Block",
      "Outward_Block",
      "Left_Block_1",
      "Left_Block_2",
      "Right_Block_1",
      "Right_Block_2",
    ],
  },
  // ─── dodge ───
  {
    subCategory: "dodge",
    group: "combat_dodge",
    clips: [
      "Dodging_1",
      "Dodging_2",
      "Dodging_3",
      "Backward_Dodge",
      "Right_Side_Dodge",
      "Cross_Jump",
      "Rotating_Cross_Jump",
    ],
  },
  // ─── grappling / takedown ───
  {
    subCategory: "grapple",
    group: "combat_grapple",
    clips: [
      "Grab_And_Slam",
      "Hell_Slammer_Combo_1",
      "Hell_Slammer_Combo_2",
      "Shoulder_Impact_And_Fall",
      "Smashing_Attack",
      "Leg_Sweep_And_Fall",
      "Double_Leg_Takedown_Attacker_1",
      "Double_Leg_Takedown_Attacker_2",
      "Double_Leg_Takedown_Victim_1",
      "Double_Leg_Takedown_Victim_2",
    ],
  },
  // ─── punches ───
  {
    subCategory: "punch",
    group: "combat_punch",
    clips: [
      "Punch_Combo_1",
      "Punch_Combo_2",
      "Cross_Punch",
      "Hook_Punch_1",
      "Hook_Punch_2",
      "Hook_Punch_3",
      "Hook_Punch_4",
      "Hook_Punch_5",
      "Hook_Punch_6",
      "Hook_Punch_7",
      "Right_Hook_Punch",
      "Jab_Cross_1",
      "Jab_Cross_2",
      "Jab_Cross_3",
      "Lead_Jab_1",
      "Lead_Jab_2",
      "Lead_Jab_3",
      "Lead_Jab_4",
      "Lead_Jab_5",
      "Lead_Jab_6",
      "Body_Jab_Cross_1",
      "Body_Jab_Cross_2",
      "Body_Jab_Cross_3",
      "Uppercut_Punch",
      "Four_Punch_Combo",
      "Punching_1",
      "Punching_2",
      "Punching_3",
      "Punching_4",
      "Punching_Bag_Workout",
      "Fist_Fighting_Combo_1",
      "Fist_Fighting_Combo_2",
    ],
  },
  // ─── elbow ───
  {
    subCategory: "elbow",
    group: "combat_elbow",
    clips: [
      "Elbow_Strike",
      "Elbow_Punch_Combo",
      "Elbow_To_Uppercut_Combo",
      "Jab_To_Elbow_Combo",
      "Punch_To_Elbow_Combo",
      "Uppercut_To_Jab_Combo",
      "Knee_Strikes_To_Uppercut_Combo",
    ],
  },
  // ─── knee ───
  {
    subCategory: "knee",
    group: "combat_knee",
    clips: ["Knee_Strike", "Lead_Knee_Kick", "Flying_Knee_To_Punch_Combo"],
  },
  // ─── head / body ───
  {
    subCategory: "body_strike",
    group: "combat_body_strike",
    clips: ["Headbutt_Strike", "Stomach_Impact"],
  },
  // ─── kicks (generic) ───
  {
    subCategory: "kick",
    group: "combat_kick",
    clips: [
      "Drop_Kick",
      "Flip_Kick_1",
      "Flip_Kick_2",
      "Flying_Bicycle_Kick",
      "Flying_Kick",
      "Hurricane_Kick",
      "Inside_Crescent_Kick",
      "Roundhouse_Kick_1",
      "Roundhouse_Kick_2",
      "Side_Kick",
      "Spinning_Flip_Kick",
      "Kicking_1",
      "Kicking_2",
      "Kicking_3",
      "Kicking_4",
      "Kicking_5",
      "Kicking_6",
      "Kicking_7",
      "Kicking_8",
      "Kicking_9",
      "Kicking_10",
      "Kicking_11",
    ],
  },
  // ─── groin kick ───
  {
    subCategory: "kick_groin",
    group: "combat_kick_groin",
    clips: ["Groin_Kick_1", "Groin_Kick_2", "Groin_Kick_3", "Groin_Kick_4"],
  },
  // ─── leg sweep ───
  {
    subCategory: "sweep",
    group: "combat_sweep",
    clips: [
      "Leg_Sweep_1",
      "Leg_Sweep_2",
      "Leg_Sweep_3",
      "Leg_Sweep_4",
      "Leg_Sweep_5",
    ],
  },
  // ─── MMA ───
  {
    subCategory: "mma",
    group: "combat_mma",
    clips: [
      "MMA_Combat_Stance",
      "MMA_Kick_1",
      "MMA_Kick_2",
      "MMA_Kick_3",
      "MMA_Kick_4",
      "MMA_Kick_5",
      "MMA_Kick_6",
    ],
  },
  // ─── Capoeira: combos ───
  {
    subCategory: "capoeira_combo",
    group: "combat_capoeira_combo",
    clips: [
      "Capoeira_Fighting_Combo_1",
      "Capoeira_Fighting_Combo_2",
      "Capoeira_Fighting_Combo_3",
    ],
  },
  // ─── Capoeira: kicks ───
  {
    subCategory: "capoeira_kick",
    group: "combat_capoeira_kick",
    clips: [
      "Chapa_Front_Kick",
      "Chapa_Rotating_Kick",
      "Chapeu_De_Couro_Kick",
      "Capoeira_Martelo_Kick_1",
      "Capoeira_Martelo_Kick_2",
      "Capoeira_Martelo_From_Ground",
      "Capoeira_Martelo_From_Ground_No_Hands",
      "Capoeira_Meia_Lua_De_Compasso",
      "Capoeira_Meia_Lua_De_Compasso_Backward",
      "Capoeira_Meia_Lua_De_Frente",
      "Capoeira_Ponteira_Kick",
      "Capoeira_Queixada_Kick_1",
      "Capoeira_Queixada_Kick_2",
      "Capoeira_Rasteira_Sweep_1",
      "Capoeira_Rasteira_Sweep_2",
      "Armada_Kick",
      "Armada_Kick_To_Esquiva",
    ],
  },
  // ─── Capoeira: movement ───
  {
    subCategory: "capoeira_move",
    group: "combat_capoeira_move",
    clips: [
      "Capoeira_Dodge_1",
      "Capoeira_Dodge_2",
      "Capoeira_Dodge_3",
      "Capoeira_Dodge_4",
      "Capoeira_Dodge_5",
      "Capoeira_Ginga_Backward",
      "Capoeira_Ginga_Forward",
      "Capoeira_Ginga_Sideways_1",
      "Capoeira_Ginga_Sideways_2",
      "Capoeira_Ginga_Sideways_To_Au",
      "Capoeira_Ginga_Variation_1",
      "Capoeira_Ginga_Variation_2",
      "Capoeira_Ginga_Variation_3",
      "Capoeira_Macaco_Side_Flip",
    ],
  },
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

function combatSteps(clip) {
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
const manifest = [];
const seen = new Set();
const duplicates = [];

for (const g of GROUPS) {
  for (const clip of g.clips) {
    if (seen.has(clip)) {
      duplicates.push(clip);
      continue;
    }
    seen.add(clip);

    const common = {
      state: STATE,
      category: CATEGORY,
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
      state: STATE,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: ROTATION,
      source: "at_position",
      steps: combatSteps(clip),
    });

    const appearId = buildId({ variant: "appear", ...common });
    behaviours.push({
      id: appearId,
      name: buildName({ variant: "appear", ...common }),
      state: STATE,
      category: CATEGORY,
      subCategory: g.subCategory,
      group: g.group,
      face: FACE,
      motion: MOTION,
      rotation: ROTATION,
      source: "appear_random",
      steps: [
        { type: "teleport_random", xs: APPEAR_X, y: 0, z: 0 },
        ...combatSteps(clip),
      ],
    });

    manifest.push({
      state: STATE,
      subCategory: g.subCategory,
      group: g.group,
      clip,
      face: FACE,
      motion: MOTION,
      rotation: ROTATION,
      settle: IDLE_CLIP,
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

const totalClips = manifest.length;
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

const subCounts = {};
for (const b of behaviours)
  subCounts[b.subCategory] = (subCounts[b.subCategory] ?? 0) + 1;

const clipCountBySub = {};
for (const m of manifest)
  clipCountBySub[m.subCategory] = (clipCountBySub[m.subCategory] ?? 0) + 1;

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
lines.push(`# MOTION      : still (in place)`);
lines.push(`# ROTATION    : ${ROTATION}°`);
lines.push(
  `# VARIANT     : at (no teleport) | appear (teleport_random xs ${JSON.stringify(APPEAR_X)})`,
);
lines.push(`# SOURCE      : at_position | appear_random`);
lines.push(`# SETTLE CLIPS: standing → ${IDLE_CLIP}`);
lines.push(`# DUPLICATES  : ${duplicates.length} skipped`);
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
      `  state=${m.state} | category=${CATEGORY} | subCategory=${m.subCategory}`,
    );
    lines.push(
      "═══════════════════════════════════════════════════════════════",
    );
    lines.push("");
    lastGroup = m.group;
  }

  lines.push(`  CLIP: ${m.clip}`);
  lines.push(`    animation : ${m.clip}`);
  lines.push(`    state     : ${m.state}`);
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
lines.push("  By state:");
for (const s of Object.keys(stateCounts))
  lines.push(`    ${s.padEnd(10)} ${stateCounts[s]}`);
lines.push("");
lines.push("  By face:");
for (const f of Object.keys(faceCounts))
  lines.push(`    ${f.padEnd(10)} ${faceCounts[f]}`);
lines.push("");
lines.push("  By motion:");
for (const m of Object.keys(motionCounts))
  lines.push(`    ${m.padEnd(10)} ${motionCounts[m]}`);
lines.push("");
lines.push("  By subCategory (clips | behaviours):");
for (const s of Object.keys(subCounts)) {
  lines.push(
    `    ${s.padEnd(20)} ${String(clipCountBySub[s]).padStart(3)} clips | ${String(subCounts[s]).padStart(4)} behaviours`,
  );
}
lines.push("");
lines.push("  By group (behaviours):");
for (const g of Object.keys(groupCounts))
  lines.push(`    ${g.padEnd(28)} ${groupCounts[g]}`);
if (duplicates.length > 0) {
  lines.push("");
  lines.push(`  Skipped duplicates: ${duplicates.length}`);
  for (const d of duplicates) lines.push(`    ${d}`);
}

const txtPath = path.join(outDir, `${PACK_NAME}.txt`);
fs.writeFileSync(txtPath, lines.join("\n"));

console.log(`✅ Generated ${totalBehaviours} behaviours → ${jsonPath}`);
console.log(`📋 Detailed manifest → ${txtPath}`);
console.log(
  `   Faces: ${Object.keys(faceCounts).join(", ")} | Motion: ${Object.keys(motionCounts).join(", ")}`,
);
if (duplicates.length > 0)
  console.log(`   Skipped ${duplicates.length} duplicates`);
