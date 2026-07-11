import { StyleSheet, Text, View } from "react-native";

type Props = {
  label: string;
  value: string;
  helper?: string;
  prominent?: boolean;
};

export const StatCard = ({ label, value, helper, prominent }: Props) => {
  return (
    <View style={[styles.card, prominent && styles.prominentCard]}>
      <Text style={[styles.label, prominent && styles.prominentLabel]}>{label}</Text>
      <Text style={[styles.value, prominent && styles.prominentValue]}>{value}</Text>
      {helper ? <Text style={[styles.helper, prominent && styles.prominentHelper]}>{helper}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    gap: 4,
  },
  prominentCard: {
    backgroundColor: "#eff6ff",
    borderColor: "#2563eb",
    borderWidth: 2,
  },
  label: {
    fontSize: 13,
    color: "#4b5563",
  },
  prominentLabel: {
    color: "#1d4ed8",
    fontWeight: "600",
  },
  value: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },
  prominentValue: {
    fontSize: 26,
    color: "#1e40af",
  },
  helper: {
    fontSize: 12,
    color: "#6b7280",
  },
  prominentHelper: {
    color: "#1d4ed8",
    fontWeight: "500",
  },
});
