import { ReactNode } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { colors, radius, spacing, typography } from "../../theme";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  style?: ViewStyle;
  action?: ReactNode;
};

export const ChartCard = ({ title, subtitle, children, style, action }: Props) => (
  <View style={[styles.card, style]}>
    <View style={styles.header}>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
    <View style={styles.body}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: spacing.md },
  textWrap: { flex: 1, gap: 2 },
  title: { ...typography.h3, color: colors.text, fontWeight: "700" },
  subtitle: { ...typography.caption, color: colors.textMuted },
  body: { width: "100%", minHeight: 120 },
});
