// frontend/src/components/ChatInput.jsx

import { useState } from "react";

function ChatInput({ user, onSubmit, isLoading }) {
  // Microbiome sliders state
  const [bifidobacteria, setBifidobacteria] = useState(0.5);
  const [firmicutes,     setFirmicutes]     = useState(0.5);

  const handleSubmit = () => {
    // Build the complete request payload
    const payload = {
      bifidobacteria: parseFloat(bifidobacteria),
      firmicutes:     parseFloat(firmicutes),
      activity_level: user.activityLevel,
      sugar_intake:   user.sugarIntake,
      user_id:        user.userId,
    };
    onSubmit(payload);
  };

  return (
    <div style={styles.card}>

      {/* Title */}
      <h3 style={styles.title}>📊 Your Microbiome Data</h3>
      <p style={styles.subtitle}>
        Adjust your current gut bacteria levels
      </p>

      {/* Bifidobacteria Slider */}
      <div style={styles.sliderGroup}>
        <div style={styles.sliderHeader}>
          <span style={styles.sliderLabel}>
            🦠 Bifidobacteria
          </span>
          <span style={styles.sliderValue}>
            {(bifidobacteria * 100).toFixed(0)}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={bifidobacteria}
          onChange={(e) => setBifidobacteria(e.target.value)}
          style={styles.slider}
        />
        <div style={styles.sliderHints}>
          <span>Low (0%)</span>
          <span style={styles.healthyRange}>Healthy: 50–80%</span>
          <span>High (100%)</span>
        </div>
      </div>

      {/* Firmicutes Slider */}
      <div style={styles.sliderGroup}>
        <div style={styles.sliderHeader}>
          <span style={styles.sliderLabel}>
            🔬 Firmicutes
          </span>
          <span style={styles.sliderValue}>
            {(firmicutes * 100).toFixed(0)}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={firmicutes}
          onChange={(e) => setFirmicutes(e.target.value)}
          style={styles.slider}
        />
        <div style={styles.sliderHints}>
          <span>Low (0%)</span>
          <span style={styles.healthyRange}>Healthy: 30–60%</span>
          <span>High (100%)</span>
        </div>
      </div>

      {/* Profile Summary */}
      <div style={styles.profileRow}>
        <span style={styles.profileTag}>
          🏃 {user.activityLevel} activity
        </span>
        <span style={styles.profileTag}>
          🍬 {user.sugarIntake} sugar
        </span>
        <span style={styles.profileTag}>
          👤 {user.userId}
        </span>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={isLoading}
        style={{
          ...styles.button,
          opacity: isLoading ? 0.7 : 1,
          cursor:  isLoading ? "not-allowed" : "pointer",
        }}
      >
        {isLoading
          ? "🔄 Analyzing your microbiome..."
          : "🌿 Get My Recommendation"}
      </button>

    </div>
  );
}

const styles = {
  card: {
    background: "white",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  title: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1b5e20",
    margin: "0 0 4px",
  },
  subtitle: {
    fontSize: "13px",
    color: "#888",
    margin: "0 0 24px",
  },
  sliderGroup: {
    marginBottom: "24px",
  },
  sliderHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
  },
  sliderLabel: {
    fontWeight: "600",
    fontSize: "14px",
    color: "#333",
  },
  sliderValue: {
    fontWeight: "700",
    fontSize: "16px",
    color: "#2e7d32",
  },
  slider: {
    width: "100%",
    accentColor: "#2e7d32",
    height: "6px",
    cursor: "pointer",
  },
  sliderHints: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
    color: "#aaa",
    marginTop: "4px",
  },
  healthyRange: {
    color: "#2e7d32",
    fontWeight: "600",
  },
  profileRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },
  profileTag: {
    background: "#f1f8e9",
    color: "#2e7d32",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg, #2e7d32, #66bb6a)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "700",
    letterSpacing: "0.3px",
  },
};

export default ChatInput;