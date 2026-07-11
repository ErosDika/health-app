import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, radius, spacing, typography } from "../../theme";

type Props = {
  label: string;
  value: string | number;
  unit?: string;
  icon?: string;
  color?: string;
  style?: ViewStyle;
};

export const StatCard = ({ label, value, unit, icon, color = colors.text, style }: Props) => (
  <View style={[styles.card, style]}>
    {icon ? <Text style={styles.icon}>{icon}</Text> : null}
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.value, { color }]}>
      {value}
      {unit ? <Text style={styles.unit}> {unit}</Text> : null}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 120,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  icon: { fontSize: 20 },
  label: { ...typography.micro, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.6 },
  value: { ...typography.h2, fontWeight: "800" },
  unit: { ...typography.caption, color: colors.textMuted, fontWeight: "500" },
});
