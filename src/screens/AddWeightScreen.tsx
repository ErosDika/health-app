import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { addWeight, updateProfile } from "../services/dataService";
import { colors, spacing, typography } from "../theme";

export const AddWeightScreen = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigation = useNavigation();
  const [weight, setWeight] = useState(profile?.current_weight_kg ? String(profile.current_weight_kg) : "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!user) return;
    const kg = Number(weight);
    if (!kg || kg <= 0) return Alert.alert("Enter a valid weight");
    setSaving(true);
    const { error } = await addWeight(user.id, kg);
    if (error) {
      setSaving(false);
      return Alert.alert("Error", error);
    }
    await updateProfile(user.id, { current_weight_kg: kg });
    await refreshProfile();
    setSaving(false);
    navigation.goBack();
  };

  return (
    <Screen>
      <PageHeader title="Log weight" subtitle="Track your body weight over time" />

      <Card style={styles.card}>
        <Text style={styles.hint}>Enter your current weight in kilograms</Text>
        <TextField
          label="Weight (kg)"
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          placeholder="e.g. 75.5"
        />
        {profile?.current_weight_kg ? (
          <Text style={styles.lastEntry}>Last logged: {profile.current_weight_kg} kg</Text>
        ) : null}
      </Card>

      <Button label="Save weight" fullWidth loading={saving} onPress={save} />
      <Button label="Cancel" variant="ghost" fullWidth onPress={() => navigation.goBack()} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  hint: { ...typography.body, color: colors.textSecondary },
  lastEntry: { ...typography.caption, color: colors.textMuted },
});
