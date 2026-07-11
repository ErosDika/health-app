import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import { addSavedMeal, deleteSavedMeal, getGoals, getSavedMeals, updateGoals, updateSavedMeal } from "../db/repository";
import { Goals, SavedMeal } from "../types";
import { RootStackParamList } from "../navigation/types";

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
  workout_target_per_week: "Workouts per week",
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

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const saveGoals = async () => {
    await updateGoals(db, {
      calorie_target: Number(goalForm.calorie_target) || 0,
      protein_target: Number(goalForm.protein_target) || 0,
      carb_target: Number(goalForm.carb_target) || 0,
      fat_target: Number(goalForm.fat_target) || 0,
      water_target_ml: Number(goalForm.water_target_ml) || 0,
      workout_target_per_week: Number(goalForm.workout_target_per_week) || 0,
    });
    Alert.alert("Goals updated");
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

    if (editingMealId) {
      await updateSavedMeal(db, editingMealId, payload);
    } else {
      await addSavedMeal(db, payload);
    }
    setMealForm(emptyMeal);
    setEditingMealId(null);
    await refresh();
  };

  const confirmDeleteMeal = (meal: SavedMeal) => {
    Alert.alert("Delete saved meal?", meal.name, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteSavedMeal(db, meal.id);
          if (editingMealId === meal.id) {
            setEditingMealId(null);
            setMealForm(emptyMeal);
          }
          await refresh();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Settings</Text>

      <Pressable
        style={styles.profileButton}
        onPress={() => navigation.navigate("ProfileSetup", { edit: true })}
      >
        <Text style={styles.profileButtonText}>Edit Profile & Recalculate Targets</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.section}>Daily targets</Text>
        {(Object.keys(goalForm) as (keyof GoalForm)[]).map((key) => (
          <View key={key}>
            <Text style={styles.fieldLabel}>{GOAL_LABELS[key]}</Text>
            <TextInput
              style={styles.input}
              value={goalForm[key]}
              onChangeText={(v) => setGoalForm((p) => ({ ...p, [key]: v }))}
              keyboardType="numeric"
            />
          </View>
        ))}
        <Pressable style={styles.primaryButton} onPress={saveGoals}>
          <Text style={styles.primaryText}>Save targets</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>{editingMealId ? "Edit saved meal" : "Add saved meal"}</Text>
        <TextInput
          style={styles.input}
          value={mealForm.name}
          onChangeText={(v) => setMealForm((p) => ({ ...p, name: v }))}
          placeholder="Meal name"
        />
        {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
          <TextInput
            key={field}
            style={styles.input}
            value={mealForm[field]}
            onChangeText={(v) => setMealForm((p) => ({ ...p, [field]: v }))}
            placeholder={field}
            keyboardType="numeric"
          />
        ))}
        <Pressable
          style={styles.secondaryButton}
          onPress={() =>
            setMealForm((p) => ({
              ...p,
              is_favorite: p.is_favorite === "1" ? "0" : "1",
            }))
          }
        >
          <Text>{mealForm.is_favorite === "1" ? "⭐ Favorite" : "Mark as favorite?"}</Text>
        </Pressable>
        <Pressable style={styles.primaryButton} onPress={submitMeal}>
          <Text style={styles.primaryText}>{editingMealId ? "Update meal" : "Add meal"}</Text>
        </Pressable>
        {editingMealId ? (
          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              setEditingMealId(null);
              setMealForm(emptyMeal);
            }}
          >
            <Text>Cancel edit</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.section}>Saved meals</Text>
      <FlatList
        data={savedMeals}
        keyExtractor={(item) => String(item.id)}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>
                {item.is_favorite ? "⭐ " : ""}
                {item.name}
              </Text>
              <Text style={styles.rowMeta}>
                {Math.round(item.calories)} kcal | {Math.round(item.protein)}p | {Math.round(item.carbs)}c |{" "}
                {Math.round(item.fat)}f
              </Text>
            </View>
            <Pressable
              style={styles.smallAction}
              onPress={() => {
                setEditingMealId(item.id);
                setMealForm({
                  name: item.name,
                  calories: String(item.calories),
                  protein: String(item.protein),
                  carbs: String(item.carbs),
                  fat: String(item.fat),
                  is_favorite: String(item.is_favorite),
                });
              }}
            >
              <Text>Edit</Text>
            </Pressable>
            <Pressable style={styles.smallAction} onPress={() => confirmDeleteMeal(item)}>
              <Text>Delete</Text>
            </Pressable>
          </View>
        )}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 10, paddingBottom: 28 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  profileButton: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  profileButtonText: { color: "#1d4ed8", fontWeight: "600", fontSize: 14 },
  section: { fontSize: 16, fontWeight: "600", color: "#111827" },
  fieldLabel: { fontSize: 13, color: "#6b7280", marginBottom: 2 },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, gap: 8 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 8, backgroundColor: "#fff" },
  primaryButton: { backgroundColor: "#2563eb", borderRadius: 8, padding: 10, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "600" },
  secondaryButton: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, alignItems: "center" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    gap: 8,
  },
  rowTitle: { fontSize: 14, fontWeight: "600" },
  rowMeta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  smallAction: { borderWidth: 1, borderColor: "#d1d5db", paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8 },
});
