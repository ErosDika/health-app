import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "../../theme";

type Props = { icon?: string; title: string; message: string };

export const EmptyState = ({ icon = "📭", title, message }: Props) => (
  <View style={styles.wrap}>
    <Text style={styles.icon}>{icon}</Text>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.message}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    padding: spacing.xxl,
    gap: spacing.sm,
    backgroundColor: colors.cardSecondary,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  icon: { fontSize: 36, opacity: 0.8 },
  title: { ...typography.h3, color: colors.text, textAlign: "center" },
  message: { ...typography.caption, color: colors.textMuted, textAlign: "center", lineHeight: 20 },
});
