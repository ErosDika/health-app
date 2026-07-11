import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useDatabase } from "../db/useDatabase";
import {
  addWorkoutExercise,
  completeWorkout,
  getActiveWorkout,
  getPreviousExercisePerformance,
  getWorkoutExercises,
  startWorkout,
} from "../db/repository";
import { PreviousExercisePerformance, WorkoutExercise } from "../types";

const emptyExercise = { exercise_name: "", sets: "", reps: "", weight: "", notes: "" };

const formatPerformance = (perf: PreviousExercisePerformance) => {
  if (perf.weight) return `${perf.weight} kg × ${perf.reps ?? "?"}`;
  if (perf.reps) return `${perf.reps} reps`;
  return null;
};

const computeDelta = (
  previous: PreviousExercisePerformance | null,
  current: { weight: number | null; reps: number | null }
) => {
  if (!previous) return null;
  if (current.weight && previous.weight) {
    const diff = current.weight - previous.weight;
    if (Math.abs(diff) < 0.01) return "Same weight";
    return diff > 0 ? `+${diff.toFixed(1)} kg` : `${diff.toFixed(1)} kg`;
  }
  if (current.reps && previous.reps) {
    const diff = current.reps - previous.reps;
    if (diff === 0) return "Same reps";
    return diff > 0 ? `+${diff} reps` : `${diff} reps`;
  }
  return null;
};

