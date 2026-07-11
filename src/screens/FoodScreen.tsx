import { useCallback, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import {
  deleteFoodLogEntry,
  getRecentFoods,
  getSavedMeals,
  getTodayFoodLog,
  logFoodFromSaved,
  logManualFood,
  relogFoodEntry,
} from "../db/repository";
import { FoodLogEntry, SavedMeal } from "../types";
import { RootStackParamList } from "../navigation/types";
import { isNative } from "../utils/platform";

const emptyManual = { name: "", calories: "", protein: "", carbs: "", fat: "" };

export const FoodScreen = () => {
  const db = useDatabase();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [recentFoods, setRecentFoods] = useState<FoodLogEntry[]>([]);
  const [todayLog, setTodayLog] = useState<FoodLogEntry[]>([]);
  const [manual, setManual] = useState(emptyManual);
  const [saveAsMeal, setSaveAsMeal] = useState(false);

  const refresh = useCallback(async () => {
    const [saved, recent, today] = await Promise.all([getSavedMeals(db), getRecentFoods(db), getTodayFoodLog(db)]);
    setSavedMeals(saved);
    setRecentFoods(recent);
    setTodayLog(today);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const sortedMeals = useMemo(
    () => [...savedMeals].sort((a, b) => b.is_favorite - a.is_favorite || b.id - a.id),
    [savedMeals]
  );

  const quickLog = async (savedMealId: number) => {
    await logFoodFromSaved(db, savedMealId);
    await refresh();
  };

  const submitManual = async () => {
    if (!manual.name.trim()) return;
    await logManualFood(
      db,
      {
        name: manual.name.trim(),
        calories: Number(manual.calories) || 0,
        protein: Number(manual.protein) || 0,
        carbs: Number(manual.carbs) || 0,
        fat: Number(manual.fat) || 0,
      },
      saveAsMeal
    );
    setManual(emptyManual);
    setSaveAsMeal(false);
    await refresh();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Add food fast</Text>
      <Text style={styles.subheader}>Saved meals (one tap)</Text>
      <View style={styles.entryRow}>
        <Pressable style={styles.entryButton} onPress={() => navigation.navigate("FoodSearch")}>
          <Text style={styles.entryButtonText}>Search food database</Text>
        </Pressable>
        {isNative ? (
          <Pressable style={styles.entryButton} onPress={() => navigation.navigate("BarcodeScanner")}>
            <Text style={styles.entryButtonText}>Scan barcode</Text>
          </Pressable>
        ) : null}
      </View>
      {isNative ? (
        <Pressable style={styles.entryButton} onPress={() => navigation.navigate("PhotoEstimate")}>
          <Text style={styles.entryButtonText}>Scan photo</Text>
        </Pressable>
      ) : (
        <Text style={styles.webNote}>Barcode and photo scanning are available in the mobile app.</Text>
      )}

      <FlatList
        data={sortedMeals}
        keyExtractor={(item) => String(item.id)}
        scrollEnabled={false}
        numColumns={2}
        columnWrapperStyle={{ gap: 8 }}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => (
          <Pressable style={styles.mealCard} onPress={() => quickLog(item.id)}>
            <Text style={styles.mealName}>{item.is_favorite ? "⭐ " : ""}{item.name}</Text>
            <Text style={styles.mealMeta}>
              {Math.round(item.calories)} kcal | {Math.round(item.protein)}p
            </Text>
          </Pressable>
        )}
      />

      <Text style={styles.subheader}>Recently logged</Text>
      {recentFoods.map((food) => (
        <Pressable
          key={food.id}
          style={styles.row}
          onPress={() => {
            if (food.saved_meal_id) {
              quickLog(food.saved_meal_id);
            } else {
              relogFoodEntry(db, food.id).then(refresh);
            }
          }}
        >
          <Text style={styles.rowTitle}>{food.name}</Text>
          <Text style={styles.rowMeta}>{Math.round(food.calories)} kcal</Text>
        </Pressable>
      ))}

      <Text style={styles.subheader}>Manual entry</Text>
      <View style={styles.card}>
        <TextInput
          style={styles.input}
          value={manual.name}
          onChangeText={(v) => setManual((p) => ({ ...p, name: v }))}
          placeholder="Name"
        />
        <View style={styles.inlineInputs}>
          {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
            <TextInput
              key={field}
              style={[styles.input, styles.smallInput]}
              value={manual[field]}
              onChangeText={(v) => setManual((p) => ({ ...p, [field]: v }))}
              placeholder={field}
              keyboardType="numeric"
            />
          ))}
        </View>
        <Pressable style={styles.secondaryButton} onPress={() => setSaveAsMeal((p) => !p)}>
          <Text>{saveAsMeal ? "✓ Will save as new saved meal" : "Save as new saved meal?"}</Text>
        </Pressable>
        <Pressable style={styles.primaryButton} onPress={submitManual}>
          <Text style={styles.primaryText}>Log manual food</Text>
        </Pressable>
      </View>

      <Text style={styles.subheader}>Today's food log</Text>
      {todayLog.map((item) => (
        <Pressable
          key={item.id}
          style={styles.row}
          onPress={() =>
            Alert.alert("Delete log?", item.name, [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                  await deleteFoodLogEntry(db, item.id);
                  await refresh();
                },
              },
            ])
          }
        >
          <Text style={styles.rowTitle}>{item.name}</Text>
          <Text style={styles.rowMeta}>
            {Math.round(item.calories)} kcal | {Math.round(item.protein)}p
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 16, gap: 10, paddingBottom: 28 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  subheader: { fontSize: 16, fontWeight: "600", color: "#111827", marginTop: 8 },
  entryRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  entryButton: { backgroundColor: "#ecfeff", borderWidth: 1, borderColor: "#67e8f9", borderRadius: 8, padding: 10 },
  entryButtonText: { color: "#0e7490", fontWeight: "600" },
  webNote: { fontSize: 12, color: "#6b7280", fontStyle: "italic", marginTop: 2 },
  mealCard: {
    flex: 1,
    minHeight: 80,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 10,
    justifyContent: "space-between",
  },
  mealName: { fontSize: 14, fontWeight: "600" },
  mealMeta: { fontSize: 12, color: "#6b7280" },
  row: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
  },
  rowTitle: { fontSize: 14, fontWeight: "600" },
  rowMeta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  card: { backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#e5e7eb", padding: 10, gap: 8 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 8, backgroundColor: "#fff" },
  inlineInputs: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  smallInput: { flexBasis: "48%" },
  secondaryButton: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, alignItems: "center" },
  primaryButton: { backgroundColor: "#2563eb", borderRadius: 8, padding: 10, alignItems: "center" },
  primaryText: { color: "#fff", fontWeight: "600" },
});
