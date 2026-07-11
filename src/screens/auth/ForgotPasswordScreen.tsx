import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { Screen } from "../../components/ui/Screen";
import { TextField } from "../../components/ui/TextField";
import { colors, radius, spacing, typography } from "../../theme";

export const ForgotPasswordScreen = () => {
  const { resetPassword } = useAuth();
  const navigation = useNavigation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async () => {
    setError("");
    setSuccess("");
    if (!email.trim()) return setError("Enter your email address.");
    setLoading(true);
    const { error: err } = await resetPassword(email.trim());
    setLoading(false);
    if (err) setError(err);
    else setSuccess("Reset link sent! Check your email inbox.");
  };

  return (
    <Screen>
      <PageHeader title="Reset password" subtitle="We'll email you a secure reset link" />

      <View style={styles.form}>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@email.com"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {success ? <Text style={styles.success}>{success}</Text> : null}
        <Button label="Send reset link" fullWidth loading={loading} onPress={submit} />
        <Button label="Back to login" variant="ghost" fullWidth onPress={() => navigation.goBack()} />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  error: {
    ...typography.caption,
    color: colors.danger,
    backgroundColor: colors.dangerTint,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  success: {
    ...typography.caption,
    color: colors.accent,
    backgroundColor: colors.successTint,
    padding: spacing.md,
    borderRadius: radius.md,
  },
});
