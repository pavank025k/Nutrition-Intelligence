// frontend/src/components/ConfidenceChart.jsx

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getFeatureImportance } from "../services/api";

// ─────────────────────────────────────────────────────────────────
// CUSTOM TOOLTIP
// ─────────────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div style={tooltipStyles.box}>
      <p style={tooltipStyles.label}>{label}</p>
      <p style={tooltipStyles.value}>
        Importance: <strong>{payload[0]?.value}</strong>
      </p>
      <p style={tooltipStyles.hint}>
        Higher = more influential in prediction
      </p>
    </div>
  );
}

const tooltipStyles = {
  box: {
    background:   "white",
    border:       "1px solid #dcedc8",
    borderRadius: "8px",
    padding:      "10px 14px",
    boxShadow:    "0 2px 8px rgba(0,0,0,0.1)",
  },
  label: { fontSize: "13px", fontWeight: "700", color: "#333",    margin: "0 0 4px" },
  value: { fontSize: "13px",                    color: "#2e7d32", margin: "0 0 2px" },
  hint:  { fontSize: "11px",                    color: "#aaa",    margin: 0 },
};

// ─────────────────────────────────────────────────────────────────
// BAR COLORS — highlight the most important feature
// ─────────────────────────────────────────────────────────────────

const BAR_COLORS = ["#1b5e20", "#2e7d32", "#43a047", "#66bb6a"];

// ─────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────

function ConfidenceChart() {
  const [data,      setData]      = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchImportance = async () => {
      try {
        const result = await getFeatureImportance();
        const importance = result.feature_importance;

        // Convert to array + sort descending by importance
        const chartData = Object.entries(importance)
          .map(([feature, value]) => ({
            feature: feature
              .replace("_", " ")
              .replace(/\b\w/g, (c) => c.toUpperCase()),  // Title Case
            value,
            rawFeature: feature,
          }))
          .sort((a, b) => b.value - a.value);

        setData(chartData);
      } catch {
        // Silently fail — chart is optional
      } finally {
        setIsLoading(false);
      }
    };

    fetchImportance();
  }, []);

  if (isLoading) {
    return (
      <div style={{ ...styles.card, textAlign: "center", padding: "40px" }}>
        <p style={{ color: "#aaa" }}>Loading model insights...</p>
      </div>
    );
  }

  if (!data.length) return null;

  return (
    <div style={styles.card}>

      {/* Header */}
      <h3 style={styles.title}>🤖 What Drives Your Recommendation</h3>
      <p style={styles.subtitle}>
        LightGBM feature importance — what the AI weighs most
      </p>

      {/* Bar Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 20, bottom: 0, left: 20 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#f0f0f0"
          />

          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: "#aaa" }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            type="category"
            dataKey="feature"
            tick={{ fontSize: 12, fontWeight: 600, fill: "#555" }}
            axisLine={false}
            tickLine={false}
            width={110}
          />

          <Tooltip content={<CustomTooltip />} />

          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22}>
            {data.map((_, index) => (
              <Cell
                key={index}
                fill={BAR_COLORS[index] || BAR_COLORS[BAR_COLORS.length - 1]}
              />
            ))}
          </Bar>

        </BarChart>
      </ResponsiveContainer>

      {/* Insight note */}
      <div style={styles.insight}>
        💡 <strong>{data[0]?.feature}</strong> has the highest influence
        on your diet prediction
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
    margin:       "0 0 16px",
  },
  insight: {
    background:   "#f1f8e9",
    borderRadius: "8px",
    padding:      "10px 14px",
    fontSize:     "12px",
    color:        "#555",
    marginTop:    "14px",
  },
};

export default ConfidenceChart;