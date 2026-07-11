import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useMemo, useState } from "react";

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  food: {
    name: string;
    caloriesPer100g: number;
    proteinPer100g: number;
    carbsPer100g: number;
    fatPer100g: number;
  } | null;
  onClose: () => void;
  onConfirm: (grams: number) => Promise<void> | void;
};

export const LogFoodModal = ({ visible, title, subtitle, food, onClose, onConfirm }: Props) => {
  const [grams, setGrams] = useState("100");
  const qty = Number(grams) > 0 ? Number(grams) : 100;

  const scaled = useMemo(() => {
    if (!food) return null;
    return {
      calories: (food.caloriesPer100g * qty) / 100,
      protein: (food.proteinPer100g * qty) / 100,
      carbs: (food.carbsPer100g * qty) / 100,
      fat: (food.fatPer100g * qty) / 100,
    };
  }, [food, qty]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <Text style={styles.foodName}>{food?.name ?? ""}</Text>
          <Text style={styles.meta}>
            Per 100g: {Math.round(food?.caloriesPer100g ?? 0)} kcal | {Math.round(food?.proteinPer100g ?? 0)}p |{" "}
            {Math.round(food?.carbsPer100g ?? 0)}c | {Math.round(food?.fatPer100g ?? 0)}f
          </Text>
          <TextInput value={grams} onChangeText={setGrams} keyboardType="numeric" style={styles.input} placeholder="grams" />
          <Text style={styles.live}>
            {Math.round(qty)}g -> {Math.round(scaled?.calories ?? 0)} kcal, {Math.round(scaled?.protein ?? 0)}p,{" "}
            {Math.round(scaled?.carbs ?? 0)}c, {Math.round(scaled?.fat ?? 0)}f
          </Text>
          <Pressable
            style={styles.button}
            onPress={async () => {
              await onConfirm(qty);
              onClose();
              setGrams("100");
            }}
          >
            <Text style={styles.buttonText}>Log food</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "center", padding: 24 },
  card: { backgroundColor: "#fff", borderRadius: 10, padding: 14, gap: 8 },
  title: { fontSize: 16, fontWeight: "700" },
  subtitle: { fontSize: 12, color: "#6b7280" },
  foodName: { fontSize: 15, fontWeight: "600" },
  meta: { fontSize: 12, color: "#6b7280" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 8 },
  live: { fontSize: 13, color: "#111827" },
  button: { backgroundColor: "#2563eb", padding: 10, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
});
