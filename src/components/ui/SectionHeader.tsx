import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../../theme";
import { bodyStyle, displayStyle } from "../../theme/typography";
import { focusRing } from "../../theme/focus";

type Props = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export const SectionHeader = ({ title, subtitle, actionLabel, onAction }: Props) => (
  <View style={styles.row}>
    <View style={styles.textWrap}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    {actionLabel && onAction ? (
      <Pressable onPress={onAction} style={({ focused }) => [styles.actionWrap, focusRing(focused)]}>
        <Text style={styles.action}>{actionLabel}</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: spacing.md },
  textWrap: { flex: 1, gap: 2 },
  title: { ...displayStyle("h2"), color: colors.text },
  subtitle: { ...bodyStyle("caption"), color: colors.textMuted },
  actionWrap: { borderRadius: 6, padding: 2 },
  action: { ...bodyStyle("caption"), color: colors.protein, fontWeight: "700" },
});
