import { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { PageHeader } from "../../components/ui/PageHeader";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { Screen } from "../../components/ui/Screen";
import { SelectableOption } from "../../components/ui/SelectableOption";
import { TextField } from "../../components/ui/TextField";
import { completeOnboarding, seedDefaultMeals } from "../../services/dataService";
import { colors, spacing, typography } from "../../theme";
import { calculateMacroTargets, suggestActivityLevel, type ActivityLevel, type Gender, type GoalType } from "../../utils/tdee";

const STEPS = 14;

type Form = {
  full_name: string;
  age: string;
  gender: string;
  height_cm: string;
  current_weight_kg: string;
  target_weight_kg: string;
  goal: string;
  activity_level: string;
  workouts_per_week: string;
  training_type: string;
  main_focus: string;
  water_goal_ml: string;
  calorie_goal: string;
  protein_goal: string;
  carb_goal: string;
  fat_goal: string;
};

const GOAL_MAP: Record<string, GoalType> = {
  "Lose fat": "lose",
  "Maintain weight": "maintain",
  "Build muscle": "gain",
  "Improve fitness": "maintain",
};

const GENDER_MAP: Record<string, Gender> = {
  Male: "male",
  Female: "female",
  "Prefer not to say": "other",
};

const ACTIVITY_MAP: Record<string, ActivityLevel> = {
  Sedentary: "sedentary",
  "Lightly active": "light",
  "Moderately active": "moderate",
  "Very active": "very_active",
};

export const OnboardingScreen = () => {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Form>({
    full_name: "",
    age: "",
    gender: "",
    height_cm: "",
    current_weight_kg: "",
    target_weight_kg: "",
    goal: "",
    activity_level: "",
    workouts_per_week: "3",
    training_type: "",
    main_focus: "",
    water_goal_ml: "2500",
    calorie_goal: "",
    protein_goal: "",
    carb_goal: "",
    fat_goal: "",
  });

  const set = (key: keyof Form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const suggested = useMemo(() => {
    const age = Number(form.age);
    const height = Number(form.height_cm);
    const weight = Number(form.current_weight_kg);
    const gender = GENDER_MAP[form.gender] ?? "other";
    const goalType = GOAL_MAP[form.goal] ?? "maintain";
    const activity = ACTIVITY_MAP[form.activity_level] ?? suggestActivityLevel(Number(form.workouts_per_week));
    if (!age || !height || !weight) return null;
    return calculateMacroTargets({ age, gender, height_cm: height, weight_kg: weight, activity_level: activity, goal_type: goalType });
  }, [form]);

  const next = () => {
    if (step === 12 && suggested) {
      setForm((f) => ({
        ...f,
        calorie_goal: String(suggested.calories),
        protein_goal: String(suggested.protein),
        carb_goal: String(suggested.carbs),
        fat_goal: String(suggested.fat),
      }));
    }
    if (step < STEPS) setStep((s) => s + 1);
  };

  const back = () => step > 0 && setStep((s) => s - 1);

  const finish = async () => {
    if (!user) return;
    setSaving(true);
    const payload = {
      full_name: form.full_name,
      age: Number(form.age),
      gender: form.gender,
      height_cm: Number(form.height_cm),
      current_weight_kg: Number(form.current_weight_kg),
      target_weight_kg: form.target_weight_kg ? Number(form.target_weight_kg) : undefined,
      goal: form.goal,
      activity_level: form.activity_level,
      training_type: form.training_type,
      main_focus: form.main_focus,
      workouts_per_week: Number(form.workouts_per_week.replace("+", "")),
      water_goal_ml: Number(form.water_goal_ml),
      calorie_goal: Number(form.calorie_goal),
      protein_goal: Number(form.protein_goal),
      carb_goal: Number(form.carb_goal),
      fat_goal: Number(form.fat_goal),
    };
    const { error } = await completeOnboarding(user.id, payload);
    if (error) {
      setSaving(false);
      Alert.alert("Error", error);
      return;
    }
    await seedDefaultMeals(user.id);
    await refreshProfile();
    setSaving(false);
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <>
            <Text style={styles.q}>What is your name?</Text>
            <TextField label="Full name" value={form.full_name} onChangeText={(v) => set("full_name", v)} />
          </>
        );
      case 1:
        return (
          <>
            <Text style={styles.q}>What is your age?</Text>
            <TextField label="Age" value={form.age} onChangeText={(v) => set("age", v)} keyboardType="numeric" />
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.q}>What is your gender?</Text>
            <Text style={styles.hint}>Used only for calorie estimation.</Text>
            <View style={styles.options}>
              {["Male", "Female", "Prefer not to say"].map((g) => (
                <SelectableOption key={g} label={g} selected={form.gender === g} onPress={() => set("gender", g)} />
              ))}
            </View>
          </>
        );
      case 3:
        return (
          <>
            <Text style={styles.q}>What is your height?</Text>
            <TextField label="Height (cm)" value={form.height_cm} onChangeText={(v) => set("height_cm", v)} keyboardType="numeric" />
          </>
        );
      case 4:
        return (
          <>
            <Text style={styles.q}>What is your current weight?</Text>
            <TextField label="Weight (kg)" value={form.current_weight_kg} onChangeText={(v) => set("current_weight_kg", v)} keyboardType="numeric" />
          </>
        );
      case 5:
        return (
          <>
            <Text style={styles.q}>What is your goal?</Text>
            <View style={styles.options}>
              {["Lose fat", "Maintain weight", "Build muscle", "Improve fitness"].map((g) => (
                <SelectableOption key={g} label={g} selected={form.goal === g} onPress={() => set("goal", g)} />
              ))}
            </View>
          </>
        );
      case 6:
        return (
          <>
            <Text style={styles.q}>What is your target weight?</Text>
            <Text style={styles.hint}>Optional</Text>
            <TextField label="Target weight (kg)" value={form.target_weight_kg} onChangeText={(v) => set("target_weight_kg", v)} keyboardType="numeric" />
          </>
        );
      case 7:
        return (
          <>
            <Text style={styles.q}>What is your activity level?</Text>
            <View style={styles.options}>
              {["Sedentary", "Lightly active", "Moderately active", "Very active"].map((a) => (
                <SelectableOption key={a} label={a} selected={form.activity_level === a} onPress={() => set("activity_level", a)} />
              ))}
            </View>
          </>
        );
      case 8:
        return (
          <>
            <Text style={styles.q}>How many workouts per week?</Text>
            <View style={styles.options}>
              {["1", "2", "3", "4", "5", "6+"].map((w) => (
                <SelectableOption key={w} label={w} selected={form.workouts_per_week === w} onPress={() => set("workouts_per_week", w)} />
              ))}
            </View>
          </>
        );
      case 9:
        return (
          <>
            <Text style={styles.q}>What type of training do you do?</Text>
            <View style={styles.options}>
              {["Gym / weight lifting", "Running", "Home workouts", "Sports", "Mixed"].map((t) => (
                <SelectableOption key={t} label={t} selected={form.training_type === t} onPress={() => set("training_type", t)} />
              ))}
            </View>
          </>
        );
      case 10:
        return (
          <>
            <Text style={styles.q}>What is your main focus?</Text>
            <View style={styles.options}>
              {["Calories", "Protein", "Strength", "Weight loss", "Consistency"].map((f) => (
                <SelectableOption key={f} label={f} selected={form.main_focus === f} onPress={() => set("main_focus", f)} />
              ))}
            </View>
          </>
        );
      case 11:
        return (
          <>
            <Text style={styles.q}>Set daily water goal</Text>
            <TextField label="Water (ml)" value={form.water_goal_ml} onChangeText={(v) => set("water_goal_ml", v)} keyboardType="numeric" />
          </>
        );
      case 12:
        return (
          <>
            <Text style={styles.q}>Set calorie goal</Text>
            {suggested ? <Text style={styles.hint}>Suggested: {suggested.calories} kcal</Text> : null}
            <TextField label="Calories" value={form.calorie_goal} onChangeText={(v) => set("calorie_goal", v)} keyboardType="numeric" />
          </>
        );
      case 13:
        return (
          <>
            <Text style={styles.q}>Set protein goal</Text>
            {suggested ? <Text style={styles.hint}>Suggested: {suggested.protein}g</Text> : null}
            <TextField label="Protein (g)" value={form.protein_goal} onChangeText={(v) => set("protein_goal", v)} keyboardType="numeric" />
          </>
        );
      case 14:
        return (
          <Card accent style={styles.summary}>
            <Text style={styles.summaryTitle}>Your plan is ready</Text>
            <Text style={styles.summaryRow}>Daily calories: {form.calorie_goal} kcal</Text>
            <Text style={styles.summaryRow}>Protein: {form.protein_goal}g</Text>
            <Text style={styles.summaryRow}>Carbs: {form.carb_goal || suggested?.carbs || "—"}g</Text>
            <Text style={styles.summaryRow}>Fat: {form.fat_goal || suggested?.fat || "—"}g</Text>
            <Text style={styles.summaryRow}>Water: {Number(form.water_goal_ml) / 1000}L</Text>
            <Text style={styles.summaryRow}>Weekly workouts: {form.workouts_per_week}</Text>
            <Text style={styles.summaryRow}>Goal: {form.goal}</Text>
            <Button label="Start Tracking" fullWidth loading={saving} onPress={finish} style={{ marginTop: spacing.lg }} />
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <Screen>
      <PageHeader title="Setup" subtitle="Let's personalize your plan" badge={`Step ${Math.min(step + 1, STEPS + 1)} of ${STEPS + 1}`} />
      <ProgressBar progress={(step + 1) / (STEPS + 1)} color={colors.accent} height={8} />
      <View style={styles.body}>{renderStep()}</View>
      {step < STEPS + 1 && step !== 14 && (
        <View style={styles.nav}>
          {step > 0 ? <Button label="Back" variant="ghost" onPress={back} /> : <View />}
          <Button label="Continue" onPress={next} />
        </View>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  body: { gap: spacing.md, minHeight: 280 },
  q: { ...typography.h1, color: colors.text },
  hint: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.sm },
  options: { gap: spacing.sm },
  nav: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.xl, gap: spacing.md },
  summary: { gap: spacing.sm },
  summaryTitle: { ...typography.h2, color: colors.text },
  summaryRow: { ...typography.body, color: colors.textSecondary },
});
