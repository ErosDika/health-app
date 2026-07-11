import { useCallback, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import { addSavedMeal, deleteSavedMeal, getGoals, getSavedMeals, updateGoals, updateSavedMeal } from "../db/repository";
import { Goals, SavedMeal } from "../types";
import { RootStackParamList } from "../navigation/types";
import { Button, Card, FoodPhotoCard, Screen, SectionHeader, TextField } from "../components/ui";
import { colors, spacing } from "../theme";
import { bodyStyle } from "../theme/typography";
import { focusRing } from "../theme/focus";

type GoalForm = Record<Exclude<keyof Omit<Goals, "id">, never>, string>;

const defaultGoalForm: GoalForm = {
  calorie_target: "2300",
  protein_target: "160",
  carb_target: "250",
  fat_target: "70",
  water_target_ml: "2500",
  workout_target_per_week: "3",
};

const GOAL_LABELS: Record<keyof GoalForm, string> = {
  calorie_target: "Calories (kcal)",
  protein_target: "Protein (g)",
  carb_target: "Carbs (g)",
  fat_target: "Fat (g)",
  water_target_ml: "Water (ml)",
  workout_target_per_week: "Workouts / week",
};

const emptyMeal = { name: "", calories: "", protein: "", carbs: "", fat: "", is_favorite: "0" };

export const SettingsScreen = () => {
  const db = useDatabase();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [goalForm, setGoalForm] = useState<GoalForm>(defaultGoalForm);
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [mealForm, setMealForm] = useState(emptyMeal);
  const [editingMealId, setEditingMealId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const [goals, meals] = await Promise.all([getGoals(db), getSavedMeals(db)]);
    if (goals) {
      setGoalForm({
        calorie_target: String(goals.calorie_target),
        protein_target: String(goals.protein_target),
        carb_target: String(goals.carb_target),
        fat_target: String(goals.fat_target),
        water_target_ml: String(goals.water_target_ml),
        workout_target_per_week: String(goals.workout_target_per_week),
      });
    }
    setSavedMeals(meals);
  }, [db]);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const saveGoals = async () => {
    await updateGoals(db, {
      calorie_target: Number(goalForm.calorie_target) || 0,
      protein_target: Number(goalForm.protein_target) || 0,
      carb_target: Number(goalForm.carb_target) || 0,
      fat_target: Number(goalForm.fat_target) || 0,
      water_target_ml: Number(goalForm.water_target_ml) || 0,
      workout_target_per_week: Number(goalForm.workout_target_per_week) || 0,
    });
    Alert.alert("Saved", "Daily targets updated");
  };

  const submitMeal = async () => {
    const payload = {
      name: mealForm.name.trim(),
      calories: Number(mealForm.calories) || 0,
      protein: Number(mealForm.protein) || 0,
      carbs: Number(mealForm.carbs) || 0,
      fat: Number(mealForm.fat) || 0,
      is_favorite: Number(mealForm.is_favorite) ? 1 : 0,
    };
    if (!payload.name) return;
    if (editingMealId) await updateSavedMeal(db, editingMealId, payload);
    else await addSavedMeal(db, payload);
    setMealForm(emptyMeal);
    setEditingMealId(null);
    await refresh();
  };

  const confirmDeleteMeal = (meal: SavedMeal) => {
    Alert.alert("Delete meal?", meal.name, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteSavedMeal(db, meal.id);
          if (editingMealId === meal.id) { setEditingMealId(null); setMealForm(emptyMeal); }
          await refresh();
        },
      },
    ]);
  };

  return (
    <Screen>
      <Button
        label="Edit profile & recalculate targets"
        variant="secondary"
        onPress={() => navigation.navigate("ProfileSetup", { edit: true })}
        style={{ marginBottom: spacing.sm }}
      />

      <SectionHeader title="Daily targets" />
      <Card style={styles.formCard}>
        {(Object.keys(goalForm) as (keyof GoalForm)[]).map((key) => (
          <TextField
            key={key}
            label={GOAL_LABELS[key]}
            value={goalForm[key]}
            onChangeText={(v) => setGoalForm((p) => ({ ...p, [key]: v }))}
            keyboardType="numeric"
          />
        ))}
        <Button label="Save targets" onPress={saveGoals} />
      </Card>

      <SectionHeader title={editingMealId ? "Edit quick meal" : "Add quick meal"} />
      <Card style={styles.formCard}>
        <TextField label="Name" value={mealForm.name} onChangeText={(v) => setMealForm((p) => ({ ...p, name: v }))} placeholder="Protein shake" />
        {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
          <TextField key={field} label={field} value={mealForm[field]} onChangeText={(v) => setMealForm((p) => ({ ...p, [field]: v }))} keyboardType="numeric" />
        ))}
        <Button label={mealForm.is_favorite === "1" ? "⭐ Favorite" : "Mark favorite"} variant="chip" onPress={() => setMealForm((p) => ({ ...p, is_favorite: p.is_favorite === "1" ? "0" : "1" }))} />
        <Button label={editingMealId ? "Update meal" : "Add meal"} onPress={submitMeal} />
        {editingMealId ? <Button label="Cancel edit" variant="ghost" onPress={() => { setEditingMealId(null); setMealForm(emptyMeal); }} /> : null}
      </Card>

      <SectionHeader title="Quick meals" />
      {savedMeals.map((item) => (
        <View key={item.id} style={styles.mealRow}>
          <FoodPhotoCard
            name={item.name}
            calories={item.calories}
            protein={item.protein}
            carbs={item.carbs}
            fat={item.fat}
            source="saved_meal"
            subtitle={item.is_favorite ? "Favorite" : undefined}
            style={styles.mealCard}
          />
          <View style={styles.mealActions}>
            <Pressable
              style={({ focused }) => [styles.iconBtn, focusRing(focused)]}
              onPress={() => { setEditingMealId(item.id); setMealForm({ name: item.name, calories: String(item.calories), protein: String(item.protein), carbs: String(item.carbs), fat: String(item.fat), is_favorite: String(item.is_favorite) }); }}
            >
              <Text style={styles.iconBtnText}>Edit</Text>
            </Pressable>
            <Pressable style={({ focused }) => [styles.iconBtn, focusRing(focused)]} onPress={() => confirmDeleteMeal(item)}>
              <Text style={[styles.iconBtnText, { color: colors.danger }]}>Del</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </Screen>
  );
};

const styles = StyleSheet.create({
  formCard: { gap: spacing.md },
  mealRow: { gap: spacing.sm },
  mealCard: { flex: 1 },
  mealActions: { flexDirection: "row", gap: spacing.sm, justifyContent: "flex-end" },
  iconBtn: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: 8, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  iconBtnText: { ...bodyStyle("caption"), color: colors.textMuted, fontWeight: "700" },
});
