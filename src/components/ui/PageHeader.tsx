import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../../theme";

type Props = {
  title: string;
  subtitle?: string;
  badge?: string;
  avatarLetter?: string;
  onAvatarPress?: () => void;
  right?: React.ReactNode;
};

export const PageHeader = ({ title, subtitle, badge, avatarLetter, onAvatarPress, right }: Props) => (
  <View style={styles.row}>
    <View style={styles.textWrap}>
      {badge ? <Text style={styles.badge}>{badge}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
    {right}
    {avatarLetter ? (
      <Pressable style={styles.avatar} onPress={onAvatarPress}>
        <Text style={styles.avatarText}>{avatarLetter}</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacing.md, marginBottom: spacing.lg },
  textWrap: { flex: 1, gap: 4 },
  badge: { ...typography.micro, color: colors.accent, textTransform: "uppercase", letterSpacing: 1.2 },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.proteinTint,
    borderWidth: 1,
    borderColor: colors.proteinBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: colors.accent, fontWeight: "800", fontSize: 18 },
});
