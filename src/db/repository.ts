import { DatabaseLike } from "./types";
import {
  DailySummary,
  DayMetrics,
  FoodCacheEntry,
  FoodLogEntry,
  Goals,
  PreviousExercisePerformance,
  Profile,
  ProfileInput,
  ProgressStats,
  SavedMeal,
  Workout,
  WorkoutExercise,
} from "../types";
import { getDateDaysAgo, getTodayDate } from "../utils/date";

type MacroInput = { name: string; calories: number; protein: number; carbs: number; fat: number };
type FoodSource = "saved_meal" | "manual" | "database" | "barcode" | "photo_estimate";
type Per100Macros = {
  name: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  barcode?: string | null;
};

const scaleFrom100g = (valuePer100g: number, grams: number) => (valuePer100g * grams) / 100;

export const getGoals = (db: DatabaseLike) => db.getFirstAsync<Goals>("SELECT * FROM goals WHERE id = 1");

export const getProfile = (db: DatabaseLike) => db.getFirstAsync<Profile>("SELECT * FROM profile WHERE id = 1");

export const hasProfile = async (db: DatabaseLike) => {
  const profile = await getProfile(db);
  return (
    profile !== null &&
    profile.age !== null &&
    profile.gender !== null &&
    profile.height_cm !== null &&
    profile.weight_kg !== null
  );
};

export const saveProfile = async (db: DatabaseLike, profile: ProfileInput) => {
  await db.runAsync(
    `INSERT INTO profile
     (id, age, gender, height_cm, weight_kg, activity_level, training_days_per_week, goal_type, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       age = excluded.age,
       gender = excluded.gender,
       height_cm = excluded.height_cm,
       weight_kg = excluded.weight_kg,
       activity_level = excluded.activity_level,
       training_days_per_week = excluded.training_days_per_week,
       goal_type = excluded.goal_type,
       updated_at = datetime('now')`,
    profile.age,
    profile.gender,
    profile.height_cm,
    profile.weight_kg,
    profile.activity_level,
    profile.training_days_per_week,
    profile.goal_type
  );
};

export const saveProfileAndGoals = async (
  db: DatabaseLike,
  profile: ProfileInput,
  macros: { calories: number; protein: number; carbs: number; fat: number },
  waterTargetMl?: number
) => {
  const existingGoals = await getGoals(db);
  await saveProfile(db, profile);
  await updateGoals(db, {
    calorie_target: macros.calories,
    protein_target: macros.protein,
    carb_target: macros.carbs,
    fat_target: macros.fat,
    water_target_ml: waterTargetMl ?? existingGoals?.water_target_ml ?? 2500,
    workout_target_per_week: profile.training_days_per_week,
  });
};

export const updateGoals = async (db: DatabaseLike, goals: Omit<Goals, "id">) => {
  await db.runAsync(
    `UPDATE goals
     SET calorie_target = ?, protein_target = ?, carb_target = ?, fat_target = ?,
         water_target_ml = ?, workout_target_per_week = ?
     WHERE id = 1`,
    goals.calorie_target,
    goals.protein_target,
    goals.carb_target,
    goals.fat_target,
    goals.water_target_ml,
    goals.workout_target_per_week
  );
};

export const getSavedMeals = (db: DatabaseLike) =>
  db.getAllAsync<SavedMeal>("SELECT * FROM saved_meals ORDER BY is_favorite DESC, created_at DESC");

export const addSavedMeal = async (db: DatabaseLike, meal: MacroInput & { is_favorite?: number }) => {
  await db.runAsync(
    "INSERT INTO saved_meals (name, calories, protein, carbs, fat, is_favorite) VALUES (?, ?, ?, ?, ?, ?)",
    meal.name,
    meal.calories,
    meal.protein,
    meal.carbs,
    meal.fat,
    meal.is_favorite ?? 0
  );
};

export const updateSavedMeal = async (
  db: DatabaseLike,
  mealId: number,
  meal: MacroInput & { is_favorite?: number }
) => {
  await db.runAsync(
    "UPDATE saved_meals SET name = ?, calories = ?, protein = ?, carbs = ?, fat = ?, is_favorite = ? WHERE id = ?",
    meal.name,
    meal.calories,
    meal.protein,
    meal.carbs,
    meal.fat,
    meal.is_favorite ?? 0,
    mealId
  );
};

