import { Platform, Text, View, useWindowDimensions } from "react-native";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartEmpty } from "./ChartEmpty";
import { colors } from "../../theme";
import { DailyChartPoint, MacroSplitPoint, WeightChartPoint, WeeklyWorkoutPoint } from "../../types/charts";

const grid = "rgba(255,255,255,0.06)";
const tick = { fill: colors.textMuted, fontSize: 11 };
const tooltipStyle = {
  backgroundColor: colors.card,
  border: `1px solid ${colors.border}`,
  borderRadius: 12,
  color: colors.text,
  fontSize: 12,
};

const WebOnly = ({ children }: { children: React.ReactNode }) => {
  if (Platform.OS !== "web") {
    return <ChartEmpty title="Charts on web" message="Open the web app for full chart experience." />;
  }
  return <>{children}</>;
};

export const MiniBarChart = ({
  data,
  dataKey,
  color = colors.accent,
  target,
  height = 120,
}: {
  data: DailyChartPoint[];
  dataKey: keyof DailyChartPoint;
  color?: string;
  target?: number;
  height?: number;
}) => {
  const { width } = useWindowDimensions();
  const hasData = data.some((d) => Number(d[dataKey]) > 0);
  if (!hasData) return <ChartEmpty title="No data yet" message="Start logging to see your weekly trend." icon="📈" />;

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip contentStyle={tooltipStyle} />
          {target ? <ReferenceLine y={target} stroke={colors.textMuted} strokeDasharray="4 4" /> : null}
          <Bar dataKey={dataKey as string} fill={color} radius={[6, 6, 0, 0]} maxBarSize={width < 400 ? 28 : 40} />
        </BarChart>
      </ResponsiveContainer>
    </WebOnly>
  );
};

export const CaloriesBarChart = ({ data, target, height = 220 }: { data: DailyChartPoint[]; target: number; height?: number }) => {
  const hasData = data.some((d) => d.calories > 0);
  if (!hasData) return <ChartEmpty title="No food logged this week" message="Start logging meals to see calorie charts." icon="🍽" />;
  const avg = Math.round(data.reduce((s, d) => s + d.calories, 0) / Math.max(1, data.filter((d) => d.calories > 0).length));

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={36} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} kcal`, "Calories"]} />
          <ReferenceLine y={target} stroke={colors.accent} strokeDasharray="5 5" label={{ value: "Goal", fill: colors.accent, fontSize: 10 }} />
          <Bar dataKey="calories" fill={colors.calories} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 8 }}>Avg: {avg} kcal/day</Text>
    </WebOnly>
  );
};

export const ProteinBarChart = ({ data, target, height = 220 }: { data: DailyChartPoint[]; target: number; height?: number }) => {
  const hasData = data.some((d) => d.protein > 0);
  if (!hasData) return <ChartEmpty title="No protein data" message="Log meals with protein to see your intake trend." icon="💪" />;
  const avg = Math.round(data.reduce((s, d) => s + d.protein, 0) / Math.max(1, data.filter((d) => d.protein > 0).length));

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={36} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}g`, "Protein"]} />
          <ReferenceLine y={target} stroke={colors.protein} strokeDasharray="5 5" />
          <Bar dataKey="protein" fill={colors.protein} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 8 }}>Avg: {avg}g/day</Text>
    </WebOnly>
  );
};

export const WaterBarChart = ({ data, target, height = 220 }: { data: DailyChartPoint[]; target: number; height?: number }) => {
  const chartData = data.map((d) => ({ ...d, water_l: Math.round(d.water_ml / 100) / 10 }));
  const targetL = Math.round(target / 100) / 10;
  const hasData = data.some((d) => d.water_ml > 0);
  if (!hasData) return <ChartEmpty title="No water logged" message="Track hydration to see your daily water chart." icon="💧" />;

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={36} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}L`, "Water"]} />
          <ReferenceLine y={targetL} stroke={colors.water} strokeDasharray="5 5" />
          <Bar dataKey="water_l" fill={colors.water} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </WebOnly>
  );
};

export const WeightLineChart = ({ data, height = 240 }: { data: WeightChartPoint[]; height?: number }) => {
  if (data.length < 2) {
    return <ChartEmpty title="No weight data yet" message="Add your first weight entry to see your trend." icon="⚖️" />;
  }

  const latest = data[data.length - 1]?.weight;
  const first = data[0]?.weight;
  const trend = latest && first ? (latest - first).toFixed(1) : "0";

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={40} domain={["auto", "auto"]} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} kg`, "Weight"]} />
          <Line type="monotone" dataKey="weight" stroke={colors.accent} strokeWidth={3} dot={{ r: 4, fill: colors.accent }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
      <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 8 }}>
        Current: {latest} kg · Trend: {Number(trend) >= 0 ? "+" : ""}{trend} kg
      </Text>
    </WebOnly>
  );
};

export const WorkoutWeeklyChart = ({ data, height = 220 }: { data: WeeklyWorkoutPoint[]; height?: number }) => {
  const hasData = data.some((d) => d.workouts > 0);
  if (!hasData) return <ChartEmpty title="No workouts yet" message="Complete workouts to track your weekly consistency." icon="🏋" />;

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={grid} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <ReferenceLine y={data[0]?.goal ?? 3} stroke={colors.textMuted} strokeDasharray="4 4" />
          <Bar dataKey="workouts" fill={colors.accent} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </WebOnly>
  );
};

export const MacroDonutChart = ({ data, height = 220 }: { data: MacroSplitPoint[]; height?: number }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total <= 0) return <ChartEmpty title="No macro data today" message="Log food to see your protein, carbs, and fat split." icon="🥗" />;

  return (
    <WebOnly>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} kcal`, ""]} />
        </PieChart>
      </ResponsiveContainer>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 8 }}>
        {data.map((m) => (
          <Text key={m.name} style={{ color: colors.textMuted, fontSize: 12 }}>
            <Text style={{ color: m.color }}>● </Text>
            {m.name} {Math.round((m.value / total) * 100)}%
          </Text>
        ))}
      </View>
    </WebOnly>
  );
};
