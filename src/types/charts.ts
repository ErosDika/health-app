export type DailyChartPoint = {
  date: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water_ml: number;
};

export type WeightChartPoint = {
  date: string;
  label: string;
  weight: number;
};

export type WeeklyWorkoutPoint = {
  week: string;
  label: string;
  workouts: number;
  goal: number;
};

export type MacroSplitPoint = {
  name: string;
  value: number;
  color: string;
};
