import { ReactNode } from "react";
import { Pressable, StyleSheet, View, ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "../../theme";

type Props = {
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  accent?: boolean;
  secondary?: boolean;
};

export const Card = ({ children, style, onPress, accent, secondary }: Props) => {
  const content = (
    <View style={[styles.card, secondary && styles.secondary, accent && styles.accent, style]}>{children}</View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
        {content}
      </Pressable>
    );
  }
  return content;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadows.card,
  },
  secondary: { backgroundColor: colors.cardSecondary },
  accent: { borderColor: colors.proteinBorder, backgroundColor: colors.proteinTint },
});
