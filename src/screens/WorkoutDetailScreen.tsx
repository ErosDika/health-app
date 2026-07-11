import { useEffect, useState } from "react";
import { RouteProp, useRoute } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { useDatabase } from "../db/useDatabase";
import { getWorkoutById, getWorkoutExercises } from "../db/repository";
import { RootStackParamList } from "../navigation/types";
import { Workout, WorkoutExercise } from "../types";
import { Card, Screen, SectionHeader } from "../components/ui";
import { colors, spacing, typography } from "../theme";

type Route = RouteProp<RootStackParamList, "WorkoutDetail">;

export const WorkoutDetailScreen = () => {
  const db = useDatabase();
  const { params } = useRoute<Route>();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);

  useEffect(() => {
    const load = async () => {
      const [workoutRow, exerciseRows] = await Promise.all([
        getWorkoutById(db, params.workoutId),
        getWorkoutExercises(db, params.workoutId),
      ]);
      setWorkout(workoutRow ?? null);
      setExercises(exerciseRows);
    };
    load();
  }, [db, params.workoutId]);

  return (
    <Screen>
      <Text style={styles.header}>{workout?.notes?.trim() || `Workout #${params.workoutId}`}</Text>
      {workout ? (
        <Card>
          <Text style={styles.meta}>Date: {workout.log_date}</Text>
          <Text style={styles.meta}>Started: {workout.started_at}</Text>
          <Text style={styles.meta}>Completed: {workout.completed_at ?? "—"}</Text>
        </Card>
      ) : null}
      <SectionHeader title="Exercises" subtitle={`${exercises.length} logged`} />
      {exercises.map((item) => (
        <View key={item.id} style={styles.row}>
          <Text style={styles.title}>{item.exercise_name}</Text>
          <Text style={styles.meta}>
            {item.sets ?? "—"} sets × {item.reps ?? "—"} reps{item.weight ? ` × ${item.weight} kg` : ""}
          </Text>
          {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
        </View>
      ))}
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { ...typography.h1, color: colors.text, fontSize: 24 },
  row: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, gap: 4 },
  title: { ...typography.h3, color: colors.text },
  meta: { ...typography.caption, color: colors.textSecondary },
  notes: { ...typography.caption, color: colors.textMuted, fontStyle: "italic" },
});
