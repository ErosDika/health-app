import { StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../../theme";

type Props = {
  title: string;
  message: string;
  icon?: string;
};

export const ChartEmpty = ({ title, message, icon = "📊" }: Props) => (
  <View style={styles.wrap}>
    <Text style={styles.icon}>{icon}</Text>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  icon: { fontSize: 28, opacity: 0.7 },
  title: { ...typography.body, color: colors.text, fontWeight: "600", textAlign: "center" },
  message: { ...typography.caption, color: colors.textMuted, textAlign: "center", lineHeight: 20 },
});
