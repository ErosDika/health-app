import { DatabaseLike } from "./types";

const DEFAULT_SAVED_MEALS = [
  { name: "My breakfast", calories: 450, protein: 25, carbs: 55, fat: 14, is_favorite: 1 },
  { name: "Chicken + rice", calories: 620, protein: 48, carbs: 65, fat: 12, is_favorite: 1 },
  { name: "Protein shake", calories: 180, protein: 30, carbs: 8, fat: 3, is_favorite: 1 },
  { name: "Eggs + bread", calories: 380, protein: 22, carbs: 32, fat: 16, is_favorite: 0 },
  { name: "Burger meal", calories: 850, protein: 38, carbs: 72, fat: 42, is_favorite: 0 },
  { name: "Coffee", calories: 15, protein: 1, carbs: 2, fat: 0, is_favorite: 0 },
];

export const initDatabase = async (db: DatabaseLike) => {
  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS saved_meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      is_favorite INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS food_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      saved_meal_id INTEGER,
      name TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      meal_type TEXT,
      source TEXT DEFAULT 'saved_meal',
      quantity_grams REAL,
      barcode TEXT,
      logged_at TEXT DEFAULT (datetime('now')),
      log_date TEXT NOT NULL,
      FOREIGN KEY (saved_meal_id) REFERENCES saved_meals(id)
    );
    CREATE INDEX IF NOT EXISTS idx_food_log_date ON food_log(log_date);

    CREATE TABLE IF NOT EXISTS food_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT UNIQUE,
      name TEXT NOT NULL,
      calories_per_100g REAL NOT NULL,
      protein_per_100g REAL NOT NULL,
      carbs_per_100g REAL NOT NULL,
      fat_per_100g REAL NOT NULL,
      source TEXT NOT NULL,
      cached_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_food_cache_barcode ON food_cache(barcode);

    CREATE TABLE IF NOT EXISTS water_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount_ml INTEGER NOT NULL,
      logged_at TEXT DEFAULT (datetime('now')),
      log_date TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_water_log_date ON water_log(log_date);

    CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      log_date TEXT NOT NULL,
      started_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      is_completed INTEGER DEFAULT 0,
      notes TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_workouts_date ON workouts(log_date);

    CREATE TABLE IF NOT EXISTS workout_exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workout_id INTEGER NOT NULL,
      exercise_name TEXT NOT NULL,
      sets INTEGER,
      reps INTEGER,
      weight REAL,
      notes TEXT,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS weight_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weight REAL NOT NULL,
      log_date TEXT NOT NULL,
      logged_at TEXT DEFAULT (datetime('now')),
      notes TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_weight_log_date ON weight_log(log_date);

    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      calorie_target REAL DEFAULT 2300,
      protein_target REAL DEFAULT 160,
      carb_target REAL DEFAULT 250,
      fat_target REAL DEFAULT 70,
      water_target_ml INTEGER DEFAULT 2500,
      workout_target_per_week INTEGER DEFAULT 3
    );

    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      age INTEGER,
      gender TEXT,
      height_cm REAL,
      weight_kg REAL,
      activity_level TEXT,
      training_days_per_week INTEGER,
      goal_type TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  const goalColumns = await db.getAllAsync<{ name: string }>("PRAGMA table_info(goals)");
  if (!goalColumns.some((col) => col.name === "workout_target_per_week")) {
    await db.execAsync("ALTER TABLE goals ADD COLUMN workout_target_per_week INTEGER DEFAULT 3;");
  }

  await db.runAsync(
    `INSERT OR IGNORE INTO goals
     (id, calorie_target, protein_target, carb_target, fat_target, water_target_ml, workout_target_per_week)
     VALUES (1, 2300, 160, 250, 70, 2500, 3);`
  );

  const mealCount = await db.getFirstAsync<{ count: number }>("SELECT COUNT(*) as count FROM saved_meals");
  if ((mealCount?.count ?? 0) === 0) {
    for (const meal of DEFAULT_SAVED_MEALS) {
      await db.runAsync(
        "INSERT INTO saved_meals (name, calories, protein, carbs, fat, is_favorite) VALUES (?, ?, ?, ?, ?, ?)",
        meal.name,
        meal.calories,
        meal.protein,
        meal.carbs,
        meal.fat,
        meal.is_favorite
      );
    }
  }
};
