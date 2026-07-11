export type SavedMeal = {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  is_favorite: number;
  created_at: string;
};

export type FoodLogEntry = {
  id: number;
  saved_meal_id: number | null;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  meal_type: string | null;
  logged_at: string;
  log_date: string;
  source: "saved_meal" | "manual" | "database" | "barcode" | "photo_estimate";
  quantity_grams: number | null;
  barcode: string | null;
};

export type Workout = {
  id: number;
  log_date: string;
  started_at: string;
  completed_at: string | null;
  is_completed: number;
  notes: string | null;
};

export type WorkoutExercise = {
  id: number;
  workout_id: number;
  exercise_name: string;
  sets: number | null;
  reps: number | null;
  weight: number | null;
  notes: string | null;
  sort_order: number;
};

export type Goals = {
  id: 1;
  calorie_target: number;
  protein_target: number;
  carb_target: number;
  fat_target: number;
  water_target_ml: number;
  workout_target_per_week: number;
};

export type DailySummary = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water_ml: number;
  has_completed_workout: boolean;
};

export type FoodCacheEntry = {
  id: number;
  barcode: string | null;
  name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  source: "openfoodfacts" | "photo_estimate";
  cached_at: string;
};

export type DayMetrics = {
  date: string;
  calories: number;
  protein: number;
  water_ml: number;
};

export type ProgressStats = {
  currentWeight: number | null;
  weightTrend: { log_date: string; weight: number }[];
  sevenDayAvgWeight: number | null;
  weightChangeThisWeek: number | null;
  avgCalories: number;
  avgProtein: number;
  avgWaterMl: number;
  gymSessions: number;
  workoutTarget: number;
};

export type PreviousExercisePerformance = {
  exercise_name: string;
  sets: number | null;
  reps: number | null;
  weight: number | null;
};

export type Gender = "male" | "female" | "other";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type GoalType = "lose" | "maintain" | "gain";

export type Profile = {
  id: 1;
  age: number;
  gender: Gender;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
  training_days_per_week: number;
  goal_type: GoalType;
  updated_at: string;
};

export type ProfileInput = Omit<Profile, "id" | "updated_at">;
