import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { colors, layout, radius, spacing, typography } from "../../theme";

const NAV = [
  { key: "Dashboard", label: "Dashboard", icon: "◉", route: "Dashboard" },
  { key: "Food", label: "Food", icon: "🍽", route: "Food" },
  { key: "Water", label: "Water", icon: "💧", route: "Water" },
  { key: "Workout", label: "Workout", icon: "🏋", route: "Workout" },
  { key: "Progress", label: "Progress", icon: "📈", route: "Progress" },
  { key: "Profile", label: "Profile", icon: "👤", route: "Profile" },
] as const;

export const Sidebar = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();

  return (
    <View style={styles.sidebar}>
      <View style={styles.brandRow}>
        <View style={styles.logo}><Text style={styles.logoText}>F</Text></View>
        <Text style={styles.brand}>FitBoard</Text>
      </View>
      {NAV.map((item) => {
        const active = route.name === item.route;
        return (
          <Pressable
            key={item.key}
            style={[styles.item, active && styles.itemActive]}
            onPress={() => navigation.navigate(item.route)}
          >
            <Text style={styles.itemIcon}>{item.icon}</Text>
            <Text style={[styles.itemLabel, active && styles.itemLabelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    width: layout.sidebarWidth,
    backgroundColor: colors.card,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.xxl, paddingHorizontal: spacing.sm },
  logo: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.proteinTint, borderWidth: 1, borderColor: colors.proteinBorder, alignItems: "center", justifyContent: "center" },
  logoText: { color: colors.accent, fontWeight: "800", fontSize: 18 },
  brand: { ...typography.h2, color: colors.text },
  item: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.md, borderRadius: radius.md },
  itemActive: { backgroundColor: colors.proteinTint },
  itemIcon: { fontSize: 18, width: 24, textAlign: "center" },
  itemLabel: { ...typography.body, color: colors.textSecondary, fontWeight: "500" },
  itemLabelActive: { color: colors.text, fontWeight: "700" },
});
