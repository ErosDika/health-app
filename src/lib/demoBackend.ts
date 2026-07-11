import { UserProfile, FoodEntry, SavedMeal, WaterEntry, Workout, WeightEntry, OnboardingData } from "../types/app";

const KEY = "fitboard_demo";

type DemoUser = { id: string; email: string; password: string; full_name: string };
type DemoSession = { userId: string; email: string };
type Store = {
  users: DemoUser[];
  session: DemoSession | null;
  profiles: Record<string, UserProfile>;
  food: FoodEntry[];
  savedMeals: Record<string, SavedMeal[]>;
  water: WaterEntry[];
  workouts: Workout[];
  exercises: { id: string; workout_id: string; exercise_name: string; order_index: number }[];
  sets: { id: string; exercise_id: string; set_number: number; reps: number; weight_kg: number; completed: boolean }[];
  weights: WeightEntry[];
};

const uid = () => crypto.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const load = (): Store => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Store;
  } catch { /* ignore */ }
  return { users: [], session: null, profiles: {}, food: [], savedMeals: {}, water: [], workouts: [], exercises: [], sets: [], weights: [] };
};

const save = (s: Store) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
};

export const isDemoMode = () => typeof localStorage !== "undefined";

// ── Auth ──
export const demoGetSession = () => {
  const s = load();
  if (!s.session) return null;
  const user = s.users.find((u) => u.id === s.session!.userId);
  if (!user) return null;
  return { userId: user.id, email: user.email, fullName: user.full_name };
};

export const demoSignUp = (email: string, password: string, fullName: string): { error: string | null } => {
  const s = load();
  if (s.users.some((u) => u.email === email.toLowerCase())) return { error: "Email already registered." };
  const user: DemoUser = { id: uid(), email: email.toLowerCase(), password, full_name: fullName };
  s.users.push(user);
  s.session = { userId: user.id, email: user.email };
  s.profiles[user.id] = {
    id: user.id, full_name: fullName, email: user.email, age: null, gender: null,
    height_cm: null, current_weight_kg: null, target_weight_kg: null, goal: null,
    activity_level: null, training_type: null, main_focus: null, workouts_per_week: 3,
    calorie_goal: 2300, protein_goal: 160, carb_goal: 250, fat_goal: 70,
    water_goal_ml: 2500, onboarding_complete: false,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  };
  save(s);
  return { error: null };
};

export const demoSignIn = (email: string, password: string): { error: string | null } => {
  const s = load();
  const user = s.users.find((u) => u.email === email.toLowerCase());
  if (!user || user.password !== password) return { error: "Invalid email or password." };
  s.session = { userId: user.id, email: user.email };
  save(s);
  return { error: null };
};

export const demoSignOut = () => {
  const s = load();
  s.session = null;
  save(s);
};

export const demoResetPassword = (_email: string) => ({ error: null as string | null });

// ── Profile ──
export const demoGetProfile = (userId: string): UserProfile | null => load().profiles[userId] ?? null;

export const demoUpdateProfile = (userId: string, data: Partial<UserProfile>) => {
  const s = load();
  if (!s.profiles[userId]) return { error: "No profile" };
  s.profiles[userId] = { ...s.profiles[userId], ...data, updated_at: new Date().toISOString() };
  save(s);
  return { error: null as string | null };
};

export const demoCompleteOnboarding = (userId: string, data: OnboardingData) =>
  demoUpdateProfile(userId, { ...data, onboarding_complete: true });

// ── Food ──
export const demoGetFood = (userId: string, date: string) =>
  load().food.filter((f) => f.user_id === userId && f.date === date);

export const demoAddFood = (userId: string, entry: Omit<FoodEntry, "id" | "user_id" | "created_at">) => {
  const s = load();
  const row: FoodEntry = { ...entry, id: uid(), user_id: userId, created_at: new Date().toISOString() };
  s.food.push(row);
  save(s);
  return { error: null as string | null };
};

export const demoDeleteFood = (id: string) => {
  const s = load();
  s.food = s.food.filter((f) => f.id !== id);
  save(s);
};

