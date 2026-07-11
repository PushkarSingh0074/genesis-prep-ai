import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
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

function PiePerformance({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center text-slate-400">
        No interview data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="45%"
          innerRadius={70}
          outerRadius={105}
          paddingAngle={4}
          animationDuration={1200}
        >
          {data.map((entry, index) => (
            /* ⚡ Bound explicitly to match the slice category parameters */
            <Cell 
              key={`cell-pie-${index}`} 
              fill={getColor(entry.name)} 
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => [`${value} Sessions`, "Practice Count"]}
          contentStyle={{
            backgroundColor: "#020617",
            border: "1px solid rgba(34,211,238,.25)",
            borderRadius: "12px",
            color: "#fff",
          }}
        />
        <Legend
          verticalAlign="bottom"
          align="center"
          iconType="circle"
          wrapperStyle={{
            color: "#CBD5E1",
            fontSize: "13px",
            paddingTop: "20px",
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default PiePerformance;