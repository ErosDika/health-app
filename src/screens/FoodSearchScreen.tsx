import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useDatabase } from "../db/useDatabase";
import { LogFoodModal } from "../components/LogFoodModal";
import { logFoodByGrams, searchFoodCacheByName, upsertFoodCache } from "../db/repository";
import { searchOpenFoodFacts, OpenFoodItem } from "../services/foodApi";
import { FoodCacheEntry } from "../types";

type SearchResult = OpenFoodItem & { key: string; fromCache?: boolean };

export const FoodSearchScreen = () => {
  const db = useDatabase();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState<SearchResult | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setError("");
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const [online, cached] = await Promise.all([
          searchOpenFoodFacts(trimmed).catch(() => []),
          searchFoodCacheByName(db, trimmed, 20),
        ]);
        for (const item of online) {
          await upsertFoodCache(db, { ...item, source: "openfoodfacts" });
        }
        const merged = mergeResults(online, cached);
        setResults(merged);
        if (merged.length === 0) setError("No results found. Try another keyword or manual entry.");
      } catch {
        setError("Couldn't search right now. Try again or use manual entry.");
      } finally {
        setLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [db, query]);

  const emptyState = useMemo(() => {
    if (!query.trim()) return "Search foods by name.";
    if (loading) return "";
    return error || "No results.";
  }, [error, loading, query]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Search food database</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. greek yogurt, oats, chicken breast"
        value={query}
        onChangeText={setQuery}
      />
      {loading ? <ActivityIndicator style={{ marginTop: 14 }} /> : null}
      <FlatList
        data={results}
        keyExtractor={(item) => item.key}
        contentContainerStyle={{ paddingBottom: 20, paddingTop: 8 }}
        ListEmptyComponent={emptyState ? <Text style={styles.empty}>{emptyState}</Text> : null}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => setSelected(item)}>
            <Text style={styles.rowTitle}>{item.name}</Text>
            <Text style={styles.rowMeta}>
              {Math.round(item.caloriesPer100g)} kcal / 100g {item.fromCache ? "• cached" : ""}
            </Text>
          </Pressable>
        )}
      />
      <LogFoodModal
        visible={Boolean(selected)}
        title="Log Food"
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
            source: "database",
            barcode: selected.barcode,
          });
        }}
      />
    </View>
  );
};

const mergeResults = (online: OpenFoodItem[], cached: FoodCacheEntry[]): SearchResult[] => {
  const map = new Map<string, SearchResult>();
  for (const item of online) {
    const key = item.barcode ? `barcode:${item.barcode}` : `name:${item.name.toLowerCase()}`;
    map.set(key, { ...item, key });
  }
  for (const item of cached) {
    const key = item.barcode ? `barcode:${item.barcode}` : `name:${item.name.toLowerCase()}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: item.name,
        barcode: item.barcode,
        caloriesPer100g: item.calories_per_100g,
        proteinPer100g: item.protein_per_100g,
        carbsPer100g: item.carbs_per_100g,
        fatPer100g: item.fat_per_100g,
        fromCache: true,
      });
    }
  }
  return Array.from(map.values()).slice(0, 20);
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, backgroundColor: "#fff" },
  row: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 10, marginTop: 8 },
  rowTitle: { fontSize: 14, fontWeight: "600" },
  rowMeta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  empty: { color: "#6b7280", marginTop: 16 },
});
