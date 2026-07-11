import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../../context/AuthContext";
import { AuthStackParamList } from "../../navigation/types";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Screen } from "../../components/ui/Screen";
import { colors, radius, spacing, typography } from "../../theme";

type Nav = NativeStackNavigationProp<AuthStackParamList>;

const FEATURES = [
  { icon: "⚡", title: "Fast food tracking", desc: "Log meals in one tap", color: colors.calories },
  { icon: "🎯", title: "Macro goals", desc: "Protein, carbs, fat at a glance", color: colors.protein },
  { icon: "💧", title: "Water tracking", desc: "Quick hydration logging", color: colors.water },
  { icon: "🏋", title: "Workout log", desc: "Track sets, reps, and weight", color: colors.accent },
  { icon: "📉", title: "Weight progress", desc: "Trends and weekly averages", color: colors.fat },
  { icon: "💡", title: "Weekly insights", desc: "Actionable fitness feedback", color: colors.accentOrange },
];

export const LandingScreen = () => {
  const navigation = useNavigation<Nav>();
  const { isDemo } = useAuth();

  return (
    <Screen noPad>
      {isDemo ? (
        <View style={styles.demoBanner}>
          <Text style={styles.demoText}>Demo mode — sign up free, data saves in your browser</Text>
        </View>
      ) : null}
      <View style={styles.nav}>
        <View style={styles.logoRow}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>F</Text>
          </View>
          <Text style={styles.brand}>FitBoard</Text>
        </View>
        <Button label="Log In" variant="ghost" onPress={() => navigation.navigate("Login")} />
      </View>

      <View style={styles.hero}>
        <Text style={styles.badge}>Personal fitness control center</Text>
        <Text style={styles.headline}>Your personal fitness dashboard</Text>
        <Text style={styles.sub}>
          Track calories, macros, water, workouts, and progress in one clean app.
        </Text>
        <View style={styles.ctas}>
          <Button label="Get Started" fullWidth onPress={() => navigation.navigate("SignUp")} />
          <Button label="Log In" variant="secondary" fullWidth onPress={() => navigation.navigate("Login")} />
        </View>
      </View>

      <View style={styles.mockup}>
        <View style={styles.mockupGlow} />
        <View style={styles.mockupInner}>
          <Text style={styles.mockLabel}>Today's calories</Text>
          <Text style={styles.mockCal}>1,850</Text>
          <Text style={styles.mockSub}>/ 2,300 kcal · 450 remaining</Text>
          <View style={styles.mockBars}>
            {[
              { label: "Protein", color: colors.protein, width: "75%" },
              { label: "Carbs", color: colors.carbs, width: "60%" },
              { label: "Fat", color: colors.fat, width: "50%" },
            ].map((bar) => (
              <View key={bar.label} style={styles.mockBarWrap}>
                <View style={[styles.mockBar, { backgroundColor: bar.color, width: bar.width as `${number}%` }]} />
                <Text style={styles.mockBarLabel}>{bar.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Everything you need</Text>
      <View style={styles.features}>
        {FEATURES.map((f) => (
          <Card key={f.title} style={styles.featureCard}>
            <View style={[styles.featureIconWrap, { backgroundColor: `${f.color}22` }]}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
            </View>
            <Text style={styles.featureTitle}>{f.title}</Text>
            <Text style={styles.featureDesc}>{f.desc}</Text>
          </Card>
        ))}
      </View>

      <Card style={styles.bottomCta}>
        <Text style={styles.bottomTitle}>Ready to take control?</Text>
        <Text style={styles.bottomSub}>Join FitBoard and start tracking today.</Text>
        <Button label="Create free account" fullWidth onPress={() => navigation.navigate("SignUp")} />
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  nav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  logo: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.proteinTint,
    borderWidth: 1,
    borderColor: colors.proteinBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: colors.accent, fontWeight: "800", fontSize: 20 },
  brand: { ...typography.h2, color: colors.text },
  hero: { gap: spacing.md, paddingHorizontal: spacing.lg, marginBottom: spacing.xxl },
  badge: { ...typography.micro, color: colors.accent, textTransform: "uppercase", letterSpacing: 1.4 },
  headline: { ...typography.hero, color: colors.text },
  sub: { ...typography.body, color: colors.textSecondary, lineHeight: 24 },
  ctas: { gap: spacing.md, marginTop: spacing.lg },
  mockup: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    marginBottom: spacing.xxl,
    overflow: "hidden",
  },
  mockupGlow: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.proteinTint,
  },
  mockupInner: { gap: spacing.sm },
  mockLabel: { ...typography.caption, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.8 },
  mockCal: { ...typography.stat, color: colors.text },
  mockSub: { ...typography.body, color: colors.textSecondary },
  mockBars: { gap: spacing.md, marginTop: spacing.lg },
  mockBarWrap: { gap: spacing.xs },
  mockBar: { height: 8, borderRadius: 4 },
  mockBarLabel: { ...typography.micro, color: colors.textMuted },
  sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.lg, paddingHorizontal: spacing.lg },
  features: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  featureCard: { width: "47%", minWidth: 140, flexGrow: 1, gap: spacing.sm },
  featureIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  featureIcon: { fontSize: 22 },
  featureTitle: { ...typography.h3, color: colors.text },
  featureDesc: { ...typography.caption, color: colors.textMuted, lineHeight: 18 },
  bottomCta: { marginTop: spacing.xxl, marginHorizontal: spacing.lg, alignItems: "center", gap: spacing.md, padding: spacing.xxl },
  bottomTitle: { ...typography.h2, color: colors.text },
  bottomSub: { ...typography.body, color: colors.textSecondary, textAlign: "center" },
  demoBanner: {
    backgroundColor: colors.proteinTint,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.accent + "33",
  },
  demoText: { ...typography.caption, color: colors.accent, textAlign: "center" },
});
