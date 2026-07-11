import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../../context/AuthContext";
import { AuthStackParamList } from "../../navigation/types";
import { Button } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { Screen } from "../../components/ui/Screen";
import { TextField } from "../../components/ui/TextField";
import { colors, radius, spacing, typography } from "../../theme";

type Nav = NativeStackNavigationProp<AuthStackParamList>;

export const SignUpScreen = () => {
  const { signUp } = useAuth();
  const navigation = useNavigation<Nav>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    if (!name.trim()) return setError("Enter your name.");
    if (!email.trim()) return setError("Enter your email.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setLoading(true);
    const { error: err, needsEmailConfirmation } = await signUp(email.trim(), password, name.trim());
    setLoading(false);

    if (err) {
      setError(err);
      return;
    }

    if (needsEmailConfirmation) {
      Alert.alert(
        "Confirm your email",
        "We sent a confirmation link. After confirming, log in to continue.",
        [{ text: "Go to Login", onPress: () => navigation.navigate("Login") }]
      );
    }
  };

  return (
    <Screen>
      <View style={styles.brandRow}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>F</Text>
        </View>
        <Text style={styles.brand}>FitBoard</Text>
      </View>

      <PageHeader title="Create account" subtitle="Start tracking in under a minute" />

      <View style={styles.form}>
        <TextField label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@email.com"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Min. 6 characters"
        />
        <TextField
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          placeholder="Repeat password"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button label="Create account" fullWidth loading={loading} onPress={submit} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Pressable onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>Log in</Text>
        </Pressable>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  brandRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.lg },
  logo: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.proteinTint,
    borderWidth: 1,
    borderColor: colors.proteinBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: colors.accent, fontWeight: "800", fontSize: 20 },
  brand: { ...typography.h2, color: colors.text },
  form: { gap: spacing.md },
  error: {
    ...typography.caption,
    color: colors.danger,
    backgroundColor: colors.dangerTint,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: spacing.xl },
  footerText: { ...typography.caption, color: colors.textMuted },
  link: { ...typography.caption, color: colors.accent, fontWeight: "700" },
});
