// frontend/src/components/MicrobiomeChart.jsx

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

// ─────────────────────────────────────────────────────────────────
// CUSTOM TOOLTIP
// ─────────────────────────────────────────────────────────────────

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  return (
    <div style={tooltipStyles.box}>
      <p style={tooltipStyles.label}>{payload[0]?.payload?.metric}</p>
      <p style={tooltipStyles.value}>
        {payload[0]?.value?.toFixed(0)}%
      </p>
    </div>
  );
}

const tooltipStyles = {
  box: {
    background:   "white",
    border:       "1px solid #dcedc8",
    borderRadius: "8px",
    padding:      "8px 14px",
    boxShadow:    "0 2px 8px rgba(0,0,0,0.1)",
  },
  label: { fontSize: "12px", color: "#888",    margin: "0 0 2px" },
  value: { fontSize: "16px", color: "#2e7d32", fontWeight: "700", margin: 0 },
};


// ─────────────────────────────────────────────────────────────────
// ENCODING MAPS — convert numeric back to 0-100 scale
// ─────────────────────────────────────────────────────────────────

const ACTIVITY_LABELS = { low: 33, medium: 66, high: 100 };
const SUGAR_LABELS    = { low: 33, medium: 66, high: 100 };


// ─────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────

function MicrobiomeChart({ bifidobacteria, firmicutes, activityLevel, sugarIntake }) {

  // Build chart data — all values normalized to 0-100
  const data = [
    {
      metric:   "Bifidobacteria",
      value:    parseFloat((bifidobacteria * 100).toFixed(1)),
      fullMark: 100,
    },
    {
      metric:   "Firmicutes",
      value:    parseFloat((firmicutes * 100).toFixed(1)),
      fullMark: 100,
    },
    {
      metric:   "Activity",
      value:    ACTIVITY_LABELS[activityLevel] || 50,
      fullMark: 100,
    },
    {
      metric:   "Low Sugar",
      // Invert sugar: low sugar = high score (good)
      value:    100 - (SUGAR_LABELS[sugarIntake] || 50),
      fullMark: 100,
    },
  ];

  return (
    <div style={styles.card}>

      {/* Header */}
      <h3 style={styles.title}>🕸️ Microbiome Profile</h3>
      <p style={styles.subtitle}>
        Your gut health radar — higher is generally better
      </p>

      {/* Radar Chart */}
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>

          <PolarGrid
            stroke="#e8f5e9"
            strokeWidth={1}
          />

          <PolarAngleAxis
            dataKey="metric"
            tick={{ fontSize: 12, fontWeight: 600, fill: "#555" }}
          />

          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: "#aaa" }}
            tickCount={4}
          />

          <Radar
            name="Your Profile"
            dataKey="value"
            stroke="#2e7d32"
            fill="#2e7d32"
            fillOpacity={0.25}
            strokeWidth={2}
            dot={{ fill: "#2e7d32", strokeWidth: 2, r: 4 }}
          />

          <Tooltip content={<CustomTooltip />} />

        </RadarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div style={styles.legend}>
        <div style={styles.legendItem}>
          <span style={{ ...styles.legendDot, background: "#2e7d32" }} />
          <span>Your current profile</span>
        </div>
        <div style={styles.legendItem}>
          <span style={{ ...styles.legendDot, background: "#e0e0e0" }} />
          <span>Maximum range</span>
        </div>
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
    margin:       "0 0 8px",
  },
  legend: {
    display:        "flex",
    justifyContent: "center",
    gap:            "20px",
    marginTop:      "8px",
  },
  legendItem: {
    display:    "flex",
    alignItems: "center",
    gap:        "6px",
    fontSize:   "12px",
    color:      "#666",
  },
  legendDot: {
    width:        "10px",
    height:       "10px",
    borderRadius: "50%",
    display:      "inline-block",
  },
};

export default MicrobiomeChart;