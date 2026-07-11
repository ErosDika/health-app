import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../../theme";
import { bodyStyle, displayStyle } from "../../theme/typography";
import { focusRing } from "../../theme/focus";

type Props = {
  greeting: string;
  subtitle: string;
  onSettings?: () => void;
};

export const AppHeader = ({ greeting, subtitle, onSettings }: Props) => (
  <View style={styles.wrap}>
    <View style={styles.textCol}>
      <Text style={styles.greeting}>{greeting}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
    {onSettings ? (
      <Pressable
        style={({ pressed, focused }) => [styles.settingsBtn, pressed && styles.pressed, focusRing(focused)]}
        onPress={onSettings}
      >
        <Text style={styles.settingsIcon}>⚙</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacing.md },
  textCol: { flex: 1, gap: spacing.xs },
  greeting: { ...displayStyle("displayLarge"), color: colors.text },
  subtitle: { ...bodyStyle("body"), color: colors.textMuted, lineHeight: 22 },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsIcon: { fontSize: 20, color: colors.textMuted },
  pressed: { opacity: 0.9 },
});
