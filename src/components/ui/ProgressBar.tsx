import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing } from "../../theme";
import { bodyStyle } from "../../theme/typography";

type Props = {
  progress: number;
  color?: string;
  height?: number;
  label?: string;
};

export const ProgressBar = ({ progress, color = colors.protein, height = 8, label }: Props) => {
  const pct = Math.min(100, Math.max(0, progress * 100));
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.track, { height }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color, height }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  label: { ...bodyStyle("micro"), color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.6 },
  track: {
    width: "100%",
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  fill: { borderRadius: radius.pill },
});
