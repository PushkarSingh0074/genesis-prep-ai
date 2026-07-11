import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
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

function PerformanceChart({ data = [] }) {
  // Map and sort all interviews chronologically by creation timestamp
  const chartData = [...data]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((item) => ({
      date: new Date(item.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      fullDate: new Date(item.createdAt).toLocaleDateString("en-IN"),
      company: item.company || "Mock Interview",
      score: item.overallScore || 0,
      type: item.interviewType, // Bound to capture item category characteristics
    }));

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart
        data={chartData}
        margin={{
          top: 10,
          right: 20,
          left: -15,
          bottom: 0,
        }}
      >
        <CartesianGrid stroke="#1e293b" strokeDasharray="4 4" />
        <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 12 }} />
        <YAxis stroke="#94A3B8" tick={{ fontSize: 12 }} domain={[0, 100]} />
        
        <Tooltip
          formatter={(value, name, props) => [
            `${value}%`, 
            `Score (${props.payload.type || "Other"})`
          ]}
          labelFormatter={(label, payload) => {
            if (!payload?.length) return label;
            const item = payload[0].payload;
            return `${item.company} • ${item.fullDate}`;
          }}
          contentStyle={{
            backgroundColor: "#020617",
            border: "1px solid rgba(34,211,238,.25)",
            borderRadius: "12px",
            color: "#fff",
          }}
        />

        <Line
          type="monotone"
          dataKey="score"
          stroke="#1e293b" // Base track color set neutral to showcase colored points cleanly
          strokeWidth={3}
          animationDuration={1500}
          /* ⚡ Dynamic Custom Point Renderer: Dictates anchor dot colors matching type categories */
          dot={(props) => {
            const { cx, cy, payload } = props;
            if (cx === undefined || cy === undefined) return null;
            return (
              <circle
                key={`dot-${payload.fullDate}-${cx}`}
                cx={cx}
                cy={cy}
                r={6}
                fill={getColor(payload.type)}
                stroke="#0f172a"
                strokeWidth={2}
              />
            );
          }}
          activeDot={(props) => {
            const { cx, cy, payload } = props;
            if (cx === undefined || cy === undefined) return null;
            return (
              <circle
                cx={cx}
                cy={cy}
                r={9}
                fill={getColor(payload.type)}
                stroke="#fff"
                strokeWidth={2}
              />
            );
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default PerformanceChart;