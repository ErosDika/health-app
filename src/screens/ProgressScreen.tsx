import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { ChartCard } from "../components/charts/ChartCard";
import {
  CaloriesBarChart,
  MacroDonutChart,
  ProteinBarChart,
  WaterBarChart,
  WeightLineChart,
  WorkoutWeeklyChart,
} from "../components/charts/Charts";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { SectionHeader } from "../components/ui/SectionHeader";
import { StatCard } from "../components/ui/StatCard";
import {
  getDailyChartData,
  getDailyTotals,
  getWeeklyStats,
  getWeightChartData,
  getWorkoutWeeklyChart,
  getWeightEntries,
  macroSplitFromTotals,
} from "../services/dataService";
import { RootStackParamList } from "../navigation/types";
import { DailyChartPoint, WeeklyWorkoutPoint, WeightChartPoint } from "../types/charts";
import { WeightEntry } from "../types/app";
import { colors, radius, spacing, typography } from "../theme";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Range = 7 | 14 | 30;

export const ProgressScreen = () => {
  const { user, profile } = useAuth();
  const navigation = useNavigation<Nav>();
  const { width } = useWindowDimensions();
  const [range, setRange] = useState<Range>(30);
  const [daily, setDaily] = useState<DailyChartPoint[]>([]);
  const [weights, setWeights] = useState<WeightChartPoint[]>([]);
  const [workoutWeeks, setWorkoutWeeks] = useState<WeeklyWorkoutPoint[]>([]);
  const [weekly, setWeekly] = useState({ avgCalories: 0, avgProtein: 0, workouts: 0, avgWeight: null as number | null });
  const [today, setToday] = useState({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  const [history, setHistory] = useState<WeightEntry[]>([]);

  const targets = {
    calories: profile?.calorie_goal ?? 2300,
    protein: profile?.protein_goal ?? 160,
    water: profile?.water_goal_ml ?? 2500,
    workouts: profile?.workouts_per_week ?? 3,
  };

  const load = useCallback(async () => {
    if (!user) return;
    const [d, w, ww, ws, t, h] = await Promise.all([
      getDailyChartData(user.id, 7),
      getWeightChartData(user.id, range),
      getWorkoutWeeklyChart(user.id, 4, targets.workouts),
      getWeeklyStats(user.id),
      getDailyTotals(user.id),
      getWeightEntries(user.id, range),
    ]);
    setDaily(d);
    setWeights(w);
    setWorkoutWeeks(ww);
    setWeekly(ws);
    setToday({ calories: t.calories, protein: t.protein, carbs: t.carbs, fat: t.fat });
    setHistory(h);
  }, [user, range, targets.workouts]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const latest = weights.length ? weights[weights.length - 1].weight : profile?.current_weight_kg;
  const macroSplit = macroSplitFromTotals(today.protein, today.carbs, today.fat);

  return (
    <Screen>
      <PageHeader title="Progress" subtitle="Charts, trends, and weekly performance" />

      <Button label="＋ Log weight" fullWidth onPress={() => navigation.navigate("AddWeight")} />

      <View style={[styles.stats, width >= 600 && styles.statsWide]}>
        <StatCard label="Current weight" value={latest ?? "—"} unit={latest ? "kg" : undefined} icon="⚖️" />
        <StatCard
          label="7-day avg"
          value={weekly.avgWeight?.toFixed(1) ?? "—"}
          unit={weekly.avgWeight ? "kg" : undefined}
          icon="📉"
          color={colors.water}
        />
        <StatCard label="Workouts" value={weekly.workouts} unit="this week" icon="🏋" />
      </View>

      <View style={styles.rangeRow}>
        {([7, 14, 30] as Range[]).map((r) => (
          <Pressable key={r} style={[styles.rangeBtn, range === r && styles.rangeActive]} onPress={() => setRange(r)}>
            <Text style={[styles.rangeText, range === r && styles.rangeTextActive]}>{r}d</Text>
          </Pressable>
        ))}
      </View>

      <ChartCard title="Weight trend" subtitle={`Last ${range} days`}>
        <WeightLineChart data={weights} height={260} />
      </ChartCard>

      <SectionHeader title="Nutrition" subtitle="Last 7 days" />
      <ChartCard title="Daily calories" subtitle={`Goal: ${targets.calories} kcal`}>
        <CaloriesBarChart data={daily} target={targets.calories} />
      </ChartCard>

      <ChartCard title="Daily protein" subtitle={`Goal: ${targets.protein}g`}>
        <ProteinBarChart data={daily} target={targets.protein} />
      </ChartCard>

      <ChartCard title="Daily water" subtitle={`Goal: ${(targets.water / 1000).toFixed(1)}L`}>
        <WaterBarChart data={daily} target={targets.water} />
      </ChartCard>

      <SectionHeader title="Training & macros" />
      <ChartCard title="Workout consistency" subtitle={`Goal: ${targets.workouts}/week`}>
        <WorkoutWeeklyChart data={workoutWeeks} />
      </ChartCard>

      <ChartCard title="Today's macro split" subtitle="Calories from protein, carbs & fat">
        <MacroDonutChart data={macroSplit} />
      </ChartCard>

      <SectionHeader title="Weight history" />
      {history.length > 0 ? (
        [...history].reverse().slice(0, 8).map((w) => (
          <Card key={w.id} style={styles.historyRow}>
            <Text style={styles.historyDate}>{w.date}</Text>
            <Text style={styles.historyVal}>{w.weight_kg} kg</Text>
          </Card>
        ))
      ) : (
        <EmptyState icon="⚖️" title="No weight entries" message="Add your first weight entry to build your history" />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  stats: { gap: spacing.md },
  statsWide: { flexDirection: "row" },
  rangeRow: { flexDirection: "row", gap: spacing.sm, marginVertical: spacing.md },
  rangeBtn: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: 44,
    justifyContent: "center",
  },
  rangeActive: { borderColor: colors.accent, backgroundColor: colors.proteinTint },
  rangeText: { ...typography.caption, color: colors.textMuted, fontWeight: "600" },
  rangeTextActive: { color: colors.accent },
  historyRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  historyDate: { ...typography.body, color: colors.textSecondary },
  historyVal: { ...typography.body, color: colors.text, fontWeight: "700" },
});
