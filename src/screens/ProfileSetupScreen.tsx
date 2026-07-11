import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import { getGoals, getProfile, saveProfileAndGoals } from "../db/repository";
import { RootStackParamList } from "../navigation/types";
import { ActivityLevel, Gender, GoalType } from "../types";
import { colors, spacing, typography } from "../theme";
import {
  ACTIVITY_LABELS,
  calculateBmr,
  calculateMacroTargets,
  calculateTdee,
  suggestActivityLevel,
} from "../utils/tdee";

type Nav = NativeStackNavigationProp<RootStackParamList, "ProfileSetup">;
type Route = RouteProp<RootStackParamList, "ProfileSetup">;

type Step = "inputs" | "review";

const GENDERS: { value: Gender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const GOALS: { value: GoalType; label: string }[] = [
  { value: "lose", label: "Lose weight" },
  { value: "maintain", label: "Maintain" },
  { value: "gain", label: "Gain weight" },
];

const ACTIVITY_LEVELS = Object.entries(ACTIVITY_LABELS) as [ActivityLevel, string][];

const emptyForm = {
  age: "",
  gender: "male" as Gender,
  height_cm: "",
  weight_kg: "",
  training_days_per_week: "3",
  activity_level: "moderate" as ActivityLevel,
  goal_type: "maintain" as GoalType,
};

const emptyTargets = { calories: "", protein: "", carbs: "", fat: "", water_target_ml: "2500" };

export const ProfileSetupScreen = () => {
  const db = useDatabase();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const isEdit = route.params?.edit ?? false;

  const [loading, setLoading] = useState(isEdit);
  const [step, setStep] = useState<Step>("inputs");
  const [form, setForm] = useState(emptyForm);
  const [targets, setTargets] = useState(emptyTargets);
  const [activityOverridden, setActivityOverridden] = useState(false);

  const loadProfile = useCallback(async () => {
    const [profile, goals] = await Promise.all([getProfile(db), getGoals(db)]);
    if (profile) {
      setForm({
        age: String(profile.age),
        gender: profile.gender,
        height_cm: String(profile.height_cm),
        weight_kg: String(profile.weight_kg),
        training_days_per_week: String(profile.training_days_per_week),
        activity_level: profile.activity_level,
        goal_type: profile.goal_type,
      });
      setActivityOverridden(true);
    }
    if (goals) {
      setTargets({
        calories: String(goals.calorie_target),
        protein: String(goals.protein_target),
        carbs: String(goals.carb_target),
        fat: String(goals.fat_target),
        water_target_ml: String(goals.water_target_ml),
      });
    }
    setLoading(false);
  }, [db]);

  useEffect(() => {
    if (isEdit) loadProfile();
  }, [isEdit, loadProfile]);

  const suggestedActivity = useMemo(
    () => suggestActivityLevel(Number(form.training_days_per_week) || 0),
    [form.training_days_per_week]
  );

  const applySuggestedActivity = () => {
    setForm((p) => ({ ...p, activity_level: suggestedActivity }));
    setActivityOverridden(false);
  };

  useEffect(() => {
    if (!activityOverridden && step === "inputs") {
      setForm((p) => ({ ...p, activity_level: suggestedActivity }));
    }
  }, [suggestedActivity, activityOverridden, step]);

  const parsedInput = useMemo(() => {
    const age = Number(form.age);
    const height_cm = Number(form.height_cm);
    const weight_kg = Number(form.weight_kg);
    if (!age || !height_cm || !weight_kg) return null;
    return {
      age,
      gender: form.gender,
      height_cm,
      weight_kg,
      activity_level: form.activity_level,
      goal_type: form.goal_type,
    };
  }, [form]);

  const onCalculate = () => {
    if (!parsedInput) return;
    const calculated = calculateMacroTargets(parsedInput);
    setTargets({
      calories: String(calculated.calories),
      protein: String(calculated.protein),
      carbs: String(calculated.carbs),
      fat: String(calculated.fat),
      water_target_ml: targets.water_target_ml,
    });
    setStep("review");
  };

  const onConfirm = async () => {
    if (!parsedInput) return;
    await saveProfileAndGoals(
      db,
      {
        ...parsedInput,
        training_days_per_week: Math.min(7, Math.max(0, Number(form.training_days_per_week) || 0)),
      },
      {
        calories: Number(targets.calories) || 0,
        protein: Number(targets.protein) || 0,
        carbs: Number(targets.carbs) || 0,
        fat: Number(targets.fat) || 0,
      },
      Number(targets.water_target_ml) || 2500
    );
    navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.protein} />
      </View>
    );
  }

  if (step === "review" && parsedInput) {
    const bmr = Math.round(calculateBmr(parsedInput));
    const tdee = Math.round(calculateTdee(parsedInput));

    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.header}>{isEdit ? "Review updated targets" : "Your calculated targets"}</Text>
        <Text style={styles.subheader}>
          BMR: {bmr} kcal · TDEE: {tdee} kcal · Goal: {form.goal_type}
        </Text>
        <Text style={styles.note}>Adjust any value below before saving. Nothing is overwritten until you confirm.</Text>

        <View style={styles.card}>
          {(["calories", "protein", "carbs", "fat", "water_target_ml"] as const).map((field) => (
            <View key={field}>
              <Text style={styles.fieldLabel}>
                {field === "water_target_ml" ? "Water (ml)" : field.charAt(0).toUpperCase() + field.slice(1)}
                {field === "calories" ? " (kcal)" : field !== "water_target_ml" ? " (g)" : ""}
              </Text>
              <TextInput
                style={styles.input}
                value={targets[field]}
                onChangeText={(v) => setTargets((p) => ({ ...p, [field]: v }))}
                keyboardType="numeric"
              />
            </View>
          ))}
        </View>

        <Pressable style={styles.primaryButton} onPress={onConfirm}>
          <Text style={styles.primaryText}>Confirm & save</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => setStep("inputs")}>
          <Text style={styles.secondaryText}>Back to inputs</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>{isEdit ? "Edit profile" : "Set up your profile"}</Text>
      <Text style={styles.subheader}>We'll calculate personalized calorie and macro targets.</Text>

      <View style={styles.card}>
        <Text style={styles.fieldLabel}>Age</Text>
        <TextInput
          style={styles.input}
          value={form.age}
          onChangeText={(v) => setForm((p) => ({ ...p, age: v }))}
          keyboardType="numeric"
          placeholder="e.g. 28"
        />

        <Text style={styles.fieldLabel}>Gender</Text>
        <View style={styles.chipRow}>
          {GENDERS.map((g) => (
            <Pressable
              key={g.value}
              style={[styles.chip, form.gender === g.value && styles.chipActive]}
              onPress={() => setForm((p) => ({ ...p, gender: g.value }))}
            >
              <Text style={[styles.chipText, form.gender === g.value && styles.chipTextActive]}>{g.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.fieldLabel}>Height (cm)</Text>
        <TextInput
          style={styles.input}
          value={form.height_cm}
          onChangeText={(v) => setForm((p) => ({ ...p, height_cm: v }))}
          keyboardType="numeric"
          placeholder="e.g. 175"
        />

        <Text style={styles.fieldLabel}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          value={form.weight_kg}
          onChangeText={(v) => setForm((p) => ({ ...p, weight_kg: v }))}
          keyboardType="numeric"
          placeholder="e.g. 73"
        />

        <Text style={styles.fieldLabel}>Training days per week</Text>
        <TextInput
          style={styles.input}
          value={form.training_days_per_week}
          onChangeText={(v) => setForm((p) => ({ ...p, training_days_per_week: v }))}
          keyboardType="numeric"
          placeholder="0–7"
        />

        <Text style={styles.fieldLabel}>Activity level</Text>
        <Text style={styles.hint}>
          Suggested from training days: {ACTIVITY_LABELS[suggestedActivity]}
          {activityOverridden ? " (you've customized this)" : ""}
        </Text>
        {ACTIVITY_LEVELS.map(([level, label]) => (
          <Pressable
            key={level}
            style={[styles.optionRow, form.activity_level === level && styles.optionRowActive]}
            onPress={() => {
              setForm((p) => ({ ...p, activity_level: level }));
              setActivityOverridden(level !== suggestedActivity);
            }}
          >
            <Text style={[styles.optionText, form.activity_level === level && styles.optionTextActive]}>{label}</Text>
          </Pressable>
        ))}
        {activityOverridden ? (
          <Pressable style={styles.linkButton} onPress={applySuggestedActivity}>
            <Text style={styles.linkText}>Use suggested: {ACTIVITY_LABELS[suggestedActivity]}</Text>
          </Pressable>
        ) : null}

        <Text style={styles.fieldLabel}>Goal</Text>
        <View style={styles.chipRow}>
          {GOALS.map((g) => (
            <Pressable
              key={g.value}
              style={[styles.chip, form.goal_type === g.value && styles.chipActive]}
              onPress={() => setForm((p) => ({ ...p, goal_type: g.value }))}
            >
              <Text style={[styles.chipText, form.goal_type === g.value && styles.chipTextActive]}>{g.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        style={[styles.primaryButton, !parsedInput && styles.buttonDisabled]}
        onPress={onCalculate}
        disabled={!parsedInput}
      >
        <Text style={styles.primaryText}>Calculate targets</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  header: { ...typography.h1, color: colors.text },
  subheader: { ...typography.body, color: colors.textSecondary },
  note: { ...typography.caption, color: colors.textMuted, fontStyle: "italic" },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.lg, gap: spacing.sm },
  fieldLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: "600", marginTop: spacing.xs },
  hint: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.xs },
  input: { borderWidth: 1, borderColor: colors.borderLight, borderRadius: 12, padding: spacing.md, backgroundColor: colors.bgElevated, color: colors.text },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.bgElevated },
  chipActive: { backgroundColor: colors.text, borderColor: colors.text },
  chipText: { fontSize: 13, color: colors.textMuted },
  chipTextActive: { color: colors.surface, fontWeight: "700" },
  optionRow: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, backgroundColor: colors.bg },
  optionRowActive: { borderColor: colors.proteinBorder, backgroundColor: colors.proteinTint },
  optionText: { fontSize: 13, color: colors.textMuted },
  optionTextActive: { color: colors.protein, fontWeight: "700" },
  linkButton: { paddingVertical: spacing.xs },
  linkText: { fontSize: 12, color: colors.protein },
  primaryButton: { backgroundColor: colors.text, borderRadius: 14, padding: spacing.lg, alignItems: "center" },
  primaryText: { color: colors.surface, fontWeight: "700", fontSize: 15 },
  secondaryButton: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.md, alignItems: "center" },
  secondaryText: { color: colors.textSecondary, fontWeight: "600" },
  buttonDisabled: { opacity: 0.5 },
});
