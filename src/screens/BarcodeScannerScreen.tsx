import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useDatabase } from "../db/useDatabase";
import { LogFoodModal } from "../components/LogFoodModal";
import { logFoodByGrams, upsertFoodCache, getFoodCacheByBarcode } from "../db/repository";
import { lookupBarcodeOpenFoodFacts, OpenFoodItem } from "../services/foodApi";

export const BarcodeScannerScreen = () => {
  const db = useDatabase();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanningEnabled, setScanningEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Scan a barcode.");
  const [selected, setSelected] = useState<OpenFoodItem | null>(null);
  const [manual, setManual] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "", grams: "100" });

  const onScanned = async ({ data }: { data: string }) => {
    if (!scanningEnabled || loading) return;
    setScanningEnabled(false);
    setLoading(true);
    setMessage("Looking up barcode...");
    try {
      const cached = await getFoodCacheByBarcode(db, data);
      if (cached) {
        setSelected({
          name: cached.name,
          barcode: cached.barcode,
          caloriesPer100g: cached.calories_per_100g,
          proteinPer100g: cached.protein_per_100g,
          carbsPer100g: cached.carbs_per_100g,
          fatPer100g: cached.fat_per_100g,
        });
        setMessage(`Found (cached): ${cached.name}`);
        return;
      }

      const found = await lookupBarcodeOpenFoodFacts(data);
      if (!found) {
        setMessage("Barcode not found. Enter manually below.");
      } else {
        setSelected(found);
        await upsertFoodCache(db, { ...found, source: "openfoodfacts" });
        setMessage(`Found: ${found.name}`);
      }
    } catch {
      setMessage("Couldn't fetch barcode data. Enter manually below.");
    } finally {
      setLoading(false);
      setTimeout(() => setScanningEnabled(true), 900);
    }
  };

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Scan barcode</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant camera permission</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Scan barcode</Text>
      <CameraView style={styles.camera} barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }} onBarcodeScanned={onScanned} />
      {loading ? <ActivityIndicator style={{ marginTop: 8 }} /> : null}
      <Text style={styles.note}>{message}</Text>

      <View style={styles.card}>
        <Text style={styles.subheader}>Manual fallback</Text>
        <TextInput style={styles.input} placeholder="Food name" value={manual.name} onChangeText={(v) => setManual((p) => ({ ...p, name: v }))} />
        <TextInput style={styles.input} placeholder="grams" keyboardType="numeric" value={manual.grams} onChangeText={(v) => setManual((p) => ({ ...p, grams: v }))} />
        {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
          <TextInput
            key={field}
            style={styles.input}
            keyboardType="numeric"
            placeholder={`${field} per 100g`}
            value={manual[field]}
            onChangeText={(v) => setManual((p) => ({ ...p, [field]: v }))}
          />
        ))}
        <Pressable
          style={styles.button}
          onPress={async () => {
            if (!manual.name.trim()) return;
            await logFoodByGrams(db, {
              name: manual.name.trim(),
              caloriesPer100g: Number(manual.calories) || 0,
              proteinPer100g: Number(manual.protein) || 0,
              carbsPer100g: Number(manual.carbs) || 0,
              fatPer100g: Number(manual.fat) || 0,
              grams: Number(manual.grams) || 100,
              source: "manual",
            });
            setMessage("Logged manual entry.");
          }}
        >
          <Text style={styles.buttonText}>Log manual food</Text>
        </Pressable>
      </View>

      <LogFoodModal
        visible={Boolean(selected)}
        title="Log barcode food"
        food={selected}
        onClose={() => setSelected(null)}
        onConfirm={async (grams) => {
          if (!selected) return;
          await logFoodByGrams(db, {
            name: selected.name,
            caloriesPer100g: selected.caloriesPer100g,
            proteinPer100g: selected.proteinPer100g,
            carbsPer100g: selected.carbsPer100g,
            fatPer100g: selected.fatPer100g,
            grams,
            source: "barcode",
            barcode: selected.barcode,
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827", marginBottom: 10 },
  camera: { height: 220, borderRadius: 10, overflow: "hidden" },
  note: { fontSize: 13, color: "#374151", marginTop: 8 },
  card: { marginTop: 12, backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, gap: 8 },
  subheader: { fontSize: 15, fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 8, backgroundColor: "#fff" },
  button: { backgroundColor: "#2563eb", borderRadius: 8, padding: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
});
