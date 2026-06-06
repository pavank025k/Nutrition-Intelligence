// frontend/src/components/ExplanationBox.jsx

function ExplanationBox({ explanation, source }) {
  const isAI = source === "groq";

  return (
    <div style={styles.card}>

      {/* Header */}
      <div style={styles.header}>
        <span style={styles.avatar}>🌿</span>
        <div>
          <div style={styles.name}>Nora — Your Gut Health Coach</div>
          <div style={styles.powered}>
            {isAI ? "✨ Powered by Llama 3.1 via Groq" : "📋 Standard response"}
          </div>
        </div>
      </div>

      {/* Explanation Text */}
      <div style={styles.bubble}>
        <p style={styles.text}>{explanation}</p>
      </div>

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
  header: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    marginBottom: "16px",
  },
  avatar: {
    fontSize: "40px",
    background: "#e8f5e9",
    padding: "10px",
    borderRadius: "50%",
    lineHeight: 1,
  },
  name: {
    fontWeight: "700",
    fontSize: "16px",
    color: "#1b5e20",
  },
  powered: {
    fontSize: "12px",
    color: "#888",
    marginTop: "2px",
  },
  bubble: {
    background: "#f1f8e9",
    borderRadius: "0 16px 16px 16px",
    padding: "20px",
    borderLeft: "4px solid #66bb6a",
  },
  text: {
    fontSize: "15px",
    color: "#333",
    lineHeight: "1.7",
    margin: 0,
  },
};

export default ExplanationBox;