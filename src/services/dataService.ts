import * as demo from "../lib/demoBackend";
import { supabase } from "../lib/supabase";
import { DailyTotals, FoodEntry, OnboardingData, SavedMeal, UserProfile, WaterEntry, WeightEntry, Workout } from "../types/app";
import { DailyChartPoint, WeeklyWorkoutPoint, WeightChartPoint } from "../types/charts";
import { getTodayDate } from "../utils/date";

const today = () => getTodayDate();

const dateRange = (days: number) => {
  const points: { date: string; label: string }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en", { weekday: "short" });
    points.push({ date, label });
  }
  return points;
};

const sumFood = (foods: FoodEntry[]) => ({
  calories: foods.reduce((s, f) => s + (f.calories ?? 0), 0),
  protein: foods.reduce((s, f) => s + Number(f.protein ?? 0), 0),
  carbs: foods.reduce((s, f) => s + Number(f.carbs ?? 0), 0),
  fat: foods.reduce((s, f) => s + Number(f.fat ?? 0), 0),
});

export const getDailyChartData = async (userId: string, days = 7): Promise<DailyChartPoint[]> => {
  if (!supabase) {
    return dateRange(days).map((d) => {
      const foods = demo.demoGetFood(userId, d.date);
      const waters = demo.demoGetWater(userId, d.date);
      const macros = sumFood(foods);
      return { ...d, ...macros, water_ml: waters.reduce((s, w) => s + w.amount_ml, 0) };
    });
  }

  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  const sinceStr = since.toISOString().slice(0, 10);

  const [foodRes, waterRes] = await Promise.all([
    supabase.from("food_entries").select("date, calories, protein, carbs, fat").eq("user_id", userId).gte("date", sinceStr),
    supabase.from("water_entries").select("date, amount_ml").eq("user_id", userId).gte("date", sinceStr),
  ]);

  const foods = foodRes.data ?? [];
  const waters = waterRes.data ?? [];
  const byDate = new Map<string, DailyChartPoint>();

  dateRange(days).forEach((d) => {
    byDate.set(d.date, { ...d, calories: 0, protein: 0, carbs: 0, fat: 0, water_ml: 0 });
  });

  foods.forEach((f) => {
    const row = byDate.get(f.date);
    if (!row) return;
    row.calories += f.calories ?? 0;
    row.protein += Number(f.protein ?? 0);
    row.carbs += Number(f.carbs ?? 0);
    row.fat += Number(f.fat ?? 0);
  });

  waters.forEach((w) => {
    const row = byDate.get(w.date);
    if (!row) return;
    row.water_ml += w.amount_ml ?? 0;
  });

  return Array.from(byDate.values());
};

export const getWeightChartData = async (userId: string, days = 30): Promise<WeightChartPoint[]> => {
  const entries = await getWeightEntries(userId, days);
  return entries.map((w) => ({
    date: w.date,
    label: new Date(w.date).toLocaleDateString("en", { month: "short", day: "numeric" }),
    weight: Number(w.weight_kg),
  }));
};

