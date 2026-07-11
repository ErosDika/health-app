import { useCallback, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { CircularProgress } from "../components/ui/CircularProgress";
import { MacroCard } from "../components/ui/MacroCard";
import { PageHeader } from "../components/ui/PageHeader";
import { ProgressBar } from "../components/ui/ProgressBar";
import { QuickActionButton } from "../components/ui/QuickActionButton";
import { Screen } from "../components/ui/Screen";
import { SectionHeader } from "../components/ui/SectionHeader";
import {
  addWater,
  getDailyTotals,
  getFoodEntries,
  getInsight,
  getSavedMeals,
  getWorkouts,
  logSavedMeal,
} from "../services/dataService";
import { RootStackParamList } from "../navigation/types";
import { FoodEntry, SavedMeal, Workout } from "../types/app";
import { colors, spacing, typography } from "../theme";
import { getGreeting, clampProgress } from "../utils/greeting";
import { formatLiters } from "../utils/format";

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;
const MEAL_LABELS: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };
const MEAL_ICONS: Record<string, string> = { breakfast: "🌅", lunch: "☀️", dinner: "🌙", snack: "🍎" };

export const DashboardScreen = () => {
  const { user, profile } = useAuth();
  const navigation = useNavigation<Nav>();
  const { width } = useWindowDimensions();
  const name = profile?.full_name?.split(" ")[0] ?? "there";
  const { greeting, subtitle } = getGreeting(name);

  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0, water_ml: 0, workout_completed: false });
  const [foods, setFoods] = useState<FoodEntry[]>([]);
  const [saved, setSaved] = useState<SavedMeal[]>([]);
  const [lastWorkout, setLastWorkout] = useState<Workout | null>(null);

  const targets = {
    calories: profile?.calorie_goal ?? 2300,
    protein: profile?.protein_goal ?? 160,
    carbs: profile?.carb_goal ?? 250,
    fat: profile?.fat_goal ?? 70,
    water: profile?.water_goal_ml ?? 2500,
  };

  const load = useCallback(async () => {
    if (!user) return;
    const [t, f, s, w] = await Promise.all([
      getDailyTotals(user.id),
      getFoodEntries(user.id).then((r) => (r.data as FoodEntry[]) ?? []),
      getSavedMeals(user.id),
      getWorkouts(user.id, 1),
    ]);
    setTotals(t);
    setFoods(f);
    setSaved(s);
    setLastWorkout(w[0] ?? null);
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const calRemaining = Math.max(0, targets.calories - totals.calories);
  const insight = getInsight(totals, profile);

  const mealTotals = (type: string) => {
    const items = foods.filter((f) => f.meal_type === type);
    return {
      cal: items.reduce((s, i) => s + i.calories, 0),
      p: items.reduce((s, i) => s + Number(i.protein), 0),
    };
  };

  const quickWater = async (ml: number) => {
    if (user) {
      await addWater(user.id, ml);
      load();
    }
  };

  const quickMeal = async (meal: SavedMeal) => {
    if (user) {
      await logSavedMeal(user.id, meal, "snack");
      load();
    }
  };

  return (
    <Screen>
      <PageHeader
        badge="Today"
        title={greeting}
        subtitle={subtitle}
        avatarLetter={name.charAt(0).toUpperCase()}
        onAvatarPress={() => navigation.navigate("Profile" as never)}
      />

      <Card style={styles.heroCard}>
        <View style={styles.calRow}>
          <View style={styles.calText}>
            <Text style={styles.calLabel}>Calories today</Text>
            <Text style={styles.calMain}>{totals.calories.toLocaleString()}</Text>
            <Text style={styles.calGoal}>of {targets.calories.toLocaleString()} kcal</Text>
            <Text style={styles.calRemain}>{calRemaining.toLocaleString()} kcal remaining</Text>
          </View>
          <CircularProgress
            progress={clampProgress(totals.calories, targets.calories)}
            size={110}
            color={colors.calories}
            label={`${Math.round(clampProgress(totals.calories, targets.calories) * 100)}%`}
            sublabel="consumed"
          />
        </View>
        <ProgressBar progress={clampProgress(totals.calories, targets.calories)} color={colors.calories} height={8} />
      </Card>

      <View style={[styles.macroRow, width >= 700 && styles.macroRowWide]}>
        <MacroCard label="Protein" icon="💪" current={totals.protein} target={targets.protein} color={colors.protein} />
        <MacroCard label="Carbs" icon="🍞" current={totals.carbs} target={targets.carbs} color={colors.carbs} />
        <MacroCard label="Fat" icon="🥑" current={totals.fat} target={targets.fat} color={colors.fat} />
      </View>

      <Card>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>💧 Hydration</Text>
          <Text style={styles.cardMeta}>
            {formatLiters(totals.water_ml)} / {formatLiters(targets.water)}
          </Text>
        </View>
        <ProgressBar progress={clampProgress(totals.water_ml, targets.water)} color={colors.water} height={8} />
        <View style={styles.quickRow}>
          {[250, 500, 750].map((ml) => (
            <Button key={ml} label={`+${ml}ml`} variant="chip" onPress={() => quickWater(ml)} style={styles.waterBtn} />
          ))}
        </View>
      </Card>

      <Card accent={!totals.workout_completed}>
        <Text style={styles.cardTitle}>🏋 Today's workout</Text>
        <Text style={styles.status}>
          {totals.workout_completed ? "✓ Workout completed" : "Workout not completed yet"}
        </Text>
        {lastWorkout?.name ? <Text style={styles.muted}>Last: {lastWorkout.name}</Text> : null}
        <Button label="Start Workout" fullWidth onPress={() => navigation.navigate("Workout" as never)} style={{ marginTop: spacing.md }} />
      </Card>

      <SectionHeader title="Quick actions" subtitle="Jump to any tracker" />
      <View style={styles.actionsGrid}>
        <QuickActionButton icon="🍽" label="Add Food" onPress={() => navigation.navigate("Food" as never)} color={colors.calories} />
        <QuickActionButton icon="💧" label="Add Water" onPress={() => navigation.navigate("Water" as never)} color={colors.water} />
        <QuickActionButton icon="🏋" label="Workout" onPress={() => navigation.navigate("Workout" as never)} />
        <QuickActionButton icon="⚖️" label="Log Weight" onPress={() => navigation.navigate("AddWeight")} color={colors.fat} />
      </View>

      <Card style={styles.insightCard}>
        <Text style={styles.insightBadge}>Daily insight</Text>
        <Text style={styles.insight}>{insight}</Text>
      </Card>

      <SectionHeader title="Today's meals" />
      <View style={styles.mealGrid}>
        {MEALS.map((m) => {
          const t = mealTotals(m);
          return (
            <Card key={m} style={styles.mealCard} onPress={() => navigation.navigate("Food" as never)}>
              <Text style={styles.mealIcon}>{MEAL_ICONS[m]}</Text>
              <Text style={styles.mealTitle}>{MEAL_LABELS[m]}</Text>
              <Text style={styles.mealCal}>{t.cal || 0} kcal</Text>
              <Text style={styles.mealMacro}>P {Math.round(t.p)}g</Text>
            </Card>
          );
        })}
      </View>

      <SectionHeader title="Saved meals" subtitle="One-tap logging" />
      <View style={styles.chips}>
        {saved.slice(0, 8).map((m) => (
          <Button key={m.id} label={`${m.name} · ${m.calories} kcal`} variant="chip" onPress={() => quickMeal(m)} />
        ))}
        {saved.length === 0 && (
          <Text style={styles.empty}>Save frequent meals in Food tab for quick logging</Text>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  heroCard: { gap: spacing.lg, padding: spacing.xl },
  calRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  calText: { flex: 1, gap: 2 },
  calLabel: { ...typography.caption, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.8 },
  calMain: { ...typography.stat, color: colors.text },
  calGoal: { ...typography.body, color: colors.textSecondary },
  calRemain: { ...typography.body, color: colors.accent, fontWeight: "700", marginTop: 4 },
  macroRow: { gap: spacing.md },
  macroRowWide: { flexDirection: "row" },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  cardTitle: { ...typography.h3, color: colors.text, fontWeight: "700" },
  cardMeta: { ...typography.caption, color: colors.water, fontWeight: "600" },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.md },
  waterBtn: { flex: 1, minWidth: 90 },
  status: { ...typography.body, color: colors.text, fontWeight: "600", marginTop: 4 },
  muted: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  insightCard: { backgroundColor: colors.proteinTint, borderColor: colors.proteinBorder },
  insightBadge: { ...typography.micro, color: colors.accent, textTransform: "uppercase", letterSpacing: 1 },
  insight: { ...typography.body, color: colors.text, marginTop: spacing.xs, lineHeight: 22 },
  mealGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  mealCard: { width: "47%", minWidth: 140, alignItems: "center", padding: spacing.lg },
  mealIcon: { fontSize: 24 },
  mealTitle: { ...typography.h3, color: colors.text, marginTop: spacing.xs },
  mealCal: { ...typography.caption, color: colors.calories, fontWeight: "700", marginTop: 2 },
  mealMacro: { ...typography.micro, color: colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  empty: { ...typography.caption, color: colors.textMuted, textAlign: "center", padding: spacing.lg, width: "100%" },
});
