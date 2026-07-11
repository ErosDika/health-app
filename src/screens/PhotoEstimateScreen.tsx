import { useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useDatabase } from "../db/useDatabase";
import { estimateFoodFromPhoto, PhotoEstimateItem } from "../services/photoEstimate";
import { logFoodByGrams, upsertFoodCache } from "../db/repository";

type EditableEstimate = PhotoEstimateItem & { id: string };

export const PhotoEstimateScreen = () => {
  const db = useDatabase();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<EditableEstimate[]>([]);
  const [note, setNote] = useState("AI estimate — adjust if needed");

  const pickImage = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required");
      return;
    }
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.7 });
    if (result.canceled || !result.assets[0]?.base64) return;

    setLoading(true);
    try {
      const estimated = await estimateFoodFromPhoto(result.assets[0].base64);
      if (!estimated.length) {
        throw new Error("No estimated items");
      }
      setItems(
        estimated.map((item, index) => ({
          ...item,
          id: `${Date.now()}-${index}`,
        }))
      );
      for (const item of estimated) {
        const grams = item.estimated_grams || 100;
        await upsertFoodCache(db, {
          name: item.name,
          caloriesPer100g: (item.calories / grams) * 100,
          proteinPer100g: (item.protein / grams) * 100,
          carbsPer100g: (item.carbs / grams) * 100,
          fatPer100g: (item.fat / grams) * 100,
          source: "photo_estimate",
        });
      }
      setNote("AI estimate — adjust if needed");
    } catch {
      setItems([]);
      setNote("Couldn't read the photo, try again or enter manually.");
      Alert.alert("Couldn't read the photo, try again or enter manually.");
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (id: string, field: keyof PhotoEstimateItem, value: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === "name" ? value : Number(value) || 0,
            }
          : item
      )
    );
  };

  const logAll = async () => {
    for (const item of items) {
      const grams = item.estimated_grams || 100;
      await logFoodByGrams(db, {
        name: item.name,
        caloriesPer100g: (item.calories / grams) * 100,
        proteinPer100g: (item.protein / grams) * 100,
        carbsPer100g: (item.carbs / grams) * 100,
        fatPer100g: (item.fat / grams) * 100,
        grams,
        source: "photo_estimate",
      });
    }
    Alert.alert("Logged photo estimate items");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Scan photo</Text>
      <Text style={styles.note}>{note}</Text>
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={() => pickImage(true)}>
          <Text style={styles.buttonText}>Take Photo</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={() => pickImage(false)}>
          <Text style={styles.buttonText}>Choose From Gallery</Text>
        </Pressable>
      </View>
      {loading ? <Text style={styles.loading}>Analyzing image...</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TextInput value={item.name} onChangeText={(v) => updateItem(item.id, "name", v)} style={styles.input} />
            <TextInput
              value={String(item.estimated_grams)}
              onChangeText={(v) => updateItem(item.id, "estimated_grams", v)}
              style={styles.input}
              keyboardType="numeric"
              placeholder="grams"
            />
            {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
              <TextInput
                key={field}
                value={String(item[field])}
                onChangeText={(v) => updateItem(item.id, field, v)}
                style={styles.input}
                keyboardType="numeric"
                placeholder={field}
              />
            ))}
          </View>
        )}
      />

      {items.length > 0 ? (
        <Pressable style={styles.button} onPress={logAll}>
          <Text style={styles.buttonText}>Log estimates</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  note: { marginTop: 6, fontSize: 12, color: "#6b7280" },
  row: { flexDirection: "row", gap: 8, marginTop: 12 },
  button: { flex: 1, backgroundColor: "#2563eb", borderRadius: 8, padding: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
  loading: { marginTop: 10, color: "#374151" },
  card: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, gap: 8, marginTop: 8 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 8, backgroundColor: "#fff" },
});
