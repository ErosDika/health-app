import { Image, Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "../../theme";
import { bodyStyle, displayStyle } from "../../theme/typography";
import { focusRing } from "../../theme/focus";
import { inferFoodCategory, sourceLabel } from "../../utils/foodCategory";
import { TrackedStat } from "./TrackedStat";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export type FoodPhotoCardProps = {
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  imageUrl?: string | null;
  source?: string | null;
  grams?: number | null;
  subtitle?: string | null;
  onPress?: () => void;
  compact?: boolean;
  style?: ViewStyle;
};

export const FoodPhotoCard = ({
  name,
  calories,
  protein = 0,
  carbs = 0,
  fat,
  imageUrl,
  source,
  grams,
  subtitle,
  onPress,
  compact,
  style,
}: FoodPhotoCardProps) => {
  const reducedMotion = useReducedMotion();
  const visual = inferFoodCategory(name, protein, carbs);
  const src = sourceLabel(source);

  const content = (
    <>
      <View style={[styles.thumb, compact && styles.thumbCompact, { backgroundColor: visual.tint }]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={styles.icon}>{visual.icon}</Text>
        )}
      </View>
      <View style={styles.body}>
        <Text style={[styles.name, compact && styles.nameCompact]} numberOfLines={2}>
          {name}
        </Text>
        <View style={styles.statsRow}>
          <TrackedStat value={Math.round(calories)} unit=" kcal" style={styles.calStat} />
          {protein > 0 ? (
            <Text style={styles.macroChip}>
              <TrackedStat value={Math.round(protein)} unit="g P" style={styles.macroStat} />
            </Text>
          ) : null}
        </View>
        <View style={styles.metaRow}>
          {grams ? <Text style={styles.meta}><TrackedStat value={Math.round(grams)} unit="g" style={styles.metaStat} /></Text> : null}
          {fat !== undefined && fat > 0 ? <Text style={styles.meta}>{Math.round(fat)}g fat</Text> : null}
          {carbs > 0 ? <Text style={styles.meta}>{Math.round(carbs)}g carbs</Text> : null}
        </View>
        {(src || subtitle) && (
          <Text style={styles.source} numberOfLines={1}>
            {[src, subtitle, visual.label].filter(Boolean).join(" · ")}
          </Text>
        )}
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed, hovered, focused }) => [
          styles.card,
          compact && styles.cardCompact,
          !reducedMotion && hovered && styles.hovered,
          pressed && styles.pressed,
          focusRing(focused),
          style,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[styles.card, compact && styles.cardCompact, style]}>{content}</View>;
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.card,
  },
  cardCompact: { padding: spacing.sm, gap: spacing.sm },
  hovered: { ...shadows.cardHover, borderColor: colors.proteinBorder },
  pressed: { opacity: 0.94, transform: [{ scale: 0.99 }] },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbCompact: { width: 56, height: 56 },
  image: { width: "100%", height: "100%" },
  icon: { fontSize: 28 },
  body: { flex: 1, minWidth: 0, gap: 4 },
  name: { ...bodyStyle("subheading"), color: colors.text, fontSize: 15 },
  nameCompact: { fontSize: 14 },
  statsRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: spacing.sm },
  calStat: { color: colors.calories, fontSize: 16, fontWeight: "600" },
  macroChip: { backgroundColor: colors.proteinTint, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  macroStat: { color: colors.protein, fontSize: 13 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  meta: { ...bodyStyle("caption"), color: colors.textMuted },
  metaStat: { fontSize: 12, color: colors.textMuted },
  source: { ...bodyStyle("caption"), color: colors.textMuted, marginTop: 2 },
});
