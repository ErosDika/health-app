import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { useDatabase } from "../db/useDatabase";
import { LogFoodModal } from "../components/LogFoodModal";
import { FoodPhotoCard, Screen, TextField } from "../components/ui";
import { logFoodByGrams, searchFoodCacheByName, upsertFoodCache } from "../db/repository";
import { searchOpenFoodFacts, OpenFoodItem } from "../services/foodApi";
import { FoodCacheEntry } from "../types";
import { colors, spacing } from "../theme";
import { bodyStyle, displayStyle } from "../theme/typography";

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
    <Screen scroll={false}>
      <Text style={styles.header}>Search food database</Text>
      <TextField
        value={query}
        onChangeText={setQuery}
        placeholder="e.g. greek yogurt, oats, chicken breast"
      />
      {loading ? <ActivityIndicator style={{ marginTop: 14 }} color={colors.protein} /> : null}
      <FlatList
        style={styles.listFlex}
        data={results}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.list}
        ListEmptyComponent={emptyState ? <Text style={styles.empty}>{emptyState}</Text> : null}
        renderItem={({ item }) => (
          <FoodPhotoCard
            name={item.name}
            calories={item.caloriesPer100g}
            protein={item.proteinPer100g}
            carbs={item.carbsPer100g}
            fat={item.fatPer100g}
            imageUrl={item.imageUrl}
            source="database"
            subtitle={item.fromCache ? "Cached · per 100g" : "Per 100g"}
            onPress={() => setSelected(item)}
            style={styles.resultCard}
          />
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
    </Screen>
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
        imageUrl: null,
        fromCache: true,
      });
    }
  }
  return Array.from(map.values()).slice(0, 20);
};

const styles = StyleSheet.create({
  header: { ...displayStyle("displayLarge"), color: colors.text, marginBottom: spacing.sm },
  listFlex: { flex: 1 },
  list: { paddingBottom: spacing.xxl, paddingTop: spacing.sm, gap: spacing.sm },
  resultCard: { marginBottom: spacing.sm },
  empty: { ...bodyStyle("body"), color: colors.textMuted, marginTop: spacing.lg },
});
