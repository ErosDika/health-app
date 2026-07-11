import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, layout, radius, spacing, typography } from "../../theme";

type Props = { icon: string; label: string; onPress?: () => void; color?: string };

export const QuickActionButton = ({ icon, label, onPress, color = colors.accent }: Props) => (
  <Pressable style={({ pressed }) => [styles.btn, pressed && styles.pressed]} onPress={onPress}>
    <View style={[styles.iconWrap, { backgroundColor: `${color}22` }]}>
      <Text style={styles.icon}>{icon}</Text>
    </View>
    <Text style={styles.label}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.sm,
    minHeight: layout.minTapTarget + 24,
  },
  pressed: { opacity: 0.9, backgroundColor: colors.cardSecondary },
  iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  icon: { fontSize: 22 },
  label: { ...typography.caption, color: colors.text, fontWeight: "700", textAlign: "center" },
});
