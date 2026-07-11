import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useDatabase } from "../db/useDatabase";
import { addWeight } from "../db/repository";

export const AddWeightScreen = () => {
  const db = useDatabase();
  const navigation = useNavigation();
  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");

  const submit = async () => {
    const value = Number(weight);
    if (!value) return;
    await addWeight(db, value, notes);
    Alert.alert("Weight added");
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add weight</Text>
      <TextInput
        style={styles.input}
        value={weight}
        onChangeText={setWeight}
        keyboardType="numeric"
        placeholder="Weight (kg)"
      />
      <TextInput style={styles.input} value={notes} onChangeText={setNotes} placeholder="Notes (optional)" />
      <Pressable style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16, gap: 10 },
  header: { fontSize: 24, fontWeight: "700", color: "#111827" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, backgroundColor: "#fff" },
  button: { backgroundColor: "#2563eb", borderRadius: 8, padding: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
});
