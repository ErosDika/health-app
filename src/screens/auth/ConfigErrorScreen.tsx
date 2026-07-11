import { StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../../theme";

export const ConfigErrorScreen = ({ message }: { message: string }) => (
  <View style={styles.wrap}>
    <Text style={styles.icon}>⚠️</Text>
    <Text style={styles.title}>Supabase not configured</Text>
    <Text style={styles.message}>{message}</Text>
    <View style={styles.box}>
      <Text style={styles.code}>EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co</Text>
      <Text style={styles.code}>EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key</Text>
    </View>
    <Text style={styles.hint}>
      Create a .env file locally, or add these in Vercel → Project → Settings → Environment Variables, then redeploy.
    </Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, justifyContent: "center", padding: spacing.xxl, gap: spacing.md },
  icon: { fontSize: 40, textAlign: "center" },
  title: { ...typography.h1, color: colors.text, textAlign: "center" },
  message: { ...typography.body, color: colors.danger, textAlign: "center" },
  box: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, gap: spacing.sm },
  code: { ...typography.caption, color: colors.accent, fontFamily: "monospace" },
  hint: { ...typography.caption, color: colors.textMuted, textAlign: "center", lineHeight: 20 },
});
