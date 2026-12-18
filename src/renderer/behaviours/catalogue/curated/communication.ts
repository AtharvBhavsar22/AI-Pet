import type { BehaviourDefinition } from "../../BehaviourTypes";
import { gesture, sequence } from "./helpers";

export const COMMUNICATION_BEHAVIOURS: BehaviourDefinition[] = [
  // ── Greetings ───────────────────────────────────────────
  gesture("comm_wave", "Wave hello", "Waving_Hello_1"),
  gesture("comm_wave_two_hands", "Two-handed wave", "Two_Handed_Waving_Hello"),
  gesture(
    "comm_wave_lean",
    "Leaning wave",
    "Leaning_Waving_Hello_With_Hand_On_Hip",
  ),
  gesture("comm_bow_formal", "Formal bow", "Formal_Head_Bow"),
  gesture("comm_bow_casual", "Casual bow", "Casual_Bow"),
  gesture("comm_salute", "Salute", "Salute"),
  gesture(
    "comm_handshake_friendly",
    "Friendly handshake",
    "Friendly_Handshake",
  ),
  gesture("comm_handshake_formal", "Formal handshake", "Formal_Handshake"),
  gesture(
    "comm_gratitude",
    "Express gratitude",
    "Expressing_Gratitude_Gesture",
  ),
  gesture("comm_blow_kiss", "Blow a kiss", "Blowing_A_Kiss"),
  gesture("comm_beckoning", "Beckoning", "Beckoning_Someone_To_Come_Here"),

  // ── Nods / agreement ────────────────────────────────────
  gesture(
    "comm_nod_ack",
    "Acknowledge with nod",
    "Acknowledging_With_Head_Nod",
  ),
  gesture("comm_nod_agree", "Agree with nod", "Agreeing_With_Head_Nod"),
  gesture(
    "comm_nod_agree_casual",
    "Agree casually",
    "Agreeing_Casually_With_Gesture",
  ),
  gesture(
    "comm_nod_agree_long",
    "Long agreeing nod",
    "Agreeing_With_Long_Head_Nod",
  ),
  gesture(
    "comm_nod_agree_strong",
    "Strong agreeing nod",
    "Agreeing_With_Strong_Head_Nod",
  ),
  gesture("comm_nod_sarcastic", "Sarcastic nod", "Sarcastic_Head_Nod"),
  gesture("comm_nod_thoughtful", "Thoughtful nod", "Thoughtful_Head_Nod"),

  // ── Disagreement ────────────────────────────────────────
  gesture("comm_shake_no", "Shake head no", "Shaking_Head_No"),
  gesture(
    "comm_no_finger",
    "No with index finger",
    "Saying_No_With_Index_Finger",
  ),
  gesture("comm_rejection", "Rejection gesture", "Rejection_Gesture"),

  // ── Uncertainty / thinking ──────────────────────────────
  gesture(
    "comm_uncertain_gesture",
    "Uncertainty (gesture)",
    "Expressing_Uncertainty_With_Head_Gesture",
  ),
  gesture(
    "comm_uncertain_movement",
    "Uncertainty (movement)",
    "Expressing_Uncertainty_With_Head_Movement",
  ),
  gesture("comm_thinking", "Thinking", "Thinking_Gesture"),

  // ── Talking ─────────────────────────────────────────────
  gesture(
    "comm_talk_open",
    "Talk with open hands",
    "Talking_With_Both_Hands_Open_Gestures",
  ),
  gesture(
    "comm_talk_one_hand",
    "Talk with one hand",
    "Talking_With_One_Hand_Gestures",
  ),
  gesture("comm_argue_1", "Argue 1", "Talking_With_Simple_Arguing_Gestures_1"),
  gesture("comm_argue_2", "Argue 2", "Talking_With_Simple_Arguing_Gestures_2"),
  gesture("comm_argue_3", "Argue 3", "Talking_With_Simple_Arguing_Gestures_3"),
  gesture("comm_whisper", "Whisper a secret", "Whispering_A_Secret"),

  // ── Pointing / dismissal ────────────────────────────────
  gesture(
    "comm_point_viewer",
    "Point at viewer",
    "Standing_And_Pointing_At_Viewer",
  ),
  gesture(
    "comm_point_casual",
    "Casually point",
    "Casually_Standing_And_Pointing_At_Viewer",
  ),
  gesture(
    "comm_point_thumb_back",
    "Point backward with thumb",
    "Pointing_Backward_With_Thumb",
  ),
  gesture(
    "comm_dismiss_casual",
    "Casually dismiss",
    "Casually_Dismissing_Someone_With_Gesture",
  ),
  gesture("comm_dismiss", "Dismiss", "Dismissing_Someone_With_Gesture"),

  // ── Taunting ────────────────────────────────────────────
  gesture("comm_taunt_come_on", "Taunt come on", "Taunting_Come_On_Gesture"),
  gesture("comm_taunt_watch", "Taunt watch", "Taunting_Pointing_At_Watch"),
  gesture(
    "comm_taunt_self_praise",
    "Taunt self praise",
    "Taunting_Self_Praise",
  ),
  gesture(
    "comm_taunt_butt_slap",
    "Taunt butt slap",
    "Taunting_Butt_Slap_Gesture",
  ),

  // ── Multi-step ──────────────────────────────────────────
  sequence("comm_wave_nod", "Wave then nod", [
    "Waving_Hello_1",
    "Acknowledging_With_Head_Nod",
  ]),
  sequence("comm_nod_agree_seq", "Acknowledge then agree", [
    "Acknowledging_With_Head_Nod",
    "Agreeing_With_Head_Nod",
  ]),
  sequence("comm_greet_talk", "Wave then talk", [
    "Waving_Hello_1",
    "Talking_With_Both_Hands_Open_Gestures",
  ]),
];
