import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { ModalSheet } from "../components/ui/ModalSheet";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { SectionHeader } from "../components/ui/SectionHeader";
import { TextField } from "../components/ui/TextField";
import { createWorkout, getWorkouts } from "../services/dataService";
import { RootStackParamList } from "../navigation/types";
import { Workout } from "../types/app";
import { colors, spacing, typography } from "../theme";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const WorkoutHomeScreen = () => {
  const { user } = useAuth();
  const navigation = useNavigation<Nav>();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [starting, setStarting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setWorkouts(await getWorkouts(user.id, 8));
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const start = async () => {
    if (!user || !name.trim()) return;
    setStarting(true);
    const { id, error } = await createWorkout(user.id, name.trim());
    setStarting(false);
    if (error || !id) return;
    setModal(false);
    setName("");
    navigation.navigate("WorkoutSession", { workoutId: id });
  };

  const today = new Date().toISOString().slice(0, 10);
  const todayWorkout = workouts.find((w) => w.date === today);

  return (
    <Screen>
      <PageHeader title="Workout" subtitle="Track sets, reps, and weight" />

      <Card accent={!todayWorkout?.completed}>
        <Text style={styles.statusLabel}>Today</Text>
        <Text style={styles.status}>
          {todayWorkout?.completed ? "✓ Workout completed today" : "No workout completed today"}
        </Text>
        <Button label="Start Workout" fullWidth onPress={() => setModal(true)} style={{ marginTop: spacing.lg }} />
      </Card>

      <SectionHeader title="Recent workouts" subtitle="Tap to continue or review" />
      {workouts.length > 0 ? (
        workouts.map((w) => (
          <Card key={w.id} onPress={() => navigation.navigate("WorkoutSession", { workoutId: w.id })}>
            <View style={styles.historyRow}>
              <View style={styles.historyIcon}>
                <Text style={styles.historyEmoji}>🏋</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.wName}>{w.name ?? "Workout"}</Text>
                <Text style={styles.wMeta}>
                  {w.date} · {w.completed ? "Completed" : "In progress"}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="🏋" title="No workouts yet" message="Start your first workout to build your history" />
      )}

      <ModalSheet visible={modal} onClose={() => setModal(false)} title="New workout" subtitle="Name your session">
        <TextField label="Workout name" value={name} onChangeText={setName} placeholder="e.g. Chest + Triceps" />
        <Button label="Start" fullWidth loading={starting} onPress={start} style={{ marginTop: spacing.md }} />
      </ModalSheet>
    </Screen>
  );
};

const styles = StyleSheet.create({
  statusLabel: { ...typography.micro, color: colors.accent, textTransform: "uppercase", letterSpacing: 1 },
  status: { ...typography.body, color: colors.text, fontWeight: "600", marginTop: 4 },
  historyRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  historyIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.proteinTint,
    alignItems: "center",
    justifyContent: "center",
  },
  historyEmoji: { fontSize: 22 },
  wName: { ...typography.h3, color: colors.text },
  wMeta: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  chevron: { ...typography.h2, color: colors.textMuted },
});
