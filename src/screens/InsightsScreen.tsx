import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useDatabase } from "../db/useDatabase";
import { generateWeeklyReport } from "../utils/insights";
import { getGoals, getLast7DaysMetrics, getSevenDayWeightAverages, getWeeklyWorkoutCount } from "../db/repository";

export const InsightsScreen = () => {
  const db = useDatabase();
  const [lines, setLines] = useState<string[]>(["Weekly Report"]);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const [days, goals, workoutCount, weightAvgs] = await Promise.all([
          getLast7DaysMetrics(db),
          getGoals(db),
          getWeeklyWorkoutCount(db),
          getSevenDayWeightAverages(db),
        ]);

        if (!goals) return;

        const report = generateWeeklyReport({
          days,
          calorieTarget: goals.calorie_target,
          proteinTarget: goals.protein_target,
          waterTargetMl: goals.water_target_ml,
          workoutCount,
          workoutTarget: goals.workout_target_per_week,
          weightChangeKg: weightAvgs.weightChange,
        });
        setLines(report);
      };
      load();
    }, [db])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {lines.map((line, index) => (
        <Text
          key={`${index}-${line}`}
          style={[
            styles.line,
            index === 0 && styles.title,
            line === "Suggestion:" && styles.suggestionHeader,
            line.startsWith("Try") || line.startsWith("Keep") || line.startsWith("Reduce") || line.startsWith("Add") || line.startsWith("Aim") || line.startsWith("Drink")
              ? styles.suggestion
              : null,
          ]}
        >
          {line}
        </Text>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 6, paddingBottom: 24 },
  title: { fontSize: 24, fontWeight: "700", color: "#111827", marginBottom: 4 },
  line: { fontSize: 15, color: "#374151", lineHeight: 22 },
  suggestionHeader: { fontSize: 16, fontWeight: "600", color: "#111827", marginTop: 8 },
  suggestion: { fontSize: 15, color: "#1d4ed8", paddingLeft: 4 },
});
