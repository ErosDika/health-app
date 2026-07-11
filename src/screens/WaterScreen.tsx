import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { CircularProgress } from "../components/ui/CircularProgress";
import { EmptyState } from "../components/ui/EmptyState";
import { ModalSheet } from "../components/ui/ModalSheet";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { SectionHeader } from "../components/ui/SectionHeader";
import { TextField } from "../components/ui/TextField";
import { addWater, getWaterToday, updateProfile } from "../services/dataService";
import { WaterEntry } from "../types/app";
import { colors, spacing, typography } from "../theme";
import { clampProgress } from "../utils/greeting";
import { formatLiters } from "../utils/format";

export const WaterScreen = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [customMl, setCustomMl] = useState("");
  const [goalOpen, setGoalOpen] = useState(false);
  const [goalMl, setGoalMl] = useState(String(profile?.water_goal_ml ?? 2500));

  const total = entries.reduce((s, e) => s + e.amount_ml, 0);
  const goal = profile?.water_goal_ml ?? 2500;
  const pct = Math.round(clampProgress(total, goal) * 100);

  const load = useCallback(async () => {
    if (!user) return;
    setEntries(await getWaterToday(user.id));
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const log = async (ml: number) => {
    if (!user || ml <= 0) return;
    await addWater(user.id, ml);
    load();
  };

  const saveGoal = async () => {
    if (!user) return;
    await updateProfile(user.id, { water_goal_ml: Number(goalMl) || 2500 });
    await refreshProfile();
    setGoalOpen(false);
  };

  const statusText =
    total >= goal
      ? "🎉 Goal reached!"
      : total >= goal * 0.8
        ? "Water is on track"
        : `${formatLiters(Math.max(0, goal - total))} to go`;

  return (
    <Screen>
      <PageHeader title="Water" subtitle="Stay hydrated throughout the day" />

      <Card style={styles.hero}>
        <CircularProgress
          progress={clampProgress(total, goal)}
          size={160}
          strokeWidth={14}
          color={colors.water}
          label={formatLiters(total)}
          sublabel={`of ${formatLiters(goal)}`}
        />
        <Text style={styles.pct}>{pct}% of daily goal</Text>
        <Text style={styles.status}>{statusText}</Text>
      </Card>

      <View style={styles.quick}>
        <Button label="+250 ml" fullWidth onPress={() => log(250)} style={styles.quickBtn} />
        <Button label="+500 ml" variant="secondary" fullWidth onPress={() => log(500)} style={styles.quickBtn} />
        <Button label="+750 ml" variant="secondary" fullWidth onPress={() => log(750)} style={styles.quickBtn} />
      </View>

      <View style={styles.extraActions}>
        <Button label="Custom amount" variant="chip" onPress={() => setCustomOpen(true)} />
        <Button label="Edit daily goal" variant="ghost" onPress={() => { setGoalMl(String(goal)); setGoalOpen(true); }} />
      </View>

      <SectionHeader title="Today's history" />
      {entries.length > 0 ? (
        entries.map((e) => (
          <Card key={e.id} style={styles.entryCard}>
            <Text style={styles.entryIcon}>💧</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.entry}>+{e.amount_ml} ml</Text>
              <Text style={styles.entryTime}>
                {new Date(e.created_at).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="💧" title="No water logged yet" message="Tap a quick-add button above" />
      )}

      <ModalSheet visible={customOpen} onClose={() => setCustomOpen(false)} title="Custom amount">
        <TextField label="Amount (ml)" value={customMl} onChangeText={setCustomMl} keyboardType="numeric" placeholder="e.g. 350" />
        <Button
          label="Add water"
          fullWidth
          onPress={() => {
            log(Number(customMl) || 0);
            setCustomOpen(false);
            setCustomMl("");
          }}
          style={{ marginTop: spacing.md }}
        />
      </ModalSheet>

      <ModalSheet visible={goalOpen} onClose={() => setGoalOpen(false)} title="Water goal">
        <TextField label="Daily goal (ml)" value={goalMl} onChangeText={setGoalMl} keyboardType="numeric" />
        <Button label="Save goal" fullWidth onPress={saveGoal} style={{ marginTop: spacing.md }} />
      </ModalSheet>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: "center", gap: spacing.md, padding: spacing.xxl },
  pct: { ...typography.h3, color: colors.water, fontWeight: "700" },
  status: { ...typography.body, color: colors.textSecondary },
  quick: { gap: spacing.sm },
  quickBtn: { minHeight: 52 },
  extraActions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, justifyContent: "center" },
  entryCard: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  entryIcon: { fontSize: 24 },
  entry: { ...typography.body, color: colors.text, fontWeight: "600" },
  entryTime: { ...typography.micro, color: colors.textMuted },
});
