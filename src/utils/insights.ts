import { DayMetrics } from "../types";

export type WeeklyReportInput = {
  days: DayMetrics[];
  calorieTarget: number;
  proteinTarget: number;
  waterTargetMl: number;
  workoutCount: number;
  workoutTarget: number;
  weightChangeKg: number | null;
};

const avg = (values: number[]) => (values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0);

export const generateWeeklyReport = (input: WeeklyReportInput): string[] => {
  const lines: string[] = ["Weekly Report", ""];
  const avgCalories = avg(input.days.map((d) => d.calories));
  const avgWaterMl = avg(input.days.map((d) => d.water_ml));
  const lowProteinDays = input.days.filter((d) => d.protein < input.proteinTarget).length;
  const calorieGap = avgCalories - input.calorieTarget;
  const caloriePct = input.calorieTarget > 0 ? Math.abs(calorieGap) / input.calorieTarget : 0;

  lines.push(`You trained ${input.workoutCount} time${input.workoutCount === 1 ? "" : "s"}.`);

  if (input.calorieTarget <= 0) {
    lines.push("No calorie target set.");
  } else if (caloriePct <= 0.05) {
    lines.push("Your average calories were close to target.");
  } else if (calorieGap > 0) {
    lines.push(`Your average calories were ${Math.round(calorieGap)} kcal above target.`);
  } else {
    lines.push(`Your average calories were ${Math.round(Math.abs(calorieGap))} kcal below target.`);
  }

  if (lowProteinDays === 0) {
    lines.push("Protein was on target every day.");
  } else {
    lines.push(`Protein was low on ${lowProteinDays} day${lowProteinDays === 1 ? "" : "s"}.`);
  }

  if (avgWaterMl >= input.waterTargetMl) {
    lines.push("Water intake was good.");
  } else {
    const shortfallL = ((input.waterTargetMl - avgWaterMl) / 1000).toFixed(1);
    lines.push(`Water intake averaged ${shortfallL}L below target.`);
  }

  if (input.weightChangeKg === null) {
    lines.push("Not enough weight data for a trend.");
  } else if (Math.abs(input.weightChangeKg) < 0.05) {
    lines.push("Weight was steady.");
  } else if (input.weightChangeKg < 0) {
    lines.push(`Weight decreased by ${Math.abs(input.weightChangeKg).toFixed(1)} kg.`);
  } else {
    lines.push(`Weight increased by ${input.weightChangeKg.toFixed(1)} kg.`);
  }

  const suggestions: string[] = [];
  if (input.workoutCount < input.workoutTarget) {
    suggestions.push(`Aim for ${input.workoutTarget} workouts next week (${input.workoutTarget - input.workoutCount} more).`);
  } else if (input.workoutCount >= input.workoutTarget) {
    suggestions.push("Keep the same training frequency next week.");
  }

  if (lowProteinDays > 0) {
    suggestions.push(`Try to hit at least ${Math.round(input.proteinTarget)}g protein daily.`);
  } else if (caloriePct <= 0.05) {
    suggestions.push("Keep the same calorie target next week.");
  } else if (calorieGap > 0) {
    suggestions.push(`Reduce daily calories by about ${Math.round(calorieGap)} kcal.`);
  } else {
    suggestions.push(`Add about ${Math.round(Math.abs(calorieGap))} kcal per day to reach target.`);
  }

  if (avgWaterMl < input.waterTargetMl) {
    suggestions.push(`Drink at least ${(input.waterTargetMl / 1000).toFixed(1)}L water daily.`);
  }

  lines.push("", "Suggestion:");
  for (const s of suggestions.slice(0, 2)) {
    lines.push(s);
  }

  return lines;
};
