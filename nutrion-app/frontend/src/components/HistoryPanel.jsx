// frontend/src/components/HistoryPanel.jsx

import { useState, useEffect } from "react";
import { getUserMemory } from "../services/api";

const DIET_COLORS = {
  high_fiber: "#2e7d32",
  low_sugar:  "#1565c0",
  balanced:   "#6a1b9a",
};

const DIET_EMOJIS = {
  high_fiber: "🌾",
  low_sugar:  "🥗",
  balanced:   "⚖️",
};

function HistoryPanel({ userId }) {
  const [memory,    setMemory]    = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMemory = async () => {
      try {
        const data = await getUserMemory(userId);
        setMemory(data);
      } catch {
        // Silently fail — history is optional
        setMemory(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMemory();
  }, [userId]);

  // Don't render if no history or still loading
  if (isLoading || !memory || !memory.history?.length) {
    return null;
  }

  const history    = memory.history.slice().reverse(); // newest first
  const dietCounts = memory.diet_counts || {};

  return (
    <div style={styles.card}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>📈 Your History</h3>
          <p style={styles.subtitle}>
            {memory.total_requests} sessions since{" "}
            {memory.first_seen?.slice(0, 10)}
          </p>
        </div>
      </div>

      {/* Diet Counts Summary */}
      <div style={styles.countsRow}>
        {Object.entries(dietCounts).map(([diet, count]) => (
          <div
            key={diet}
            style={{
              ...styles.countBadge,
              background: DIET_COLORS[diet] + "15",
              borderColor: DIET_COLORS[diet] + "40",
            }}
          >
            <span>{DIET_EMOJIS[diet] || "🥗"}</span>
            <span style={{ color: DIET_COLORS[diet], fontWeight: "700" }}>
              {diet.replace("_", " ")}
            </span>
            <span style={styles.countNum}>{count}x</span>
          </div>
        ))}
      </div>

      {/* Recent Sessions */}
      <div style={styles.timeline}>
        {history.slice(0, 5).map((item, index) => (
          <div key={index} style={styles.timelineItem}>

            {/* Dot */}
            <div
              style={{
                ...styles.timelineDot,
                background: DIET_COLORS[item.diet_type] || "#999",
              }}
            />

            {/* Content */}
            <div style={styles.timelineContent}>
              <div style={styles.timelineHeader}>
                <span style={styles.timelineDiet}>
                  {DIET_EMOJIS[item.diet_type]}{" "}
                  {item.diet_type.replace("_", " ")}
                </span>
                <span style={styles.timelineDate}>
                  {item.timestamp?.slice(0, 10)}
                </span>
              </div>
              <div style={styles.timelineStats}>
                <span>
                  🦠 Bifido: {(item.bifidobacteria * 100).toFixed(0)}%
                </span>
                <span>
                  🔬 Firmi: {(item.firmicutes * 100).toFixed(0)}%
                </span>
                <span>
                  🎯 {(item.confidence * 100).toFixed(0)}% confidence
                </span>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

const styles = {
  card: {
    background:   "white",
    borderRadius: "16px",
    padding:      "28px",
    boxShadow:    "0 4px 20px rgba(0,0,0,0.08)",
  },
  header: {
    display:       "flex",
    justifyContent:"space-between",
    alignItems:    "flex-start",
    marginBottom:  "20px",
  },
  title: {
    fontSize:   "18px",
    fontWeight: "700",
    color:      "#1b5e20",
    margin:     "0 0 4px",
  },
  subtitle: {
    fontSize: "13px",
    color:    "#888",
    margin:   0,
  },
  countsRow: {
    display:       "flex",
    gap:           "10px",
    flexWrap:      "wrap",
    marginBottom:  "20px",
  },
  countBadge: {
    display:      "flex",
    alignItems:   "center",
    gap:          "6px",
    padding:      "6px 14px",
    borderRadius: "20px",
    border:       "1px solid",
    fontSize:     "13px",
  },
  countNum: {
    color:      "#666",
    fontWeight: "600",
  },
  timeline: {
    display:       "flex",
    flexDirection: "column",
    gap:           "12px",
  },
  timelineItem: {
    display: "flex",
    gap:     "14px",
  },
  timelineDot: {
    width:        "12px",
    height:       "12px",
    borderRadius: "50%",
    marginTop:    "4px",
    flexShrink:   0,
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeader: {
    display:        "flex",
    justifyContent: "space-between",
    marginBottom:   "4px",
  },
  timelineDiet: {
    fontWeight: "700",
    fontSize:   "14px",
    color:      "#333",
    textTransform: "capitalize",
  },
  timelineDate: {
    fontSize: "12px",
    color:    "#aaa",
  },
  timelineStats: {
    display:  "flex",
    gap:      "12px",
    flexWrap: "wrap",
    fontSize: "12px",
    color:    "#666",
  },
};

export default HistoryPanel;