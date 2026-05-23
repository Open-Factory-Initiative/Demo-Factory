import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "./ui";

type Point = Record<string, string | number | boolean | null>;

type Props = {
  data: Point[];
  tags: string[];
};

const colors = ["#0f766e", "#2563eb", "#d97706", "#7c3aed", "#dc2626", "#475569"];

export function TrendChart({ data, tags }: Props) {
  if (!tags.length) {
    return <EmptyState title="No tags selected" message="Choose at least one tag to plot live telemetry." />;
  }
  if (!data.length) {
    return <EmptyState title="Waiting for trend history" message="Live points will appear after the next WebSocket or REST polling update." />;
  }
  return (
    <div className="chart-frame">
      <ResponsiveContainer width="100%" height={330}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ea" />
          <XAxis dataKey="time" minTickGap={28} />
          <YAxis />
          <Tooltip />
          <Legend />
          {tags.map((tag, index) => (
            <Line key={tag} dataKey={tag} dot={false} strokeWidth={2} stroke={colors[index % colors.length]} isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
