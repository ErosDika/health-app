import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { CircularProgress } from "../components/ui/CircularProgress";
import { EmptyState } from "../components/ui/EmptyState";
import { ModalSheet } from "../components/ui/ModalSheet";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { SectionHeader } from "../components/ui/SectionHeader";
import { TextField } from "../components/ui/TextField";
import {
  addFoodEntry,
  addSavedMeal,
  deleteFoodEntry,
  getDailyTotals,
  getFoodEntries,
  getSavedMeals,
  logSavedMeal,
} from "../services/dataService";
import { FoodEntry, SavedMeal } from "../types/app";
import { colors, spacing, typography } from "../theme";
import { getTodayDate } from "../utils/date";
import { clampProgress } from "../utils/greeting";

const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;
const MEAL_ICONS: Record<string, string> = { breakfast: "🌅", lunch: "☀️", dinner: "🌙", snack: "🍎" };

export const FoodScreen = () => {
  const { user, profile } = useAuth();
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [saved, setSaved] = useState<SavedMeal[]>([]);
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [mealType, setMealType] = useState<(typeof MEALS)[number]>("lunch");
  const [saveFav, setSaveFav] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [f, s, t] = await Promise.all([
      getFoodEntries(user.id).then((r) => (r.data as FoodEntry[]) ?? []),
      getSavedMeals(user.id),
      getDailyTotals(user.id),
    ]);
    setEntries(f);
    setSaved(s);
    setTotals(t);
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const resetForm = () => {
    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setSaveFav(false);
  };

  const submit = async () => {
    if (!user || !name.trim()) return;
    await addFoodEntry(user.id, {
      date: getTodayDate(),
      meal_type: mealType,
      food_name: name.trim(),
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    });
    if (saveFav) {
      await addSavedMeal(user.id, {
        name: name.trim(),
        calories: Number(calories) || 0,
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        is_favorite: true,
      });
    }
    setModal(false);
    resetForm();
    load();
  };

  const quickLog = async (meal: SavedMeal) => {
    if (!user) return;
    await logSavedMeal(user.id, meal, mealType);
    load();
  };

  const remove = async (id: string) => {
    await deleteFoodEntry(id);
    load();
  };

  const calGoal = profile?.calorie_goal ?? 2300;

  return (
    <Screen>
      <PageHeader title="Food" subtitle="Track meals and hit your macro goals" />

      <Card style={styles.summary}>
        <View style={styles.summaryRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryLabel}>Today's calories</Text>
            <Text style={styles.summaryVal}>
              {totals.calories} <Text style={styles.summaryUnit}>/ {calGoal}</Text>
            </Text>
            <Text style={styles.macroLine}>
              P {Math.round(totals.protein)}g · C {Math.round(totals.carbs)}g · F {Math.round(totals.fat)}g
            </Text>
          </View>
          <CircularProgress
            progress={clampProgress(totals.calories, calGoal)}
            size={88}
            color={colors.calories}
            label={`${Math.round(clampProgress(totals.calories, calGoal) * 100)}%`}
          />
        </View>
      </Card>

      <Button label="＋ Add Food" fullWidth onPress={() => setModal(true)} />

      <SectionHeader title="Saved meals" subtitle="Tap to log instantly" />
      {saved.length > 0 ? (
        <View style={styles.savedGrid}>
          {saved.map((m) => (
            <Card key={m.id} style={styles.savedCard} onPress={() => quickLog(m)}>
              <Text style={styles.savedName}>{m.name}</Text>
              <Text style={styles.savedCal}>{m.calories} kcal</Text>
              <Text style={styles.savedMacro}>
                P{m.protein} · C{m.carbs} · F{m.fat}
              </Text>
            </Card>
          ))}
        </View>
      ) : (
        <EmptyState icon="⭐" title="No saved meals" message="Save frequent meals for 1-tap logging" />
      )}

      <SectionHeader title="Today's log" />
      {entries.length > 0 ? (
        entries.map((e) => (
          <Card key={e.id}>
            <View style={styles.row}>
              <Text style={styles.mealIcon}>{MEAL_ICONS[e.meal_type ?? "snack"] ?? "🍽"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.foodName}>{e.food_name}</Text>
                <Text style={styles.meta}>
                  {e.meal_type ?? "meal"} · {e.calories} kcal
                </Text>
                <Text style={styles.metaSmall}>
                  P{e.protein}g · C{e.carbs}g · F{e.fat}g
                </Text>
              </View>
              <Button label="✕" variant="ghost" onPress={() => remove(e.id)} />
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="🍽" title="No meals logged yet" message="Add your first meal to start tracking" />
      )}

      <ModalSheet visible={modal} onClose={() => { setModal(false); resetForm(); }} title="Add food" subtitle="Enter nutrition details">
        <View style={styles.form}>
          <TextField label="Food name" value={name} onChangeText={setName} placeholder="e.g. Chicken + Rice" />
          <View style={styles.macroInputs}>
            <TextField label="Calories" value={calories} onChangeText={setCalories} keyboardType="numeric" style={styles.macroField} />
            <TextField label="Protein" value={protein} onChangeText={setProtein} keyboardType="numeric" style={styles.macroField} />
          </View>
          <View style={styles.macroInputs}>
            <TextField label="Carbs" value={carbs} onChangeText={setCarbs} keyboardType="numeric" style={styles.macroField} />
            <TextField label="Fat" value={fat} onChangeText={setFat} keyboardType="numeric" style={styles.macroField} />
          </View>
          <Text style={styles.label}>Meal type</Text>
          <View style={styles.mealBtns}>
            {MEALS.map((m) => (
              <Button key={m} label={m} variant={mealType === m ? "primary" : "chip"} onPress={() => setMealType(m)} />
            ))}
          </View>
          <Button
            label={saveFav ? "✓ Save as frequent meal" : "Save as frequent meal"}
            variant="secondary"
            fullWidth
            onPress={() => setSaveFav(!saveFav)}
          />
          <Button label="Save entry" fullWidth onPress={submit} />
        </View>
      </ModalSheet>
    </Screen>
  );
};

const styles = StyleSheet.create({
  summary: { padding: spacing.xl },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { ...typography.caption, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.8 },
  summaryVal: { ...typography.h1, color: colors.text, fontWeight: "800", marginTop: 4 },
  summaryUnit: { ...typography.body, color: colors.textMuted, fontWeight: "500" },
  macroLine: { ...typography.caption, color: colors.textSecondary, marginTop: 4 },
  savedGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  savedCard: { width: "47%", minWidth: 140, gap: 4 },
  savedName: { ...typography.h3, color: colors.text },
  savedCal: { ...typography.caption, color: colors.calories, fontWeight: "700" },
  savedMacro: { ...typography.micro, color: colors.textMuted },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  mealIcon: { fontSize: 28 },
  foodName: { ...typography.h3, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  metaSmall: { ...typography.micro, color: colors.textMuted },
  form: { gap: spacing.md },
  macroInputs: { flexDirection: "row", gap: spacing.sm },
  macroField: { flex: 1 },
  label: { ...typography.caption, color: colors.textMuted, fontWeight: "600" },
  mealBtns: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
});
