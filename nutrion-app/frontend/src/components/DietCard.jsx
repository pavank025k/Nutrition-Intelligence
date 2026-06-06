// frontend/src/components/DietCard.jsx

// Config for each diet type
const DIET_CONFIG = {
  high_fiber: {
    emoji: "🌾",
    label: "High Fiber Diet",
    color: "#2e7d32",
    bg:    "#e8f5e9",
    description: "Focuses on fiber-rich foods that feed beneficial gut bacteria",
  },
  low_sugar: {
    emoji: "🥗",
    label: "Low Sugar Diet",
    color: "#1565c0",
    bg:    "#e3f2fd",
    description: "Reduces sugar to restore gut microbiome balance",
  },
  balanced: {
    emoji: "⚖️",
    label: "Balanced Diet",
    color: "#6a1b9a",
    bg:    "#f3e5f5",
    description: "Diverse nutrients to support overall gut health",
  },
};

function DietCard({ recommendation }) {
  const config = DIET_CONFIG[recommendation.diet_type] || DIET_CONFIG.balanced;
  const confidencePct = Math.round(recommendation.confidence * 100);

  return (
    <div style={{ ...styles.card, background: config.bg }}>

      {/* Diet Type Badge */}
      <div style={styles.topRow}>
        <span style={styles.emoji}>{config.emoji}</span>
        <div style={styles.badges}>
          {recommendation.is_returning_user && (
            <span style={styles.returningBadge}>
              👋 Welcome back! Session #{recommendation.total_sessions}
            </span>
          )}
          <span style={styles.sourceBadge}>
            {recommendation.explanation_source === "groq" ? "🤖 AI" : "📋 Static"}
          </span>
        </div>
      </div>

      {/* Diet Label */}
      <h2 style={{ ...styles.dietLabel, color: config.color }}>
        {config.label}
      </h2>
      <p style={styles.description}>{config.description}</p>

      {/* Confidence Bar */}
      <div style={styles.confidenceSection}>
        <div style={styles.confidenceHeader}>
          <span style={styles.confidenceLabel}>Model Confidence</span>
          <span style={{ ...styles.confidencePct, color: config.color }}>
            {confidencePct}%
          </span>
        </div>
        <div style={styles.barBg}>
          <div
            style={{
              ...styles.barFill,
              width: `${confidencePct}%`,
              background: config.color,
            }}
          />
        </div>
      </div>

      {/* User Profile Pills */}
      <div style={styles.pillRow}>
        <span style={styles.pill}>👤 {recommendation.user_id}</span>
        <span style={styles.pill}>🤖 LightGBM</span>
        <span style={styles.pill}>🧠 Llama 3.1</span>
      </div>

    </div>
  );
}

const styles = {
  card: {
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  emoji: {
    fontSize: "48px",
    lineHeight: 1,
  },
  badges: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "6px",
  },
  returningBadge: {
    background: "#fff3e0",
    color: "#e65100",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },
  sourceBadge: {
    background: "rgba(255,255,255,0.8)",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#555",
  },
  dietLabel: {
    fontSize: "24px",
    fontWeight: "800",
    margin: "0 0 6px",
  },
  description: {
    fontSize: "14px",
    color: "#555",
    margin: "0 0 20px",
  },
  confidenceSection: {
    marginBottom: "16px",
  },
  confidenceHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "6px",
  },
  confidenceLabel: {
    fontSize: "13px",
    color: "#666",
    fontWeight: "600",
  },
  confidencePct: {
    fontSize: "15px",
    fontWeight: "800",
  },
  barBg: {
    background: "rgba(255,255,255,0.6)",
    borderRadius: "10px",
    height: "10px",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: "10px",
    transition: "width 0.8s ease",
  },
  pillRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  pill: {
    background: "rgba(255,255,255,0.7)",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#444",
  },
};

export default DietCard;