export type Gender = "male" | "female" | "other";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type GoalType = "lose" | "maintain" | "gain";

export type TdeeInput = {
  age: number;
  gender: Gender;
  height_cm: number;
  weight_kg: number;
  activity_level: ActivityLevel;
  goal_type: GoalType;
};

export type MacroTargets = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (little or no exercise)",
  light: "Light (1–2 days/week)",
  moderate: "Moderate (3–4 days/week)",
  active: "Active (5–6 days/week)",
  very_active: "Very active (7 days/week)",
};

export const suggestActivityLevel = (trainingDaysPerWeek: number): ActivityLevel => {
  const days = Math.max(0, Math.min(7, Math.round(trainingDaysPerWeek)));
  if (days <= 0) return "sedentary";
  if (days <= 2) return "light";
  if (days <= 4) return "moderate";
  if (days <= 6) return "active";
  return "very_active";
};

export const calculateBmr = (input: TdeeInput): number => {
  const { weight_kg, height_cm, age, gender } = input;
  const base = 10 * weight_kg + 6.25 * height_cm - 5 * age;

  if (gender === "male") return base + 5;
  if (gender === "female") return base - 161;
  return base - 78;
};

export const calculateTdee = (input: TdeeInput): number => {
  const bmr = calculateBmr(input);
  return bmr * ACTIVITY_MULTIPLIERS[input.activity_level];
};

export const calculateMacroTargets = (input: TdeeInput): MacroTargets => {
  const tdee = calculateTdee(input);
  let calories = tdee;

  if (input.goal_type === "lose") calories = tdee - 500;
  else if (input.goal_type === "gain") calories = tdee + 300;

  calories = Math.round(calories);
  const protein = Math.round(2.0 * input.weight_kg);
  const fat = Math.round((calories * 0.25) / 9);
  const carbCalories = calories - protein * 4 - fat * 9;
  const carbs = Math.round(Math.max(0, carbCalories) / 4);

  return { calories, protein, carbs, fat };
};
