import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import { getWorkoutHistory } from "../db/repository";
import { RootStackParamList } from "../navigation/types";
import { Workout } from "../types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export const HistoryScreen = () => {
  const db = useDatabase();
  const navigation = useNavigation<Nav>();
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  useFocusEffect(
    useCallback(() => {
      getWorkoutHistory(db).then(setWorkouts);
    }, [db])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Workout history</Text>
      <FlatList
        data={workouts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => navigation.navigate("WorkoutDetail", { workoutId: item.id })}>
            <Text style={styles.title}>{item.notes?.trim() || `Session #${item.id}`}</Text>
            <Text style={styles.meta}>{item.log_date}</Text>
            <Text style={styles.meta}>Completed: {item.completed_at ?? "No time"}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No completed workouts yet.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827", marginBottom: 10 },
  row: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, marginBottom: 8 },
  title: { fontSize: 14, fontWeight: "600" },
  meta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  empty: { color: "#6b7280" },
});
