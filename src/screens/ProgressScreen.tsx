import { useCallback, useState } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useDatabase } from "../db/useDatabase";
import { LineChart } from "react-native-chart-kit";
import { getProgressStats } from "../db/repository";
import { ProgressStats } from "../types";
import { formatLiters } from "../utils/format";

const chartWidth = Dimensions.get("window").width - 32;

const formatWeightChange = (change: number | null) => {
  if (change === null) return "—";
  if (Math.abs(change) < 0.05) return "steady";
  return change > 0 ? `+${change.toFixed(1)} kg` : `${change.toFixed(1)} kg`;
};

export const ProgressScreen = () => {
  const db = useDatabase();
  const [stats, setStats] = useState<ProgressStats | null>(null);

  useFocusEffect(
    useCallback(() => {
      getProgressStats(db).then(setStats);
    }, [db])
  );

  if (!stats) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Progress</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Progress</Text>

      <View style={styles.card}>
        <Text style={styles.section}>Current weight</Text>
        <Text style={styles.bigValue}>{stats.currentWeight !== null ? `${stats.currentWeight} kg` : "No entries yet"}</Text>
        {stats.sevenDayAvgWeight !== null ? (
          <Text style={styles.meta}>7-day average: {stats.sevenDayAvgWeight.toFixed(1)} kg</Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Weight trend (30 days)</Text>
        {stats.weightTrend.length > 1 ? (
          <LineChart
            data={{
              labels: stats.weightTrend.map((w) => w.log_date.slice(5)),
              datasets: [{ data: stats.weightTrend.map((w) => w.weight) }],
            }}
            width={chartWidth}
            height={220}
            yAxisSuffix="kg"
            chartConfig={{
              backgroundColor: "#fff",
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 1,
              color: () => "#2563eb",
              labelColor: () => "#6b7280",
            }}
            withInnerLines
            bezier
            style={{ borderRadius: 10 }}
          />
        ) : (
          <Text style={styles.meta}>Add at least 2 weight entries to render chart.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>This week</Text>
        <Text style={styles.meta}>Average calories: {Math.round(stats.avgCalories).toLocaleString()} kcal</Text>
        <Text style={styles.meta}>Average protein: {Math.round(stats.avgProtein)}g</Text>
        <Text style={styles.meta}>Water average: {formatLiters(stats.avgWaterMl)}</Text>
        <Text style={styles.meta}>
          Workouts: {stats.gymSessions} / {stats.workoutTarget}
        </Text>
        <Text style={styles.meta}>Weight: {formatWeightChange(stats.weightChangeThisWeek)}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 10, paddingBottom: 20 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  section: { fontSize: 16, fontWeight: "600" },
  bigValue: { fontSize: 28, fontWeight: "700", color: "#111827" },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, gap: 6 },
  meta: { fontSize: 14, color: "#374151" },
});
