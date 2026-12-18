import type { BehaviourDefinition } from "../../BehaviourTypes";
import { gesture, idle, sequence } from "./helpers";

export const EMOTION_BEHAVIOURS: BehaviourDefinition[] = [
  // ── Idle loops ──────────────────────────────────────────
  idle("emotion_happy_idle", "Happy idle", "Happy_Idle_Level_1"),
  idle("emotion_sad_idle", "Sad idle", "Very_Sad_Idle"),
  idle("emotion_mild_sad_idle", "Mild sad idle", "Mild_Sad_Idle_1"),
  idle("emotion_angry_idle", "Angry idle", "Frustrated_Idle"),
  idle(
    "emotion_extremely_frustrated_idle",
    "Extremely frustrated",
    "Extremely_Frustrated_Idle",
  ),
  idle("emotion_bored_idle", "Bored idle", "Bored_Idle"),

  // ── One-shot emotional reactions ────────────────────────
  gesture("emotion_laugh", "Laugh", "Laughing"),
  gesture("emotion_sitting_laugh", "Sitting laugh", "Sitting_And_Laughing"),
  gesture("emotion_cry", "Cry", "Crying"),
  gesture("emotion_sigh_relief", "Relieved sigh", "Relieved_Sigh"),
  gesture("emotion_defeated_1", "Defeated", "Defeated_1"),
  gesture("emotion_defeated_2", "Defeated (2)", "Defeated_2"),
  gesture("emotion_disappointed", "Disappointed", "Disappointed"),
  gesture(
    "emotion_disappointed_head_shake",
    "Disappointed head shake",
    "Disappointed_Head_Shake",
  ),
  gesture("emotion_terrified", "Terrified", "Terrified_Reaction"),
  gesture("emotion_bashful", "Bashful", "Bashful_Gesture"),

  // ── Anger / frustration ────────────────────────────────
  gesture(
    "emotion_angry_fist_shake",
    "Angry fist shake",
    "Angry_Fist_Shaking_Inward",
  ),
  gesture("emotion_angry_fist_bang", "Angry fist bang", "Angry_Fist_Banging"),
  gesture("emotion_angry_fist_slam", "Angry fist slam", "Angry_Fist_Slam"),
  gesture(
    "emotion_angry_point",
    "Angry point at viewer",
    "Angry_Pointing_Finger_At_Viewer",
  ),
  gesture("emotion_frustrated_roar", "Furious roar", "Standing_Furious_Roar"),
  gesture("emotion_battle_roar", "Battle roar", "Standing_Loud_Battle_Roar"),
  gesture(
    "emotion_yell_frustration",
    "Yell in frustration",
    "Yelling_In_Frustration",
  ),
  gesture("emotion_yell_force", "Yell with force", "Yelling_With_Force"),
  gesture(
    "emotion_chest_thump",
    "Chest thumping",
    "Standing_Aggressive_Chest_Thumping",
  ),
  gesture(
    "emotion_threaten_furious",
    "Threatening (furious)",
    "Threatening_Gesture_Furious",
  ),
  gesture(
    "emotion_threaten_smooth",
    "Threatening (smooth)",
    "Threatening_Gesture_Smooth",
  ),
  gesture(
    "emotion_angry_rod_stance",
    "Angry stance with rod",
    "Angry_Stance_Holding_Rod",
  ),
  gesture(
    "emotion_angry_crossed_arms",
    "Angry stance crossed arms",
    "Angry_Stance_With_Crossed_Arms",
  ),

  // ── Happiness ───────────────────────────────────────────
  gesture("emotion_cheer", "Cheer", "Both_Arms_Cheering"),
  gesture("emotion_jump_hooray", "Jump hooray", "Jumping_Hooray"),
  gesture("emotion_excited_jump", "Excited small jumps", "Excited_Small_Jumps"),
  gesture(
    "emotion_excited_yes",
    "Extremely excited yes",
    "Extremely_Excited_Yes_Gesture",
  ),
  gesture("emotion_peace_sign", "Peace sign", "Peace_Sign_Celebration"),
  gesture(
    "emotion_double_index_point",
    "Double index celebration",
    "Double_Index_Finger_Celebration",
  ),
  gesture("emotion_clap_standing", "Clap", "Standing_Clapping"),
  gesture("emotion_clap_standing_4", "Clap (4)", "Standing_Clapping_4"),
  gesture("emotion_fist_pump", "Fist pump", "Standing_Fist_Pump_1"),
  gesture("emotion_yes_fist_pump", "Yes fist pump", "Standing_Yes_Fist_Pump"),

  // ── Confidence / attitude ───────────────────────────────
  gesture("emotion_cocky", "Cocky confident", "Cocky_Confident_Gesture"),
  gesture("emotion_loser", "Loser gesture", "Loser_Gesture"),
  gesture("emotion_whatever", "Whatever gesture", "Whatever_Gesture"),
  gesture("emotion_crazy", "Crazy gesture", "Crazy_Gesture"),

  // ── Multi-clip sequences ────────────────────────────────
  sequence("emotion_cheer_clap", "Cheer then clap", [
    "Both_Arms_Cheering",
    "Standing_Clapping",
  ]),
  sequence("emotion_laugh_clap", "Laugh then clap", [
    "Laughing",
    "Standing_Clapping",
  ]),
  sequence("emotion_angry_sequence", "Fist shake then yell", [
    "Angry_Fist_Shaking_Inward",
    "Yelling_With_Force",
  ]),
  sequence("emotion_sad_cry", "Sad then cry", ["Mild_Sad_Idle_1", "Crying"]),
];
