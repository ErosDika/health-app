import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../../theme";

export const LoadingState = ({ message = "Loading..." }: { message?: string }) => (
  <View style={styles.wrap}>
    <ActivityIndicator size="large" color={colors.accent} />
    <Text style={styles.text}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg, gap: spacing.lg, padding: spacing.xxl },
  text: { ...typography.body, color: colors.textSecondary },
});
