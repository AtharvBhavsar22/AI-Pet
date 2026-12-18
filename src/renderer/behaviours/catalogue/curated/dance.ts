import type { BehaviourDefinition } from "../../BehaviourTypes";
import { gesture, sequence, sequenceNoSettle } from "./helpers";

export const DANCE_BEHAVIOURS: BehaviourDefinition[] = [
  // ── Hip hop ─────────────────────────────────────────────
  sequence("dance_hiphop", "Hip hop dance", [
    "Bboy_Hip_Hop_Move_1",
    "Bboy_Hip_Hop_Move_2",
  ]),
  sequence("dance_bboy_uprock", "Bboy uprock", [
    "Bboy_Uprock_01_Start",
    "Bboy_Uprock_02_Main",
  ]),

  // ── Breakdance uprock ───────────────────────────────────
  sequence("dance_uprock", "Breakdance uprock", [
    "Breakdance_Uprock_01_Start",
    "Breakdance_Uprock_02_Middle",
    "Breakdance_Uprock_03_End",
  ]),
  sequence("dance_uprock_ready", "Uprock ready", [
    "Breakdance_Ready_1",
    "Breakdance_Uprock_01_Start",
  ]),

  // ── Breakdance footwork ─────────────────────────────────
  sequence("dance_footwork", "Breakdance footwork", [
    "Breakdance_Footwork_1",
    "Breakdance_Footwork_2",
    "Breakdance_Footwork_3",
  ]),
  sequence("dance_footwork_to_freeze", "Footwork to freeze", [
    "Breakdance_Footwork_1",
    "Breakdance_Footwork_To_Freeze",
    "Breakdance_Freeze_1",
  ]),
  sequence("dance_footwork_to_idle", "Footwork to idle", [
    "Breakdance_Footwork_To_Idle",
  ]),

  // ── Breakdance flair ────────────────────────────────────
  sequence("dance_flair", "Breakdance flair", [
    "Breakdance_Flair_1",
    "Breakdance_Flair_2",
    "Breakdance_Flair_3",
  ]),

  // ── Freezes ─────────────────────────────────────────────
  sequence("dance_freeze", "Breakdance freeze", [
    "Breakdance_Freeze_1",
    "Breakdance_Freeze_2",
  ]),
  gesture("dance_freeze_single", "Freeze", "Breakdance_Freeze_1"),

  // ── Brooklyn uprock ─────────────────────────────────────
  sequence("dance_brooklyn_full", "Brooklyn uprock full", [
    "Brooklyn_Uprock_Dance_1",
    "Brooklyn_Uprock_Dance_2",
    "Brooklyn_Uprock_Dance_3",
    "Brooklyn_Uprock_Dance_4",
    "Brooklyn_Uprock_Dance_5",
  ]),
  sequence("dance_brooklyn_short", "Brooklyn uprock short", [
    "Brooklyn_Uprock_Dance_1",
    "Brooklyn_Uprock_Dance_2",
    "Brooklyn_Uprock_Dance_3",
  ]),

  // ── Simple dances ───────────────────────────────────────
  gesture("dance_butterfly", "Butterfly twirl", "Butterfly_Twirl"),
  gesture(
    "dance_excited_pointing",
    "Excited dancing",
    "Excited_Dancing_And_Pointing_With_Both_Index_Fingers",
  ),
];
