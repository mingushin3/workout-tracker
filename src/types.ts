export type ExerciseName =
  | "스쿼트"
  | "턱걸이"
  | "데드리프트"
  | "벤치프레스"
  | "인클라인벤치프레스"
  | "딥스"
  | "밀리터리프레스"
  | "사이드레터럴레이즈"
  | "AB슬라이드";

export const EXERCISE_NAMES: ExerciseName[] = [
  "스쿼트",
  "턱걸이",
  "데드리프트",
  "벤치프레스",
  "인클라인벤치프레스",
  "딥스",
  "밀리터리프레스",
  "사이드레터럴레이즈",
  "AB슬라이드",
];

// Bodyweight exercises where reps matter more than weight
export const BODYWEIGHT_EXERCISES: ExerciseName[] = ["턱걸이", "딥스", "AB슬라이드"];

export interface SetDetail {
  weight: number;
  reps: number;
}

export interface ExerciseLog {
  name: ExerciseName;
  sets: SetDetail[];
  totalVolume: number;
}

export interface WorkoutSession {
  id: string;
  date: string; // "YYYY-MM-DD"
  didWorkout: boolean;
  exercises: ExerciseLog[];
  note?: string;
}