export const deleteSavedMeal = (db: DatabaseLike, mealId: number) =>
  db.runAsync("DELETE FROM saved_meals WHERE id = ?", mealId);

export const getRecentFoods = (db: DatabaseLike, limit = 6) =>
  db.getAllAsync<FoodLogEntry>("SELECT * FROM food_log ORDER BY logged_at DESC LIMIT ?", limit);

export const logFoodFromSaved = async (db: DatabaseLike, savedMealId: number, mealType?: string) => {
  const meal = await db.getFirstAsync<SavedMeal>("SELECT * FROM saved_meals WHERE id = ?", savedMealId);
  if (!meal) return;

  await db.runAsync(
    `INSERT INTO food_log (saved_meal_id, name, calories, protein, carbs, fat, meal_type, log_date, source, quantity_grams, barcode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    meal.id,
    meal.name,
    meal.calories,
    meal.protein,
    meal.carbs,
    meal.fat,
    mealType ?? null,
    getTodayDate(),
    "saved_meal",
    null,
    null
  );
};

export const logManualFood = async (
  db: DatabaseLike,
  entry: MacroInput & { meal_type?: string | null },
  saveAsMeal = false
) => {
  await db.runAsync(
    `INSERT INTO food_log (saved_meal_id, name, calories, protein, carbs, fat, meal_type, log_date, source, quantity_grams, barcode)
     VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.name,
    entry.calories,
    entry.protein,
    entry.carbs,
    entry.fat,
    entry.meal_type ?? null,
    getTodayDate(),
    "manual",
    null,
    null
  );

  if (saveAsMeal) {
    await addSavedMeal(db, entry);
  }
};