export const demoGetSavedMeals = (userId: string) => load().savedMeals[userId] ?? [];

export const demoAddSavedMeal = (userId: string, meal: Omit<SavedMeal, "id" | "user_id" | "created_at">) => {
  const s = load();
  const row: SavedMeal = { ...meal, id: uid(), user_id: userId, created_at: new Date().toISOString() };
  if (!s.savedMeals[userId]) s.savedMeals[userId] = [];
  s.savedMeals[userId].push(row);
  save(s);
  return { error: null as string | null };
};

export const demoSeedMeals = (userId: string) => {
  if (demoGetSavedMeals(userId).length > 0) return;
  const defaults = [
    { name: "Protein Shake", calories: 180, protein: 30, carbs: 8, fat: 3, is_favorite: true },
    { name: "Chicken + Rice", calories: 620, protein: 48, carbs: 65, fat: 12, is_favorite: true },
    { name: "Eggs + Bread", calories: 380, protein: 22, carbs: 32, fat: 16, is_favorite: false },
    { name: "Burger Meal", calories: 850, protein: 38, carbs: 72, fat: 42, is_favorite: false },
    { name: "Coffee", calories: 15, protein: 1, carbs: 2, fat: 0, is_favorite: false },
  ];
  defaults.forEach((m) => demoAddSavedMeal(userId, m));
};

// ── Water ──
export const demoAddWater = (userId: string, amountMl: number, date: string) => {
  const s = load();
  s.water.push({ id: uid(), user_id: userId, date, amount_ml: amountMl, created_at: new Date().toISOString() });
  save(s);
  return { error: null as string | null };
};

export const demoGetWater = (userId: string, date: string) =>
  load().water.filter((w) => w.user_id === userId && w.date === date);

// ── Workouts ──
export const demoGetWorkouts = (userId: string, limit = 10) =>
  load().workouts.filter((w) => w.user_id === userId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);

export const demoCreateWorkout = (userId: string, name: string, date: string) => {
  const s = load();
  const id = uid();
  s.workouts.push({ id, user_id: userId, name, date, completed: false, notes: null, created_at: new Date().toISOString() });
  save(s);
  return { id, error: null as string | null };
};

export const demoCompleteWorkout = (id: string) => {
  const s = load();
  const w = s.workouts.find((x) => x.id === id);
  if (w) w.completed = true;
  save(s);
};

export const demoGetWorkoutDetail = (workoutId: string) => {
  const s = load();
  const workout = s.workouts.find((w) => w.id === workoutId) ?? null;
  const exercises = s.exercises.filter((e) => e.workout_id === workoutId).map((e) => ({
    ...e,
    sets: s.sets.filter((st) => st.exercise_id === e.id),
  }));
  return { workout, exercises };
};

export const demoAddExercise = (workoutId: string, name: string, orderIndex: number) => {
  const s = load();
  const id = uid();
  s.exercises.push({ id, workout_id: workoutId, exercise_name: name, order_index: orderIndex });
  save(s);
  return { id, error: null as string | null };
};

export const demoAddSet = (exerciseId: string, setNumber: number) => {
  const s = load();
  const id = uid();
  s.sets.push({ id, exercise_id: exerciseId, set_number: setNumber, reps: 0, weight_kg: 0, completed: false });
  save(s);
  return { id };
};

export const demoUpdateSet = (id: string, fields: { reps?: number; weight_kg?: number; completed?: boolean }) => {
  const s = load();
  const set = s.sets.find((x) => x.id === id);
  if (set) Object.assign(set, fields);
  save(s);
};

// ── Weight ──
export const demoAddWeight = (userId: string, weightKg: number, date: string) => {
  const s = load();
  s.weights.push({ id: uid(), user_id: userId, date, weight_kg: weightKg, created_at: new Date().toISOString() });
  save(s);
  return { error: null as string | null };
};

export const demoGetWeights = (userId: string, days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceStr = since.toISOString().slice(0, 10);
  return load().weights.filter((w) => w.user_id === userId && w.date >= sinceStr).sort((a, b) => a.date.localeCompare(b.date));
};
