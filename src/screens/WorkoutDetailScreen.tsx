import { useEffect, useState } from "react";
import { RouteProp, useRoute } from "@react-navigation/native";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useDatabase } from "../db/useDatabase";
import { getWorkoutById, getWorkoutExercises } from "../db/repository";
import { RootStackParamList } from "../navigation/types";
import { Workout, WorkoutExercise } from "../types";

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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>{workout?.notes?.trim() || `Workout #${params.workoutId}`}</Text>
      {workout ? (
        <View style={styles.metaCard}>
          <Text style={styles.meta}>Date: {workout.log_date}</Text>
          <Text style={styles.meta}>Started: {workout.started_at}</Text>
          <Text style={styles.meta}>Completed: {workout.completed_at ?? "Not completed"}</Text>
          {workout.notes ? <Text style={styles.meta}>Notes: {workout.notes}</Text> : null}
        </View>
      ) : null}
      <Text style={styles.section}>Exercises</Text>
      {exercises.map((item) => (
        <View key={item.id} style={styles.row}>
          <Text style={styles.title}>{item.exercise_name}</Text>
          <Text style={styles.meta}>
            {item.sets ?? "-"} sets x {item.reps ?? "-"} reps @ {item.weight ?? "-"} kg
          </Text>
          {item.notes ? <Text style={styles.meta}>{item.notes}</Text> : null}
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 8 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  section: { fontSize: 16, fontWeight: "600", marginTop: 8 },
  metaCard: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, gap: 4 },
  row: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10 },
  title: { fontSize: 14, fontWeight: "600" },
  meta: { fontSize: 12, color: "#6b7280" },
});
