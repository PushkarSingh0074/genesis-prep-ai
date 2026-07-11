import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

const getColor = (type) => {
  switch ((type || "").toLowerCase().trim()) {
    case "technical":
      return "#3B82F6";
    case "hr":
      return "#10B981";
    case "technical + hr":
    case "technical+hr":
      return "#8B5CF6";
    case "resume":
      return "#F59E0B";
    default:
      return "#06B6D4";
  }
};

function TopicChart({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center text-slate-400">
        No interview data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart
        data={data}
        margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
      >
        <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />
        <XAxis dataKey="topic" stroke="#94A3B8" tick={{ fontSize: 13 }} />
        <YAxis stroke="#94A3B8" tick={{ fontSize: 13 }} domain={[0, 100]} />
        <Tooltip
          formatter={(value) => [`${value}%`, "Average Score"]}
          cursor={{ fill: "rgba(255,255,255,.03)" }}
          contentStyle={{
            backgroundColor: "#020617",
            border: "1px solid rgba(34,211,238,.25)",
            borderRadius: "12px",
            color: "#fff",
          }}
        />
        <Bar dataKey="score" radius={[12, 12, 0, 0]} animationDuration={1200}>
          {data.map((entry, index) => (
            /* ⚡ Bound explicitly to evaluate matching type string variables */
            <Cell 
              key={`cell-topic-${index}`} 
              fill={getColor(entry.topic)} 
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default TopicChart;