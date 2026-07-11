import { useCallback, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useDatabase } from "../db/useDatabase";
import { generateWeeklyReport } from "../utils/insights";
import { getGoals, getLast7DaysMetrics, getSevenDayWeightAverages, getWeeklyWorkoutCount } from "../db/repository";
import { Screen } from "../components/ui";
import { colors } from "../theme";
import { bodyStyle, displayStyle } from "../theme/typography";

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
    <Screen>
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
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: { ...displayStyle("displayLarge"), color: colors.text, marginBottom: 4 },
  line: { ...bodyStyle("body"), color: colors.textMuted, lineHeight: 22 },
  suggestionHeader: { ...bodyStyle("subheading"), color: colors.text, marginTop: 8 },
  suggestion: { ...bodyStyle("body"), color: colors.water, paddingLeft: 4 },
});
