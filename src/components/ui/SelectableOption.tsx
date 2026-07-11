import { Pressable, StyleSheet, Text } from "react-native";
import { colors, layout, radius, spacing, typography } from "../../theme";

type Props = { label: string; selected: boolean; onPress: () => void };

export const SelectableOption = ({ label, selected, onPress }: Props) => (
  <Pressable style={[styles.option, selected && styles.selected]} onPress={onPress}>
    <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  option: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: layout.minTapTarget,
    justifyContent: "center",
  },
  selected: { borderColor: colors.accent, backgroundColor: colors.proteinTint },
  text: { ...typography.body, color: colors.textSecondary, fontWeight: "500" },
  textSelected: { color: colors.text, fontWeight: "700" },
});
