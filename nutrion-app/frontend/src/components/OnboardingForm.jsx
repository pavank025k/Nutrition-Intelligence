// frontend/src/components/OnboardingForm.jsx

function OnboardingForm({ onComplete }) {
  // Local form state
  const handleSubmit = (e) => {
    e.preventDefault();

    // Read values from the form
    const formData = {
      userId:        e.target.userId.value.trim() || "user_001",
      activityLevel: e.target.activityLevel.value,
      sugarIntake:   e.target.sugarIntake.value,
    };

    // Save to localStorage so we remember on refresh
    localStorage.setItem("nutritionUser", JSON.stringify(formData));

    // Tell App.jsx onboarding is done
    onComplete(formData);
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>

        {/* Header */}
        <div style={styles.header}>
          <span style={styles.icon}>🌿</span>
          <h2 style={styles.title}>Welcome to NutriAI</h2>
          <p style={styles.subtitle}>
            Personalized nutrition powered by your gut microbiome
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>

          {/* User ID */}
          <div style={styles.field}>
            <label style={styles.label}>Your Name / ID</label>
            <input
              name="userId"
              type="text"
              placeholder="e.g. pavan_001"
              style={styles.input}
              required
            />
          </div>

          {/* Activity Level */}
          <div style={styles.field}>
            <label style={styles.label}>Activity Level</label>
            <select name="activityLevel" style={styles.select} required>
              <option value="">Select...</option>
              <option value="low">🛋️ Low — mostly sedentary</option>
              <option value="medium">🚶 Medium — light exercise</option>
              <option value="high">🏃 High — regular intense exercise</option>
            </select>
          </div>

          {/* Sugar Intake */}
          <div style={styles.field}>
            <label style={styles.label}>Daily Sugar Intake</label>
            <select name="sugarIntake" style={styles.select} required>
              <option value="">Select...</option>
              <option value="low">🥦 Low — rarely eat sweets</option>
              <option value="medium">🍎 Medium — occasional sweets</option>
              <option value="high">🍰 High — frequent sweets/sodas</option>
            </select>
          </div>

          <button type="submit" style={styles.button}>
            Get My Personalized Plan →
          </button>

        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────

const styles = {
  overlay: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #e8f5e9 0%, #f3e5f5 100%)",
    padding: "20px",
  },
  card: {
    background: "white",
    borderRadius: "20px",
    padding: "40px",
    width: "100%",
    maxWidth: "440px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
  },
  header: {
    textAlign: "center",
    marginBottom: "30px",
  },
  icon: {
    fontSize: "48px",
  },
  title: {
    fontSize: "26px",
    fontWeight: "700",
    color: "#1b5e20",
    margin: "10px 0 6px",
  },
  subtitle: {
    color: "#666",
    fontSize: "14px",
    margin: 0,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontWeight: "600",
    fontSize: "14px",
    color: "#333",
  },
  input: {
    padding: "12px 14px",
    borderRadius: "10px",
    border: "2px solid #e0e0e0",
    fontSize: "15px",
    outline: "none",
    transition: "border-color 0.2s",
  },
  select: {
    padding: "12px 14px",
    borderRadius: "10px",
    border: "2px solid #e0e0e0",
    fontSize: "15px",
    outline: "none",
    background: "white",
    cursor: "pointer",
  },
  button: {
    padding: "14px",
    background: "linear-gradient(135deg, #2e7d32, #66bb6a)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    marginTop: "10px",
    letterSpacing: "0.5px",
  },
};

export default OnboardingForm;