import { StyleSheet, Text, TextStyle, ViewStyle } from "react-native";
import { colors } from "../../theme";
import { trackedStyle } from "../../theme/typography";

type Props = {
  value: string | number;
  unit?: string;
  style?: TextStyle;
  large?: boolean;
};

export const TrackedStat = ({ value, unit, style, large }: Props) => (
  <Text style={[large ? styles.large : styles.base, style]}>
    {value}
    {unit ? <Text style={styles.unit}>{unit}</Text> : null}
  </Text>
);

const styles = StyleSheet.create({
  base: { ...trackedStyle("tracked"), color: colors.text },
  large: { ...trackedStyle("trackedLarge"), color: colors.text },
  unit: { fontSize: 13, fontWeight: "500", color: colors.textMuted },
});
