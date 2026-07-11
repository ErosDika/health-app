import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { RouteProp, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ModalSheet } from "../components/ui/ModalSheet";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { addExercise, addSet, completeWorkout, getWorkoutDetail, updateSet } from "../services/dataService";
import { RootStackParamList } from "../navigation/types";
import { colors, layout, radius, spacing, typography } from "../theme";

type Route = RouteProp<RootStackParamList, "WorkoutSession">;

type SetRow = { id: string; set_number: number; reps: number | null; weight_kg: number | null; completed: boolean };
type Exercise = { id: string; exercise_name: string; sets: SetRow[] };

export const WorkoutSessionScreen = () => {
  const { params } = useRoute<Route>();
  const navigation = useNavigation();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workoutName, setWorkoutName] = useState("");
  const [completed, setCompleted] = useState(false);
  const [addExOpen, setAddExOpen] = useState(false);
  const [exName, setExName] = useState("");
  const [finishing, setFinishing] = useState(false);

  const load = useCallback(async () => {
    const { workout, exercises: ex } = await getWorkoutDetail(params.workoutId);
    setWorkoutName(workout?.name ?? "Workout");
    setCompleted(workout?.completed ?? false);
    setExercises(ex as Exercise[]);
  }, [params.workoutId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addExerciseRow = async () => {
    if (!exName.trim()) return;
    const ex = await addExercise(params.workoutId, exName.trim(), exercises.length);
    if (ex.id) await addSet(ex.id, 1);
    setAddExOpen(false);
    setExName("");
    load();
  };

  const addSetRow = async (exerciseId: string, currentSets: number) => {
    await addSet(exerciseId, currentSets + 1);
    load();
  };

  const toggleSet = async (set: SetRow) => {
    await updateSet(set.id, { completed: !set.completed });
    load();
  };

  const updateSetField = async (set: SetRow, field: "reps" | "weight_kg", value: string) => {
    await updateSet(set.id, { [field]: Number(value) || 0 });
    load();
  };

  const finish = async () => {
    setFinishing(true);
    await completeWorkout(params.workoutId);
    setCompleted(true);
    setFinishing(false);
    navigation.goBack();
  };

  const completedSets = exercises.reduce((s, ex) => s + ex.sets.filter((set) => set.completed).length, 0);
  const totalSets = exercises.reduce((s, ex) => s + ex.sets.length, 0);

  return (
    <Screen>
      <PageHeader
        title={workoutName}
        subtitle={completed ? "Completed" : "In progress"}
        badge={totalSets > 0 ? `${completedSets}/${totalSets} sets done` : undefined}
      />

      {exercises.length > 0 ? (
        exercises.map((ex) => (
          <Card key={ex.id} style={styles.exCard}>
            <Text style={styles.exName}>{ex.exercise_name}</Text>
            <View style={styles.setHeader}>
              <Text style={styles.col}>Set</Text>
              <Text style={styles.col}>kg</Text>
              <Text style={styles.col}>Reps</Text>
              <Text style={styles.col}>✓</Text>
            </View>
            {ex.sets.map((s) => (
              <View key={s.id} style={styles.setRow}>
                <Text style={styles.setNum}>{s.set_number}</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  defaultValue={String(s.weight_kg ?? 0)}
                  onEndEditing={(e) => updateSetField(s, "weight_kg", e.nativeEvent.text)}
                  placeholderTextColor={colors.textMuted}
                />
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  defaultValue={String(s.reps ?? 0)}
                  onEndEditing={(e) => updateSetField(s, "reps", e.nativeEvent.text)}
                  placeholderTextColor={colors.textMuted}
                />
                <Pressable onPress={() => toggleSet(s)} style={[styles.check, s.completed && styles.checkDone]}>
                  <Text style={s.completed ? styles.checkMark : undefined}>{s.completed ? "✓" : ""}</Text>
                </Pressable>
              </View>
            ))}
            <Button label="Add set" variant="chip" onPress={() => addSetRow(ex.id, ex.sets.length)} />
          </Card>
        ))
      ) : (
        <EmptyState icon="🏋" title="No exercises yet" message="Add your first exercise to start logging sets" />
      )}

      <Button label="Add exercise" variant="secondary" fullWidth onPress={() => setAddExOpen(true)} />
      {!completed && (
        <Button label="Finish workout" fullWidth loading={finishing} onPress={finish} />
      )}

      <ModalSheet visible={addExOpen} onClose={() => setAddExOpen(false)} title="Add exercise">
        <TextField label="Exercise name" value={exName} onChangeText={setExName} placeholder="e.g. Bench Press" />
        <Button label="Add" fullWidth onPress={addExerciseRow} style={{ marginTop: spacing.md }} />
      </ModalSheet>
    </Screen>
  );
};

const styles = StyleSheet.create({
  exCard: { gap: spacing.sm },
  exName: { ...typography.h3, color: colors.text },
  setHeader: { flexDirection: "row", marginTop: spacing.sm },
  col: { flex: 1, ...typography.micro, color: colors.textMuted, textAlign: "center" },
  setRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  setNum: { flex: 1, textAlign: "center", color: colors.textMuted },
  input: {
    flex: 1,
    backgroundColor: colors.cardSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    color: colors.text,
    textAlign: "center",
    padding: spacing.sm,
    minHeight: layout.minTapTarget,
    fontSize: 15,
  },
  check: {
    flex: 1,
    minHeight: layout.minTapTarget,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkDone: { backgroundColor: colors.proteinTint, borderColor: colors.accent },
  checkMark: { color: colors.accent, fontWeight: "800", fontSize: 16 },
});
