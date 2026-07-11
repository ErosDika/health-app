import { useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useDatabase } from "../db/useDatabase";
import { LogFoodModal } from "../components/LogFoodModal";
import { logFoodByGrams, upsertFoodCache, getFoodCacheByBarcode } from "../db/repository";
import { lookupBarcodeOpenFoodFacts, OpenFoodItem } from "../services/foodApi";
import { Button, Card, TextField } from "../components/ui";
import { colors, spacing, typography } from "../theme";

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
        <Button label="Grant camera permission" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }}
        onBarcodeScanned={onScanned}
      />
      {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: spacing.sm }} /> : null}
      <Text style={styles.note}>{message}</Text>

      <Card style={styles.manualCard}>
        <Text style={styles.subheader}>Manual fallback</Text>
        <TextField placeholder="Food name" value={manual.name} onChangeText={(v) => setManual((p) => ({ ...p, name: v }))} />
        <TextField placeholder="Grams" keyboardType="numeric" value={manual.grams} onChangeText={(v) => setManual((p) => ({ ...p, grams: v }))} />
        {(["calories", "protein", "carbs", "fat"] as const).map((field) => (
          <TextField
            key={field}
            keyboardType="numeric"
            placeholder={`${field} per 100g`}
            value={manual[field]}
            onChangeText={(v) => setManual((p) => ({ ...p, [field]: v }))}
          />
        ))}
        <Button
          label="Log manual food"
          variant="secondary"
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
        />
      </Card>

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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl },
  header: { ...typography.h1, color: colors.text, fontSize: 24 },
  camera: { height: 220, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: colors.border },
  note: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  manualCard: { marginTop: spacing.md, gap: spacing.sm },
  subheader: { ...typography.h3, color: colors.text, marginBottom: spacing.xs },
});
