export type UserProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  age: number | null;
  gender: string | null;
  height_cm: number | null;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  goal: string | null;
  activity_level: string | null;
  training_type: string | null;
  main_focus: string | null;
  workouts_per_week: number | null;
  calorie_goal: number | null;
  protein_goal: number | null;
  carb_goal: number | null;
  fat_goal: number | null;
  water_goal_ml: number | null;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
};

export type FoodEntry = {
  id: string;
  user_id: string;
  date: string;
  meal_type: string | null;
  food_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  created_at: string;
};

export type SavedMeal = {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  is_favorite: boolean;
  created_at: string;
};

export type WaterEntry = {
  id: string;
  user_id: string;
  date: string;
  amount_ml: number;
  created_at: string;
};

export type Workout = {
  id: string;
  user_id: string;
  name: string | null;
  date: string;
  completed: boolean;
  notes: string | null;
  created_at: string;
};

export type WeightEntry = {
  id: string;
  user_id: string;
  date: string;
  weight_kg: number;
  created_at: string;
};

export type OnboardingData = {
  full_name: string;
  age: number;
  gender: string;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg?: number;
  goal: string;
  activity_level: string;
  training_type: string;
  main_focus: string;
  workouts_per_week: number;
  water_goal_ml: number;
  calorie_goal: number;
  protein_goal: number;
  carb_goal: number;
  fat_goal: number;
};

export type DailyTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water_ml: number;
  workout_completed: boolean;
};
