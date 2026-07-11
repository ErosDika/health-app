import { Alert, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { SectionHeader } from "../components/ui/SectionHeader";
import { colors, spacing, typography } from "../theme";

export const ProfileScreen = () => {
  const { user, profile, signOut } = useAuth();

  const logout = () => {
    Alert.alert("Log out?", "You will need to sign in again.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch (e) {
            Alert.alert("Logout failed", e instanceof Error ? e.message : "Could not log out.");
          }
        },
      },
    ]);
  };

  const displayEmail = profile?.email ?? user?.email ?? "—";
  const displayName = profile?.full_name ?? "—";
  const initial = (displayName !== "—" ? displayName : displayEmail).charAt(0).toUpperCase();

  return (
    <Screen>
      <PageHeader title="Profile" subtitle="Your account and goals" />

      <Card style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.email}>{displayEmail}</Text>
      </Card>

      <SectionHeader title="Your goals" />
      <Card>
        <View style={styles.row}>
          <Text style={styles.label}>Daily calories</Text>
          <Text style={styles.value}>{profile?.calorie_goal ?? "—"} kcal</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Protein</Text>
          <Text style={styles.value}>{profile?.protein_goal ?? "—"}g</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Carbs</Text>
          <Text style={styles.value}>{profile?.carb_goal ?? "—"}g</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Fat</Text>
          <Text style={styles.value}>{profile?.fat_goal ?? "—"}g</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Water</Text>
          <Text style={styles.value}>{profile?.water_goal_ml ? `${profile.water_goal_ml} ml` : "—"}</Text>
        </View>
        <View style={[styles.row, styles.rowLast]}>
          <Text style={styles.label}>Fitness goal</Text>
          <Text style={styles.value}>{profile?.goal ?? "—"}</Text>
        </View>
      </Card>

      <Card secondary>
        <View style={styles.row}>
          <Text style={styles.label}>Onboarding</Text>
          <Text style={[styles.value, profile?.onboarding_complete && styles.complete]}>
            {profile?.onboarding_complete ? "Complete" : "Incomplete"}
          </Text>
        </View>
        <View style={[styles.row, styles.rowLast]}>
          <Text style={styles.label}>Workouts / week</Text>
          <Text style={styles.value}>{profile?.workouts_per_week ?? "—"}</Text>
        </View>
      </Card>

      <Button label="Log out" variant="danger" fullWidth onPress={logout} style={{ marginTop: spacing.xl }} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  userCard: { alignItems: "center", padding: spacing.xxl, gap: spacing.sm },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.proteinTint,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.proteinBorder,
    marginBottom: spacing.sm,
  },
  avatarText: { fontSize: 32, fontWeight: "800", color: colors.accent },
  name: { ...typography.h1, color: colors.text },
  email: { ...typography.body, color: colors.textSecondary },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  label: { ...typography.body, color: colors.textSecondary },
  value: { ...typography.body, color: colors.text, fontWeight: "600" },
  complete: { color: colors.accent },
});
