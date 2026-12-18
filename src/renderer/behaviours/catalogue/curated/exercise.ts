import type { BehaviourDefinition } from "../../BehaviourTypes";
import { gesture, idle, sequence } from "./helpers";

export const EXERCISE_BEHAVIOURS: BehaviourDefinition[] = [
  // ── Full sequences ──────────────────────────────────────
  sequence("exercise_pushups", "Push ups", [
    "Push_Up_01_Get_Down",
    "Push_Up_02_Exercise",
    "Push_Up_03_Return_To_Standing",
  ]),
  sequence("exercise_jumping_jacks", "Jumping jacks", [
    "Jumping_Jacks_01_Start",
    "Jumping_Jacks_02_Exercise",
    "Jumping_Jacks_03_Stop",
  ]),
  sequence("exercise_plank", "Plank", [
    "Plank_01_Start",
    "Plank_02_Hold",
    "Plank_03_End",
  ]),
  sequence("exercise_sit_ups", "Sit ups", [
    "Sit_Up_01_Get_Down",
    "Sit_Up_02_Exercise",
    "Sit_Up_03_Return_To_Standing",
  ]),
  sequence("exercise_burpee", "Burpee", [
    "Burpee_01_Starting_Position",
    "Burpee_02_Exercise",
    "Burpee_03_Finishing_Position",
  ]),
  sequence("exercise_squat", "Overhead squat", [
    "Overhead_Squat_01_Start",
    "Overhead_Squat_02_Exercise",
    "Overhead_Squat_03_End",
  ]),
  sequence("exercise_snatch", "Barbell snatch", [
    "Barbell_Snatch_01_Start",
    "Barbell_Snatch_02_Middle",
    "Barbell_Snatch_03_End",
  ]),
  sequence("exercise_sumo_pull", "Sumo high pull", [
    "Sumo_High_Pull_01_Start",
    "Sumo_High_Pull_02_Middle",
    "Sumo_High_Pull_03_End",
  ]),

  // ── Single-clip exercises ───────────────────────────────
  gesture("exercise_warmup", "Warm up", "Warming_Up"),
  gesture("exercise_bicep_curl", "Bicep curl", "Bicep_Curl"),
  gesture(
    "exercise_shoulder_squat",
    "Shoulder squat",
    "Barbell_Shoulder_Squat_Exercise",
  ),
  gesture(
    "exercise_dumbbell_raises",
    "Dumbbell front raises",
    "Dumbbell_Front_Raises",
  ),
  gesture("exercise_bicycle_crunch", "Bicycle crunch", "Bicycle_Crunch"),
  gesture("exercise_circle_crunch", "Circle crunch", "Circle_Crunch"),
  gesture(
    "exercise_explosive_pushup",
    "Explosive push up",
    "Explosive_Push_Up",
  ),
  gesture("exercise_clean_jerk", "Clean and jerk", "Clean_And_Jerk"),
  gesture("exercise_squat_bent", "Squat (bent arms)", "Squat_Bent_Arms_2"),
  gesture(
    "exercise_squat_hands_up",
    "Squat (hands raised)",
    "Squat_Hands_Raised_1",
  ),
  gesture("exercise_neck_stretch", "Neck stretch", "Neck_Stretching"),
  gesture("exercise_elbow_stretch", "Elbow stretch", "Elbow_Stretching"),
  gesture(
    "exercise_boxing_speed_bag",
    "Boxing speed bag",
    "Boxing_Speed_Bag_Training",
  ),
];
