import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../../context/AuthContext";
import { AuthLayout } from "../../components/auth/AuthLayout";
import { AuthStackParamList } from "../../navigation/types";
import { Button } from "../../components/ui/Button";
import { TextField } from "../../components/ui/TextField";
import { colors, radius, spacing, typography } from "../../theme";

type Nav = NativeStackNavigationProp<AuthStackParamList>;

export const LoginScreen = () => {
  const { signIn } = useAuth();
  const navigation = useNavigation<Nav>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    if (!email.trim() || !password) { setError("Enter email and password."); return; }
    setLoading(true);
    const { error: err } = await signIn(email.trim(), password);
    setLoading(false);
    if (err) setError(err);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your fitness dashboard">
      <View style={styles.form}>
        <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@email.com" />
        <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Your password" />
        <Text style={styles.link} onPress={() => navigation.navigate("ForgotPassword")}>Forgot password?</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button label="Log In" onPress={submit} loading={loading} fullWidth />
        <View style={styles.footer}>
          <Text style={styles.footerText}>No account? </Text>
          <Text style={styles.link} onPress={() => navigation.navigate("SignUp")}>Sign up</Text>
        </View>
      </View>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  link: { ...typography.caption, color: colors.accent, fontWeight: "700", textAlign: "right" },
  error: { ...typography.caption, color: colors.danger, backgroundColor: colors.dangerTint, padding: spacing.md, borderRadius: radius.md },
  footer: { flexDirection: "row", justifyContent: "center" },
  footerText: { ...typography.caption, color: colors.textMuted },
});
