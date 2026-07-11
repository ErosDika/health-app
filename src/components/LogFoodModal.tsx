import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";
import { bodyStyle, displayStyle, trackedStyle } from "../theme/typography";
import { Button } from "./ui/Button";
import { TextField } from "./ui/TextField";
import { FoodPhotoCard } from "./ui/FoodPhotoCard";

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
    imageUrl?: string | null;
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
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {food ? (
            <FoodPhotoCard
              name={food.name}
              calories={food.caloriesPer100g}
              protein={food.proteinPer100g}
              carbs={food.carbsPer100g}
              fat={food.fatPer100g}
              imageUrl={food.imageUrl}
              source="database"
              subtitle="Per 100g"
            />
          ) : null}
          <TextField value={grams} onChangeText={setGrams} keyboardType="numeric" placeholder="Grams" label="Portion size (g)" />
          <View style={styles.liveBox}>
            <Text style={styles.liveLabel}>Scaled totals</Text>
            <Text style={styles.live}>
              <Text style={trackedStyle("tracked")}>
                {Math.round(qty)}g → {Math.round(scaled?.calories ?? 0)} kcal · {Math.round(scaled?.protein ?? 0)}p ·{" "}
                {Math.round(scaled?.carbs ?? 0)}c · {Math.round(scaled?.fat ?? 0)}f
              </Text>
            </Text>
          </View>
          <View style={styles.actions}>
            <Button label="Cancel" variant="secondary" onPress={onClose} style={styles.half} />
            <Button
              label="Log food"
              onPress={async () => {
                await onConfirm(qty);
                onClose();
                setGrams("100");
              }}
              style={styles.half}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: "center", padding: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: { ...displayStyle("heading"), color: colors.text },
  subtitle: { ...bodyStyle("caption"), color: colors.textMuted },
  liveBox: { backgroundColor: colors.bg, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs, borderWidth: 1, borderColor: colors.border },
  liveLabel: { ...bodyStyle("micro"), color: colors.textMuted, textTransform: "uppercase" },
  live: { ...bodyStyle("body"), color: colors.protein, fontWeight: "600" },
  actions: { flexDirection: "row", gap: spacing.sm },
  half: { flex: 1 },
});
