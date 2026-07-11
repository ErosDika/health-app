import Svg, { Circle } from "react-native-svg";
import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../../theme";
import { bodyStyle } from "../../theme/typography";
import { TrackedStat } from "./TrackedStat";

type Props = {
  label: string;
  current: number;
  target: number;
  unit?: string;
  color: string;
  variant?: "ring" | "bar";
  prominent?: boolean;
};

export const MetricIndicator = ({
  label,
  current,
  target,
  unit = "g",
  color,
  variant = "bar",
  prominent = false,
}: Props) => {
  const progress = target > 0 ? Math.min(1, current / target) : 0;
  const size = prominent ? 56 : 44;
  const stroke = prominent ? 5 : 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  if (variant === "ring") {
    return (
      <View style={[styles.ringWrap, prominent && styles.prominent]}>
        <View style={styles.ringSvg}>
          <Svg width={size} height={size}>
            <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.border} strokeWidth={stroke} fill="none" />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
              rotation="-90"
              origin={`${size / 2}, ${size / 2}`}
            />
          </Svg>
        </View>
        <View style={styles.ringText}>
          <Text style={[styles.label, prominent && styles.labelProminent]}>{label}</Text>
          <TrackedStat value={Math.round(current)} unit={`/${Math.round(target)}${unit}`} style={{ color, fontSize: prominent ? 15 : 13 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.barWrap, prominent && styles.prominentBar]}>
      <View style={styles.barHeader}>
        <Text style={[styles.label, prominent && styles.labelProminent]}>{label}</Text>
        <TrackedStat value={Math.round(current)} unit={`/${Math.round(target)}${unit}`} style={{ color, fontSize: 13 }} />
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  ringWrap: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flex: 1, minWidth: 0 },
  prominent: {
    backgroundColor: colors.proteinTint,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.proteinBorder,
    padding: spacing.sm,
  },
  ringSvg: { width: 56, height: 56 },
  ringText: { flex: 1, gap: 2, minWidth: 0 },
  barWrap: { flex: 1, minWidth: 0, gap: spacing.xs },
  prominentBar: {
    backgroundColor: colors.proteinTint,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.proteinBorder,
    padding: spacing.sm,
  },
  barHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.sm },
  label: { ...bodyStyle("caption"), color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  labelProminent: { color: colors.protein, fontWeight: "700" },
  track: { height: 6, backgroundColor: colors.border, borderRadius: 99, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 99 },
});
