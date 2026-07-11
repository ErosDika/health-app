import { useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useDatabase } from "../db/useDatabase";
import { estimateFoodFromPhoto, PhotoEstimateItem } from "../services/photoEstimate";
import { logFoodByGrams, upsertFoodCache } from "../db/repository";
import { Button, Card, TextField } from "../components/ui";
import { colors, spacing, typography } from "../theme";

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
      if (!estimated.length) throw new Error("No estimated items");
      setItems(estimated.map((item, index) => ({ ...item, id: `${Date.now()}-${index}` })));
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
      setNote("Couldn't read the photo. Try again or enter manually.");
      Alert.alert("Couldn't read the photo, try again or enter manually.");
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (id: string, field: keyof PhotoEstimateItem, value: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: field === "name" ? value : Number(value) || 0 } : item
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
    Alert.alert("Logged", "Photo estimate items saved");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.note}>{note}</Text>
      <View style={styles.row}>
        <Button label="Take photo" onPress={() => pickImage(true)} style={styles.halfBtn} />
        <Button label="Gallery" variant="secondary" onPress={() => pickImage(false)} style={styles.halfBtn} />
      </View>
      {loading ? <Text style={styles.loading}>Analyzing image...</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: 80, gap: spacing.sm }}
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <TextField value={item.name} onChangeText={(v) => updateItem(item.id, "name", v)} />
            <TextField
              value={String(item.estimated_grams)}
              onChangeText={(v) => updateItem(item.id, "estimated_grams", v)}
              keyboardType="numeric"
              placeholder="grams"
            />
            {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
              <TextField
                key={field}
                value={String(item[field])}
                onChangeText={(v) => updateItem(item.id, field, v)}
                keyboardType="numeric"
                placeholder={field}
              />
            ))}
          </Card>
        )}
      />

      {items.length > 0 ? (
        <View style={styles.footer}>
          <Button label="Log estimates" onPress={logAll} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg },
  note: { ...typography.caption, color: colors.textSecondary },
  row: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.md },
  halfBtn: { flex: 1 },
  loading: { ...typography.body, color: colors.textSecondary, marginTop: spacing.md },
  itemCard: { gap: spacing.sm },
  footer: { position: "absolute", bottom: spacing.lg, left: spacing.lg, right: spacing.lg },
});