export const relogFoodEntry = async (db: DatabaseLike, entryId: number) => {
  const entry = await db.getFirstAsync<FoodLogEntry>("SELECT * FROM food_log WHERE id = ?", entryId);
  if (!entry) return;
  await db.runAsync(
    `INSERT INTO food_log (saved_meal_id, name, calories, protein, carbs, fat, meal_type, log_date, source, quantity_grams, barcode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.saved_meal_id,
    entry.name,
    entry.calories,
    entry.protein,
    entry.carbs,
    entry.fat,
    entry.meal_type,
    getTodayDate(),
    entry.source ?? "manual",
    entry.quantity_grams ?? null,
    entry.barcode ?? null
  );
};

export const upsertFoodCache = async (
  db: DatabaseLike,
  entry: Per100Macros & { source: "openfoodfacts" | "photo_estimate" }
) => {
  const barcodeValue = entry.barcode ?? null;
  if (barcodeValue) {
    await db.runAsync(
      `INSERT INTO food_cache
       (barcode, name, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source, cached_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(barcode) DO UPDATE SET
         name = excluded.name,
         calories_per_100g = excluded.calories_per_100g,
         protein_per_100g = excluded.protein_per_100g,
         carbs_per_100g = excluded.carbs_per_100g,
         fat_per_100g = excluded.fat_per_100g,
         source = excluded.source,
         cached_at = datetime('now')`,
      barcodeValue,
      entry.name,
      entry.caloriesPer100g,
      entry.proteinPer100g,
      entry.carbsPer100g,
      entry.fatPer100g,
      entry.source
    );
    return;
  }

  const existing = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM food_cache WHERE barcode IS NULL AND LOWER(name) = LOWER(?) LIMIT 1",
    entry.name
  );
  if (existing) {
    await db.runAsync(
      `UPDATE food_cache
       SET name = ?, calories_per_100g = ?, protein_per_100g = ?, carbs_per_100g = ?, fat_per_100g = ?, source = ?, cached_at = datetime('now')
       WHERE id = ?`,
      entry.name,
      entry.caloriesPer100g,
      entry.proteinPer100g,
      entry.carbsPer100g,
      entry.fatPer100g,
      entry.source,
      existing.id
    );
  } else {
    await db.runAsync(
      `INSERT INTO food_cache
       (barcode, name, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source)
       VALUES (NULL, ?, ?, ?, ?, ?, ?)`,
      entry.name,
      entry.caloriesPer100g,
      entry.proteinPer100g,
      entry.carbsPer100g,
      entry.fatPer100g,
      entry.source
    );
  }
};

export const searchFoodCacheByName = (db: DatabaseLike, query: string, limit = 20) =>
  db.getAllAsync<FoodCacheEntry>(
    `SELECT * FROM food_cache
     WHERE LOWER(name) LIKE '%' || LOWER(?) || '%'
     ORDER BY cached_at DESC
     LIMIT ?`,
    query,
    limit
  );

export const getFoodCacheByBarcode = (db: DatabaseLike, barcode: string) =>
  db.getFirstAsync<FoodCacheEntry>("SELECT * FROM food_cache WHERE barcode = ? LIMIT 1", barcode);

export const logFoodByGrams = async (
  db: DatabaseLike,
  input: Per100Macros & { grams: number; source: FoodSource; mealType?: string | null; savedMealId?: number | null }
) => {
  const grams = input.grams > 0 ? input.grams : 100;
  await db.runAsync(
    `INSERT INTO food_log
    (saved_meal_id, name, calories, protein, carbs, fat, meal_type, log_date, source, quantity_grams, barcode)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    input.savedMealId ?? null,
    input.name,
    scaleFrom100g(input.caloriesPer100g, grams),
    scaleFrom100g(input.proteinPer100g, grams),
    scaleFrom100g(input.carbsPer100g, grams),
    scaleFrom100g(input.fatPer100g, grams),
    input.mealType ?? null,
    getTodayDate(),
    input.source,
    grams,
    input.barcode ?? null
  );
};

export const getTodayFoodLog = (db: DatabaseLike, date = getTodayDate()) =>
  db.getAllAsync<FoodLogEntry>("SELECT * FROM food_log WHERE log_date = ? ORDER BY logged_at DESC", date);

export const deleteFoodLogEntry = (db: DatabaseLike, entryId: number) =>
  db.runAsync("DELETE FROM food_log WHERE id = ?", entryId);

export const addWaterLog = (db: DatabaseLike, amountMl: number, date = getTodayDate()) =>
  db.runAsync("INSERT INTO water_log (amount_ml, log_date) VALUES (?, ?)", amountMl, date);

export const getTodayWaterTotal = async (db: DatabaseLike, date = getTodayDate()) => {
  const row = await db.getFirstAsync<{ total: number | null }>(
    "SELECT SUM(amount_ml) as total FROM water_log WHERE log_date = ?",
    date
  );
  return row?.total ?? 0;
};

export const startWorkout = async (db: DatabaseLike, name?: string) => {
  const result = await db.runAsync(
    "INSERT INTO workouts (log_date, is_completed, notes) VALUES (?, 0, ?)",
    getTodayDate(),
    name?.trim() || null
  );
  return result.lastInsertRowId;
};

export const addWorkoutExercise = async (
  db: DatabaseLike,
  workoutId: number,
  exercise: Omit<WorkoutExercise, "id" | "workout_id">
) => {
  await db.runAsync(
    `INSERT INTO workout_exercises (workout_id, exercise_name, sets, reps, weight, notes, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    workoutId,
    exercise.exercise_name,
    exercise.sets ?? null,
    exercise.reps ?? null,
    exercise.weight ?? null,
    exercise.notes ?? null,
    exercise.sort_order ?? 0
  );
};

export const getWorkoutExercises = (db: DatabaseLike, workoutId: number) =>
  db.getAllAsync<WorkoutExercise>(
    "SELECT * FROM workout_exercises WHERE workout_id = ? ORDER BY sort_order ASC, id ASC",
    workoutId
  );

export const getActiveWorkout = (db: DatabaseLike) =>
  db.getFirstAsync<Workout>("SELECT * FROM workouts WHERE is_completed = 0 ORDER BY started_at DESC LIMIT 1");

export const completeWorkout = (db: DatabaseLike, workoutId: number, notes?: string) =>
  db.runAsync(
    "UPDATE workouts SET is_completed = 1, completed_at = datetime('now'), notes = COALESCE(?, notes) WHERE id = ?",
    notes ?? null,
    workoutId
  );

export const getWorkoutHistory = (db: DatabaseLike) =>
  db.getAllAsync<Workout>(
    "SELECT * FROM workouts WHERE is_completed = 1 ORDER BY COALESCE(completed_at, started_at) DESC"
  );

export const getWorkoutById = (db: DatabaseLike, workoutId: number) =>
  db.getFirstAsync<Workout>("SELECT * FROM workouts WHERE id = ?", workoutId);

export const getPreviousExercisePerformance = (
  db: DatabaseLike,
  exerciseName: string,
  excludeWorkoutId?: number | null
) =>
  db.getFirstAsync<PreviousExercisePerformance>(
    `SELECT we.exercise_name, we.sets, we.reps, we.weight
     FROM workout_exercises we
     JOIN workouts w ON w.id = we.workout_id
     WHERE LOWER(we.exercise_name) = LOWER(?)
       AND w.is_completed = 1
       AND (? IS NULL OR we.workout_id != ?)
     ORDER BY COALESCE(w.completed_at, w.started_at) DESC, we.id DESC
     LIMIT 1`,
    exerciseName.trim(),
    excludeWorkoutId ?? null,
    excludeWorkoutId ?? null
  );

export const addWeight = (db: DatabaseLike, weight: number, notes?: string) =>
  db.runAsync("INSERT INTO weight_log (weight, log_date, notes) VALUES (?, ?, ?)", weight, getTodayDate(), notes ?? null);

export const getLatestWeight = (db: DatabaseLike) =>
  db.getFirstAsync<{ weight: number; log_date: string }>(
    "SELECT weight, log_date FROM weight_log ORDER BY log_date DESC, logged_at DESC LIMIT 1"
  );

export const getWeightTrend = (db: DatabaseLike, days = 30) =>
  db.getAllAsync<{ log_date: string; weight: number }>(
    `SELECT log_date, weight FROM weight_log wl
     INNER JOIN (
       SELECT log_date, MAX(logged_at) as latest
       FROM weight_log
       WHERE log_date >= ?
       GROUP BY log_date
     ) latest ON latest.log_date = wl.log_date AND latest.latest = wl.logged_at
     ORDER BY wl.log_date ASC`,
    getDateDaysAgo(days)
  );

const averageDailyWeights = (rows: { log_date: string; weight: number }[]) => {
  if (!rows.length) return null;
  return rows.reduce((sum, row) => sum + row.weight, 0) / rows.length;
};

export const getSevenDayWeightAverages = async (db: DatabaseLike) => {
  const rows = await db.getAllAsync<{ log_date: string; weight: number }>(
    `SELECT wl.log_date, wl.weight FROM weight_log wl
     INNER JOIN (
       SELECT log_date, MAX(logged_at) as latest
       FROM weight_log
       WHERE log_date >= ?
       GROUP BY log_date
     ) latest ON latest.log_date = wl.log_date AND latest.latest = wl.logged_at
     ORDER BY wl.log_date ASC`,
    getDateDaysAgo(13)
  );

  const currentWeek = rows.filter((r) => r.log_date >= getDateDaysAgo(6));
  const previousWeek = rows.filter((r) => r.log_date >= getDateDaysAgo(13) && r.log_date < getDateDaysAgo(6));

  const currentAvg = averageDailyWeights(currentWeek);
  const previousAvg = averageDailyWeights(previousWeek);

  return {
    sevenDayAvg: currentAvg,
    weightChange:
      currentAvg !== null && previousAvg !== null ? Number((currentAvg - previousAvg).toFixed(1)) : null,
  };
};

export const getDailySummary = async (db: DatabaseLike, date = getTodayDate()): Promise<DailySummary> => {
  const food = await db.getFirstAsync<{
    calories: number | null;
    protein: number | null;
    carbs: number | null;
    fat: number | null;
  }>(
    `SELECT
      SUM(calories) as calories,
      SUM(protein) as protein,
      SUM(carbs) as carbs,
      SUM(fat) as fat
    FROM food_log WHERE log_date = ?`,
    date
  );
  const water = await getTodayWaterTotal(db, date);
  const workoutRow = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM workouts WHERE log_date = ? AND is_completed = 1",
    date
  );

  return {
    calories: food?.calories ?? 0,
    protein: food?.protein ?? 0,
    carbs: food?.carbs ?? 0,
    fat: food?.fat ?? 0,
    water_ml: water,
    has_completed_workout: (workoutRow?.count ?? 0) > 0,
  };
};

export const getLast7DaysMetrics = async (db: DatabaseLike): Promise<DayMetrics[]> => {
  const startDate = getDateDaysAgo(6);
  const foodRows = await db.getAllAsync<{ log_date: string; calories: number; protein: number }>(
    `SELECT log_date, SUM(calories) as calories, SUM(protein) as protein
     FROM food_log WHERE log_date >= ?
     GROUP BY log_date`,
    startDate
  );
  const waterRows = await db.getAllAsync<{ log_date: string; water_ml: number }>(
    `SELECT log_date, SUM(amount_ml) as water_ml
     FROM water_log WHERE log_date >= ?
     GROUP BY log_date`,
    startDate
  );

  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    dates.push(getDateDaysAgo(i));
  }

  const foodMap = new Map(foodRows.map((r) => [r.log_date, r]));
  const waterMap = new Map(waterRows.map((r) => [r.log_date, r.water_ml]));

  return dates.map((date) => ({
    date,
    calories: foodMap.get(date)?.calories ?? 0,
    protein: foodMap.get(date)?.protein ?? 0,
    water_ml: waterMap.get(date) ?? 0,
  }));
};

export const getWeeklyAverages = async (db: DatabaseLike) => {
  const startDate = getDateDaysAgo(6);
  const food = await db.getFirstAsync<{ avg_calories: number | null; avg_protein: number | null }>(
    `SELECT AVG(day_calories) as avg_calories, AVG(day_protein) as avg_protein
     FROM (
       SELECT log_date, SUM(calories) as day_calories, SUM(protein) as day_protein
       FROM food_log
       WHERE log_date >= ?
       GROUP BY log_date
     )`,
    startDate
  );
  const water = await db.getFirstAsync<{ avg_water: number | null }>(
    `SELECT AVG(day_water) as avg_water
     FROM (
       SELECT log_date, SUM(amount_ml) as day_water
       FROM water_log
       WHERE log_date >= ?
       GROUP BY log_date
     )`,
    startDate
  );
  const workouts = await db.getFirstAsync<{ sessions: number }>(
    "SELECT COUNT(*) as sessions FROM workouts WHERE is_completed = 1 AND log_date >= ?",
    startDate
  );

  return {
    avgCalories: food?.avg_calories ?? 0,
    avgProtein: food?.avg_protein ?? 0,
    avgWaterMl: water?.avg_water ?? 0,
    gymSessions: workouts?.sessions ?? 0,
  };
};

export const getProgressStats = async (db: DatabaseLike): Promise<ProgressStats> => {
  const [latest, weightTrend, weightAvgs, weekly, goals] = await Promise.all([
    getLatestWeight(db),
    getWeightTrend(db, 30),
    getSevenDayWeightAverages(db),
    getWeeklyAverages(db),
    getGoals(db),
  ]);

  return {
    currentWeight: latest?.weight ?? null,
    weightTrend,
    sevenDayAvgWeight: weightAvgs.sevenDayAvg,
    weightChangeThisWeek: weightAvgs.weightChange,
    avgCalories: weekly.avgCalories,
    avgProtein: weekly.avgProtein,
    avgWaterMl: weekly.avgWaterMl,
    gymSessions: weekly.gymSessions,
    workoutTarget: goals?.workout_target_per_week ?? 3,
  };
};

export const getWeeklyWorkoutCount = async (db: DatabaseLike) => {
  const row = await db.getFirstAsync<{ sessions: number }>(
    "SELECT COUNT(*) as sessions FROM workouts WHERE is_completed = 1 AND log_date >= ?",
    getDateDaysAgo(6)
  );
  return row?.sessions ?? 0;
};
