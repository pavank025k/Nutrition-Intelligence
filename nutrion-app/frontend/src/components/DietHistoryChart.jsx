// frontend/src/components/DietHistoryChart.jsx

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ─────────────────────────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────────────────────────

const DIET_COLORS = {
  high_fiber: "#2e7d32",
  low_sugar:  "#1565c0",
  balanced:   "#6a1b9a",
};

const DIET_LABELS = {
  high_fiber: "High Fiber",
  low_sugar:  "Low Sugar",
  balanced:   "Balanced",
};

// ─────────────────────────────────────────────────────────────────
// CUSTOM TOOLTIP
// ─────────────────────────────────────────────────────────────────

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0];
  return (
    <div style={tooltipStyles.box}>
      <p style={{ ...tooltipStyles.label, color: item.payload.color }}>
        {item.name}
      </p>
      <p style={tooltipStyles.value}>
        {item.value} session{item.value !== 1 ? "s" : ""}
      </p>
      <p style={tooltipStyles.pct}>
        {(item.payload.percent * 100).toFixed(0)}% of total
      </p>
    </div>
  );
}

const tooltipStyles = {
  box: {
    background:   "white",
    border:       "1px solid #e0e0e0",
    borderRadius: "8px",
    padding:      "10px 14px",
    boxShadow:    "0 2px 8px rgba(0,0,0,0.1)",
  },
  label: { fontSize: "13px", fontWeight: "700", margin: "0 0 4px" },
  value: { fontSize: "14px", color: "#333",     margin: "0 0 2px", fontWeight: "600" },
  pct:   { fontSize: "12px", color: "#aaa",     margin: 0 },
};

// ─────────────────────────────────────────────────────────────────
// CUSTOM LABEL INSIDE PIE
// ─────────────────────────────────────────────────────────────────

function CustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.08) return null; // skip tiny slices

  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x} y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={13}
      fontWeight={700}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

// ─────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────

function DietHistoryChart({ dietCounts }) {
  // dietCounts comes from memory: { high_fiber: 3, balanced: 2 }
  if (!dietCounts || Object.keys(dietCounts).length === 0) return null;

  const total = Object.values(dietCounts).reduce((a, b) => a + b, 0);

  // Build pie data
  const data = Object.entries(dietCounts).map(([diet, count]) => ({
    name:    DIET_LABELS[diet] || diet,
    value:   count,
    color:   DIET_COLORS[diet] || "#999",
    percent: count / total,
  }));

  return (
    <div style={styles.card}>

      {/* Header */}
      <h3 style={styles.title}>🥧 Your Diet History</h3>
      <p style={styles.subtitle}>
        Distribution of recommendations across {total} sessions
      </p>

      {/* Pie Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={3}
            dataKey="value"
            labelLine={false}
            label={<CustomLabel />}
          >
            {data.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.color}
                stroke="white"
                strokeWidth={2}
              />
            ))}
          </Pie>

          <Tooltip content={<CustomTooltip />} />

          <Legend
            formatter={(value) => (
              <span style={{ fontSize: "12px", color: "#555", fontWeight: "600" }}>
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center total label — positioned absolutely */}
      <div style={styles.centerLabel}>
        <span style={styles.centerNum}>{total}</span>
        <span style={styles.centerText}>sessions</span>
      </div>

    </div>
  );
}

const styles = {
  card: {
    background:   "white",
    borderRadius: "16px",
    padding:      "24px",
    boxShadow:    "0 4px 20px rgba(0,0,0,0.08)",
    position:     "relative",
  },
  title: {
    fontSize:   "17px",
    fontWeight: "700",
    color:      "#1b5e20",
    margin:     "0 0 4px",
  },
  subtitle: {
    fontSize:     "12px",
    color:        "#888",
    margin:       "0 0 8px",
  },
  centerLabel: {
    position:       "absolute",
    top:            "50%",
    left:           "50%",
    transform:      "translate(-50%, 10px)",
    textAlign:      "center",
    pointerEvents:  "none",
  },
  centerNum: {
    display:    "block",
    fontSize:   "22px",
    fontWeight: "800",
    color:      "#1b5e20",
  },
  centerText: {
    display:  "block",
    fontSize: "11px",
    color:    "#aaa",
  },
};

export default DietHistoryChart;