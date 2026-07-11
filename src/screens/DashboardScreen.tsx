import { useCallback, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import { QuickActionButton } from "../components/QuickActionButton";
import { StatCard } from "../components/StatCard";
import { addWaterLog, addWeight, getDailySummary, getGoals } from "../db/repository";
import { RootStackParamList } from "../navigation/types";
import { formatWaterDisplay } from "../utils/format";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const DashboardScreen = () => {
  const db = useDatabase();
  const navigation = useNavigation<Nav>();
  const [summary, setSummary] = useState({
    calories: 0,
    protein: 0,
    water_ml: 0,
    has_completed_workout: false,
  });
  const [targets, setTargets] = useState({ calories: 2300, protein: 160, water: 2500 });
  const [customWater, setCustomWater] = useState("");
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [weightInput, setWeightInput] = useState("");
  const [showWeightModal, setShowWeightModal] = useState(false);

  const refresh = useCallback(async () => {
    const [daily, goals] = await Promise.all([getDailySummary(db), getGoals(db)]);
    setSummary(daily);
    if (goals) {
      setTargets({
        calories: goals.calorie_target,
        protein: goals.protein_target,
        water: goals.water_target_ml,
      });
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const addWater = async (amount: number) => {
    if (amount <= 0) return;
    await addWaterLog(db, amount);
    await refresh();
  };

  const proteinRemaining = Math.max(0, targets.protein - summary.protein);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Today</Text>
      <View style={styles.grid}>
        <StatCard
          label="Calories"
          value={`${Math.round(summary.calories).toLocaleString()} / ${Math.round(targets.calories).toLocaleString()} kcal`}
        />
        <StatCard
          label="Protein"
          value={`${Math.round(summary.protein)}g / ${Math.round(targets.protein)}g`}
          helper={`Remaining: ${Math.round(proteinRemaining)}g`}
          prominent
        />
        <StatCard label="Water" value={formatWaterDisplay(summary.water_ml, targets.water)} />
        <StatCard label="Workout" value={summary.has_completed_workout ? "Completed" : "Not completed"} />
      </View>

      <Text style={styles.sectionTitle}>Quick actions</Text>
      <View style={styles.actionWrap}>
        <QuickActionButton title="Add Food" onPress={() => navigation.navigate("Food")} />
        <QuickActionButton title="+250ml" onPress={() => addWater(250)} />
        <QuickActionButton title="+500ml" onPress={() => addWater(500)} />
        <QuickActionButton title="+750ml" onPress={() => addWater(750)} />
      </View>
      <View style={styles.actionWrap}>
        <QuickActionButton title="Custom Water" onPress={() => setShowWaterModal(true)} />
        <QuickActionButton title="Start Workout" onPress={() => navigation.navigate("WorkoutSession")} />
        <QuickActionButton title="Add Weight" onPress={() => setShowWeightModal(true)} />
      </View>

      <Modal visible={showWaterModal} transparent animationType="fade" onRequestClose={() => setShowWaterModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowWaterModal(false)}>
          <Pressable style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add custom water (ml)</Text>
            <TextInput
              value={customWater}
              onChangeText={setCustomWater}
              keyboardType="numeric"
              placeholder="e.g. 350"
              style={styles.input}
            />
            <Pressable
              style={styles.primaryButton}
              onPress={async () => {
                await addWater(Number(customWater));
                setCustomWater("");
                setShowWaterModal(false);
              }}
            >
              <Text style={styles.primaryButtonText}>Add</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showWeightModal} transparent animationType="fade" onRequestClose={() => setShowWeightModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowWeightModal(false)}>
          <Pressable style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add weight (kg)</Text>
            <TextInput
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="decimal-pad"
              placeholder="e.g. 73.5"
              style={styles.input}
            />
            <Pressable
              style={styles.primaryButton}
              onPress={async () => {
                const value = Number(weightInput);
                if (!value) return;
                await addWeight(db, value);
                setWeightInput("");
                setShowWeightModal(false);
                await refresh();
              }}
            >
              <Text style={styles.primaryButtonText}>Save</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 26, fontWeight: "700", color: "#111827" },
  sectionTitle: { fontSize: 16, fontWeight: "600", color: "#111827", marginTop: 8 },
  grid: { gap: 10 },
  actionWrap: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "center", padding: 24 },
  modalCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, gap: 10 },
  modalTitle: { fontSize: 16, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10 },
  primaryButton: { backgroundColor: "#2563eb", padding: 12, borderRadius: 8, alignItems: "center" },
  primaryButtonText: { color: "#fff", fontWeight: "600" },
});