export const WorkoutSessionScreen = () => {
  const db = useDatabase();
  const [activeWorkoutId, setActiveWorkoutId] = useState<number | null>(null);
  const [workoutName, setWorkoutName] = useState("");
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [exerciseForm, setExerciseForm] = useState(emptyExercise);
  const [previousPerf, setPreviousPerf] = useState<PreviousExercisePerformance | null>(null);

  const refresh = useCallback(async () => {
    const active = await getActiveWorkout(db);
    setActiveWorkoutId(active?.id ?? null);
    setWorkoutName(active?.notes ?? "");
    if (active?.id) {
      setExercises(await getWorkoutExercises(db, active.id));
    } else {
      setExercises([]);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  useEffect(() => {
    const name = exerciseForm.exercise_name.trim();
    if (!name || name.length < 2) {
      setPreviousPerf(null);
      return;
    }
    const timer = setTimeout(async () => {
      const perf = await getPreviousExercisePerformance(db, name, activeWorkoutId);
      setPreviousPerf(perf);
    }, 300);
    return () => clearTimeout(timer);
  }, [db, exerciseForm.exercise_name, activeWorkoutId]);

  const currentEntry = useMemo(
    () => ({
      weight: Number(exerciseForm.weight) || null,
      reps: Number(exerciseForm.reps) || null,
    }),
    [exerciseForm.weight, exerciseForm.reps]
  );

  const progressDelta = computeDelta(previousPerf, currentEntry);

  const onStart = async () => {
    if (activeWorkoutId) return;
    const id = await startWorkout(db, workoutName);
    setActiveWorkoutId(id);
    await refresh();
  };

  const onAddExercise = async () => {
    if (!activeWorkoutId || !exerciseForm.exercise_name.trim()) return;
    await addWorkoutExercise(db, activeWorkoutId, {
      exercise_name: exerciseForm.exercise_name.trim(),
      sets: Number(exerciseForm.sets) || null,
      reps: Number(exerciseForm.reps) || null,
      weight: Number(exerciseForm.weight) || null,
      notes: exerciseForm.notes || null,
      sort_order: exercises.length,
    });
    setExerciseForm(emptyExercise);
    setPreviousPerf(null);
    await refresh();
  };

  const onComplete = async () => {
    if (!activeWorkoutId) return;
    await completeWorkout(db, activeWorkoutId, workoutName.trim() || undefined);
    Alert.alert("Workout completed");
    setActiveWorkoutId(null);
    setWorkoutName("");
    setExercises([]);
    await refresh();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Workout session</Text>
      {!activeWorkoutId ? (
        <>
          <TextInput
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholder="Workout name (e.g. Chest + Triceps)"
            style={styles.input}
          />
          <Pressable style={styles.primaryButton} onPress={onStart}>
            <Text style={styles.primaryText}>Start Workout</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.activeLabel}>{workoutName.trim() || `Active workout #${activeWorkoutId}`}</Text>
          <TextInput
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholder="Workout name"
            style={styles.input}
          />
        </>
      )}

      {activeWorkoutId ? (
        <>
          <View style={styles.card}>
            <Text style={styles.subheader}>Add exercise</Text>
            <TextInput
              value={exerciseForm.exercise_name}
              onChangeText={(v) => setExerciseForm((p) => ({ ...p, exercise_name: v }))}
              placeholder="Exercise name"
              style={styles.input}
            />
            {previousPerf && formatPerformance(previousPerf) ? (
              <Text style={styles.lastTime}>Last time: {formatPerformance(previousPerf)}</Text>
            ) : null}
            <View style={styles.rowInputs}>
              <TextInput
                value={exerciseForm.sets}
                onChangeText={(v) => setExerciseForm((p) => ({ ...p, sets: v }))}
                placeholder="Sets"
                keyboardType="numeric"
                style={[styles.input, styles.small]}
              />
              <TextInput
                value={exerciseForm.reps}
                onChangeText={(v) => setExerciseForm((p) => ({ ...p, reps: v }))}
                placeholder="Reps"
                keyboardType="numeric"
                style={[styles.input, styles.small]}
              />
              <TextInput
                value={exerciseForm.weight}
                onChangeText={(v) => setExerciseForm((p) => ({ ...p, weight: v }))}
                placeholder="Weight (kg)"
                keyboardType="numeric"
                style={[styles.input, styles.small]}
              />
            </View>
            {(currentEntry.weight || currentEntry.reps) && (
              <View style={styles.deltaBox}>
                <Text style={styles.deltaToday}>
                  Today: {currentEntry.weight ? `${currentEntry.weight} kg` : ""}
                  {currentEntry.weight && currentEntry.reps ? " × " : ""}
                  {currentEntry.reps ? `${currentEntry.reps}` : ""}
                  {!currentEntry.weight && currentEntry.reps ? " reps" : ""}
                </Text>
                {progressDelta ? <Text style={styles.deltaProgress}>Progress: {progressDelta}</Text> : null}
              </View>
            )}
            <TextInput
              value={exerciseForm.notes}
              onChangeText={(v) => setExerciseForm((p) => ({ ...p, notes: v }))}
              placeholder="Notes"
              style={styles.input}
            />
            <Pressable style={styles.secondaryButton} onPress={onAddExercise}>
              <Text style={styles.secondaryText}>Add Exercise</Text>
            </Pressable>
          </View>

          <Text style={styles.subheader}>Exercises</Text>
          <FlatList
            data={exercises}
            keyExtractor={(item) => String(item.id)}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.exerciseRow}>
                <Text style={styles.exerciseName}>{item.exercise_name}</Text>
                <Text style={styles.exerciseMeta}>
                  {item.sets ?? "-"} sets × {item.reps ?? "-"} reps
                  {item.weight ? ` × ${item.weight}kg` : ""}
                </Text>
                {item.notes ? <Text style={styles.exerciseMeta}>{item.notes}</Text> : null}
              </View>
            )}
          />

          <Pressable style={styles.primaryButton} onPress={onComplete}>
            <Text style={styles.primaryText}>Mark Complete</Text>
          </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 10, paddingBottom: 24 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  subheader: { fontSize: 16, fontWeight: "600", color: "#111827" },
  activeLabel: { fontSize: 14, color: "#2563eb", fontWeight: "600" },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, gap: 8 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 8, backgroundColor: "#fff" },
  rowInputs: { flexDirection: "row", gap: 8 },
  small: { flex: 1 },
  lastTime: { fontSize: 13, color: "#6b7280", fontStyle: "italic" },
  deltaBox: { backgroundColor: "#f0fdf4", borderRadius: 8, padding: 8, gap: 2 },
  deltaToday: { fontSize: 13, fontWeight: "600", color: "#166534" },
  deltaProgress: { fontSize: 13, color: "#15803d" },
  exerciseRow: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, marginTop: 6 },
  exerciseName: { fontSize: 14, fontWeight: "600" },
  exerciseMeta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  primaryButton: { backgroundColor: "#2563eb", borderRadius: 8, padding: 12, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "600" },
  secondaryButton: { backgroundColor: "#ecfeff", borderRadius: 8, padding: 10, alignItems: "center" },
  secondaryText: { color: "#0e7490", fontWeight: "600" },
});
