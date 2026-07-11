import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../../theme";
import { ProgressBar } from "./ProgressBar";

type Props = {
  label: string;
  icon: string;
  current: number;
  target: number;
  unit?: string;
  color?: string;
};

export const MacroCard = ({ label, icon, current, target, unit = "g", color = colors.protein }: Props) => {
  const remaining = Math.max(0, target - current);
  const progress = target > 0 ? Math.min(1, current / target) : 0;

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={[styles.value, { color }]}>
        {Math.round(current)}
        <Text style={styles.goal}> / {Math.round(target)}{unit}</Text>
      </Text>
      <Text style={styles.remain}>{remaining > 0 ? `${Math.round(remaining)}${unit} left` : "Goal reached"}</Text>
      <ProgressBar progress={progress} color={color} height={6} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 100,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  icon: { fontSize: 16 },
  label: { ...typography.micro, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.8 },
  value: { ...typography.statMd, color: colors.text },
  goal: { ...typography.caption, color: colors.textMuted, fontWeight: "500" },
  remain: { ...typography.micro, color: colors.textSecondary },
});
