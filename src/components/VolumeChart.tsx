import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { startOfWeek, format, addWeeks } from "date-fns";
import { WorkoutSession } from "../types";

interface Props {
  sessions: WorkoutSession[];
}

export default function VolumeChart({ sessions }: Props) {
  const now = new Date();
  const data = Array.from({ length: 8 }, (_, i) => {
    const weekStart = startOfWeek(addWeeks(now, i - 7), { weekStartsOn: 1 });
    const weekEnd = addWeeks(weekStart, 1);
    const label = format(weekStart, "M/d");

    const volume = sessions
      .filter((s) => {
        const d = new Date(s.date);
        return d >= weekStart && d < weekEnd && s.didWorkout;
      })
      .reduce((sum, s) => sum + s.exercises.reduce((a, e) => a + e.totalVolume, 0), 0);

    return { label, volume };
  });

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
        <XAxis dataKey="label" tick={{ fill: "#888", fontSize: 10 }} />
        <YAxis tick={{ fill: "#888", fontSize: 10 }} />
        <Tooltip
          contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8 }}
          labelStyle={{ color: "#aaa" }}
          itemStyle={{ color: "#22c55e" }}
          formatter={(v: number) => [`${v.toLocaleString()} kg`, "볼륨"]}
        />
        <Bar dataKey="volume" fill="#22c55e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
