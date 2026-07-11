import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from "react-native";
import { colors, layout, radius, spacing, typography } from "../../theme";

type Variant = "primary" | "secondary" | "ghost" | "chip" | "danger";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  style?: ViewStyle;
  small?: boolean;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
};

export const Button = ({ label, onPress, variant = "primary", style, small, loading, disabled, fullWidth }: Props) => (
  <Pressable
    onPress={onPress}
    disabled={disabled || loading}
    style={({ pressed, hovered }) => [
      styles.base,
      styles[variant],
      small && styles.small,
      fullWidth && styles.full,
      (pressed || hovered) && variant === "primary" && styles.primaryPressed,
      (pressed || hovered) && variant === "secondary" && styles.secondaryPressed,
      (disabled || loading) && styles.disabled,
      style,
    ]}
  >
    {loading ? (
      <ActivityIndicator color={variant === "primary" ? "#052E16" : colors.accent} size="small" />
    ) : (
      <Text style={[styles.text, styles[`${variant}Text`], small && styles.smallText]}>{label}</Text>
    )}
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    minHeight: layout.minTapTarget,
  },
  full: { width: "100%" },
  small: { minHeight: 40, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, borderRadius: radius.md },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.cardSecondary, borderWidth: 1, borderColor: colors.border },
  ghost: { backgroundColor: "transparent" },
  chip: { backgroundColor: colors.cardSecondary, borderWidth: 1, borderColor: colors.border, minHeight: 40, borderRadius: radius.pill },
  danger: { backgroundColor: colors.dangerTint, borderWidth: 1, borderColor: colors.danger },
  text: { ...typography.caption, fontWeight: "700", fontSize: 15 },
  primaryText: { color: "#052E16" },
  secondaryText: { color: colors.text },
  ghostText: { color: colors.accent },
  chipText: { color: colors.text, fontSize: 13 },
  dangerText: { color: colors.danger },
  smallText: { fontSize: 13 },
  primaryPressed: { backgroundColor: colors.accentHover },
  secondaryPressed: { borderColor: colors.accent, backgroundColor: colors.proteinTint },
  disabled: { opacity: 0.5 },
});