export const getWorkoutWeeklyChart = async (userId: string, weeks = 4, weeklyGoal = 3): Promise<WeeklyWorkoutPoint[]> => {
  const since = new Date();
  since.setDate(since.getDate() - weeks * 7);
  const sinceStr = since.toISOString().slice(0, 10);

  const data = !supabase
    ? demo.demoGetWorkouts(userId, 500).filter((w) => w.completed && w.date >= sinceStr)
    : (await supabase.from("workouts").select("date").eq("user_id", userId).eq("completed", true).gte("date", sinceStr)).data ?? [];

  const counts = new Map<string, number>();
  for (let i = weeks - 1; i >= 0; i--) {
    const end = new Date();
    end.setDate(end.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    const key = `W${weeks - i}`;
    counts.set(key, 0);
    data.forEach((w) => {
      const d = new Date(w.date);
      if (d >= start && d <= end) counts.set(key, (counts.get(key) ?? 0) + 1);
    });
  }

  return Array.from(counts.entries()).map(([week, workouts]) => ({
    week,
    label: week,
    workouts,
    goal: weeklyGoal,
  }));
};

export const macroSplitFromTotals = (protein: number, carbs: number, fat: number) => [
  { name: "Protein", value: Math.round(protein * 4), color: "#22C55E" },
  { name: "Carbs", value: Math.round(carbs * 4), color: "#3B82F6" },
  { name: "Fat", value: Math.round(fat * 9), color: "#A855F7" },
].filter((m) => m.value > 0);

export const updateProfile = async (userId: string, data: Partial<UserProfile>) => {
  if (!supabase) return demo.demoUpdateProfile(userId, data);
  const { error } = await supabase.from("profiles").update({ ...data, updated_at: new Date().toISOString() }).eq("id", userId);
  return { error: error?.message ?? null };
};

export const completeOnboarding = async (userId: string, data: OnboardingData) => {
  if (!supabase) return demo.demoCompleteOnboarding(userId, data);
  return updateProfile(userId, { ...data, onboarding_complete: true });
};

export const getDailyTotals = async (userId: string, date = today()): Promise<DailyTotals> => {
  if (!supabase) {
    const foods = demo.demoGetFood(userId, date);
    const waters = demo.demoGetWater(userId, date);
    const macros = sumFood(foods);
    const workoutDone = demo.demoGetWorkouts(userId).some((w) => w.date === date && w.completed);
    return { ...macros, water_ml: waters.reduce((s, w) => s + w.amount_ml, 0), workout_completed: workoutDone };
  }

  const [foodRes, waterRes, workoutRes] = await Promise.all([
    supabase.from("food_entries").select("calories, protein, carbs, fat").eq("user_id", userId).eq("date", date),
    supabase.from("water_entries").select("amount_ml").eq("user_id", userId).eq("date", date),
    supabase.from("workouts").select("id").eq("user_id", userId).eq("date", date).eq("completed", true),
  ]);

  const foods = foodRes.data ?? [];
  const waters = waterRes.data ?? [];

  return {
    calories: foods.reduce((s, f) => s + (f.calories ?? 0), 0),
    protein: foods.reduce((s, f) => s + Number(f.protein ?? 0), 0),
    carbs: foods.reduce((s, f) => s + Number(f.carbs ?? 0), 0),
    fat: foods.reduce((s, f) => s + Number(f.fat ?? 0), 0),
    water_ml: waters.reduce((s, w) => s + (w.amount_ml ?? 0), 0),
    workout_completed: (workoutRes.data?.length ?? 0) > 0,
  };
};

export const getFoodEntries = (userId: string, date = today()) => {
  if (!supabase) return Promise.resolve({ data: demo.demoGetFood(userId, date) });
  return supabase.from("food_entries").select("*").eq("user_id", userId).eq("date", date).order("created_at", { ascending: false });
};

export const addFoodEntry = async (userId: string, entry: Omit<FoodEntry, "id" | "user_id" | "created_at">) => {
  if (!supabase) return demo.demoAddFood(userId, entry);
  const { error } = await supabase.from("food_entries").insert({ ...entry, user_id: userId });
  return { error: error?.message ?? null };
};

export const deleteFoodEntry = async (id: string) => {
  if (!supabase) return demo.demoDeleteFood(id);
  await supabase.from("food_entries").delete().eq("id", id);
};

export const getSavedMeals = async (userId: string) => {
  if (!supabase) return demo.demoGetSavedMeals(userId);
  const { data } = await supabase.from("saved_meals").select("*").eq("user_id", userId).order("is_favorite", { ascending: false });
  return (data as SavedMeal[]) ?? [];
};

export const addSavedMeal = async (userId: string, meal: Omit<SavedMeal, "id" | "user_id" | "created_at">) => {
  if (!supabase) return demo.demoAddSavedMeal(userId, meal);
  const { error } = await supabase.from("saved_meals").insert({ ...meal, user_id: userId });
  return { error: error?.message ?? null };
};

export const logSavedMeal = async (userId: string, meal: SavedMeal, mealType?: string) =>
  addFoodEntry(userId, {
    date: today(),
    meal_type: mealType ?? null,
    food_name: meal.name,
    calories: meal.calories,
    protein: meal.protein,
    carbs: meal.carbs,
    fat: meal.fat,
  });

export const addWater = async (userId: string, amountMl: number, date = today()) => {
  if (!supabase) return demo.demoAddWater(userId, amountMl, date);
  const { error } = await supabase.from("water_entries").insert({ user_id: userId, date, amount_ml: amountMl });
  return { error: error?.message ?? null };
};

export const getWaterToday = async (userId: string, date = today()) => {
  if (!supabase) return demo.demoGetWater(userId, date);
  const { data } = await supabase.from("water_entries").select("*").eq("user_id", userId).eq("date", date).order("created_at");
  return (data as WaterEntry[]) ?? [];
};

export const getWorkouts = async (userId: string, limit = 10) => {
  if (!supabase) return demo.demoGetWorkouts(userId, limit);
  const { data } = await supabase.from("workouts").select("*").eq("user_id", userId).order("date", { ascending: false }).limit(limit);
  return (data as Workout[]) ?? [];
};

export const createWorkout = async (userId: string, name: string) => {
  if (!supabase) return demo.demoCreateWorkout(userId, name, today());
  const { data, error } = await supabase.from("workouts").insert({ user_id: userId, name, date: today() }).select("id").single();
  return { error: error?.message ?? null, id: data?.id ?? null };
};

export const completeWorkout = async (id: string) => {
  if (!supabase) return demo.demoCompleteWorkout(id);
  await supabase.from("workouts").update({ completed: true }).eq("id", id);
};

export const getWorkoutDetail = async (workoutId: string) => {
  if (!supabase) return demo.demoGetWorkoutDetail(workoutId);
  const { data: workout } = await supabase.from("workouts").select("*").eq("id", workoutId).single();
  const { data: exercises } = await supabase.from("workout_exercises").select("*").eq("workout_id", workoutId).order("order_index");
  if (!exercises?.length) return { workout, exercises: [] };

  const ids = exercises.map((e) => e.id);
  const { data: sets } = await supabase.from("workout_sets").select("*").in("exercise_id", ids).order("set_number");
  const setsByEx = new Map<string, typeof sets>();
  (sets ?? []).forEach((s) => {
    const arr = setsByEx.get(s.exercise_id) ?? [];
    arr.push(s);
    setsByEx.set(s.exercise_id, arr);
  });

  return {
    workout,
    exercises: exercises.map((e) => ({ ...e, sets: setsByEx.get(e.id) ?? [] })),
  };
};

export const addExercise = async (workoutId: string, name: string, orderIndex: number) => {
  if (!supabase) return demo.demoAddExercise(workoutId, name, orderIndex);
  const { data, error } = await supabase
    .from("workout_exercises")
    .insert({ workout_id: workoutId, exercise_name: name, order_index: orderIndex })
    .select("id")
    .single();
  return { id: data?.id ?? null, error: error?.message ?? null };
};

export const addSet = async (exerciseId: string, setNumber: number) => {
  if (!supabase) return demo.demoAddSet(exerciseId, setNumber);
  const { data } = await supabase
    .from("workout_sets")
    .insert({ exercise_id: exerciseId, set_number: setNumber, reps: 0, weight_kg: 0, completed: false })
    .select("id")
    .single();
  return { id: data?.id ?? null };
};

export const updateSet = async (id: string, fields: { reps?: number; weight_kg?: number; completed?: boolean }) => {
  if (!supabase) return demo.demoUpdateSet(id, fields);
  await supabase.from("workout_sets").update(fields).eq("id", id);
};

export const getWeeklyStats = async (userId: string) => {
  const since = new Date();
  since.setDate(since.getDate() - 7);
  const sinceStr = since.toISOString().slice(0, 10);

  if (!supabase) {
    const recentFoods = dateRange(7).flatMap((d) => demo.demoGetFood(userId, d.date)).filter((f) => f.date >= sinceStr);
    const days = new Set(recentFoods.map((f) => f.date)).size || 1;
    const workouts = demo.demoGetWorkouts(userId, 100).filter((w) => w.date >= sinceStr && w.completed).length;
    const weights = demo.demoGetWeights(userId, 7);
    const avgWeight = weights.length ? weights.reduce((s, w) => s + Number(w.weight_kg), 0) / weights.length : null;
    return {
      avgCalories: Math.round(recentFoods.reduce((s, f) => s + f.calories, 0) / days),
      avgProtein: Math.round(recentFoods.reduce((s, f) => s + Number(f.protein), 0) / days),
      workouts,
      avgWeight,
    };
  }

  const [foodRes, workoutRes, weightRes] = await Promise.all([
    supabase.from("food_entries").select("date, calories, protein").eq("user_id", userId).gte("date", sinceStr),
    supabase.from("workouts").select("id").eq("user_id", userId).gte("date", sinceStr).eq("completed", true),
    supabase.from("weight_entries").select("weight_kg").eq("user_id", userId).gte("date", sinceStr),
  ]);

  const foods = foodRes.data ?? [];
  const days = new Set(foods.map((f) => f.date)).size || 1;
  const avgCalories = Math.round(foods.reduce((s, f) => s + (f.calories ?? 0), 0) / days);
  const avgProtein = Math.round(foods.reduce((s, f) => s + Number(f.protein ?? 0), 0) / days);
  const weights = weightRes.data ?? [];
  const avgWeight = weights.length ? weights.reduce((s, w) => s + Number(w.weight_kg), 0) / weights.length : null;

  return { avgCalories, avgProtein, workouts: workoutRes.data?.length ?? 0, avgWeight };
};

export const getInsight = (totals: DailyTotals, profile: UserProfile | null) => {
  if (!profile) return "Log your first meal to get personalized insights.";
  const proteinLeft = (profile.protein_goal ?? 0) - totals.protein;
  const calLeft = (profile.calorie_goal ?? 0) - totals.calories;
  if (totals.workout_completed && proteinLeft <= 0) return "Great day! You hit your workout and protein goals.";
  if (proteinLeft > 20) return `You are on track today. Protein is still ${Math.round(proteinLeft)}g below your goal. Add a high-protein meal to finish strong.`;
  if (calLeft > 0 && calLeft < 300) return "Almost there — a light snack can help you hit your calorie target.";
  if (totals.water_ml >= (profile.water_goal_ml ?? 2500) * 0.8) return "Water is on track. Keep it up!";
  return "You are on track today. Stay consistent with your meals and hydration.";
};

export const addWeight = async (userId: string, weightKg: number, date = today()) => {
  if (!supabase) return demo.demoAddWeight(userId, weightKg, date);
  const { error } = await supabase.from("weight_entries").insert({ user_id: userId, date, weight_kg: weightKg });
  return { error: error?.message ?? null };
};

export const getWeightEntries = async (userId: string, days = 30) => {
  if (!supabase) return demo.demoGetWeights(userId, days);
  const since = new Date();
  since.setDate(since.getDate() - days);
  const { data } = await supabase
    .from("weight_entries")
    .select("*")
    .eq("user_id", userId)
    .gte("date", since.toISOString().slice(0, 10))
    .order("date");
  return (data as WeightEntry[]) ?? [];
};

export const seedDefaultMeals = async (userId: string) => {
  if (!supabase) return demo.demoSeedMeals(userId);
  const defaults = [
    { name: "Protein Shake", calories: 180, protein: 30, carbs: 8, fat: 3, is_favorite: true },
    { name: "Chicken + Rice", calories: 620, protein: 48, carbs: 65, fat: 12, is_favorite: true },
    { name: "Eggs + Bread", calories: 380, protein: 22, carbs: 32, fat: 16, is_favorite: false },
    { name: "Burger Meal", calories: 850, protein: 38, carbs: 72, fat: 42, is_favorite: false },
    { name: "Coffee", calories: 15, protein: 1, carbs: 2, fat: 0, is_favorite: false },
  ];
  const existing = await getSavedMeals(userId);
  if (existing.length > 0) return;
  for (const m of defaults) await addSavedMeal(userId, m);
};
