// frontend/src/App.jsx

import { useState, useEffect } from "react";
import OnboardingForm    from "./components/OnboardingForm";
import ChatInput         from "./components/ChatInput";
import DietCard          from "./components/DietCard";
import FoodList          from "./components/FoodList";
import ExplanationBox    from "./components/ExplanationBox";
import BackendStatus     from "./components/BackendStatus";
import HistoryPanel      from "./components/HistoryPanel";
import MicrobiomeChart   from "./components/MicrobiomeChart";    // ← NEW
import ConfidenceChart   from "./components/ConfidenceChart";    // ← NEW
import DietHistoryChart  from "./components/DietHistoryChart";   // ← NEW
import { getRecommendation, getUserMemory } from "./services/api";

function App() {
  const [user,           setUser]           = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [isLoading,      setIsLoading]      = useState(false);
  const [error,          setError]          = useState(null);
  const [requestCount,   setRequestCount]   = useState(0);
  const [lastPayload,    setLastPayload]     = useState(null);  // ← NEW
  const [userMemory,     setUserMemory]      = useState(null);  // ← NEW

  // Restore user from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("nutritionUser");
    if (saved) {
      try { setUser(JSON.parse(saved)); }
      catch { localStorage.removeItem("nutritionUser"); }
    }
  }, []);

  // Fetch memory when user changes or after each request
  useEffect(() => {
    if (!user) return;
    const fetchMemory = async () => {
      try {
        const data = await getUserMemory(user.userId);
        setUserMemory(data);
      } catch { /* silent */ }
    };
    fetchMemory();
  }, [user, requestCount]);

  const handleOnboardingComplete = (userData) => setUser(userData);

  const handleGetRecommendation = async (payload) => {
    setIsLoading(true);
    setError(null);
    setLastPayload(payload);   // ← save for chart use

    try {
      const data = await getRecommendation(payload);
      setRecommendation(data);
      setRequestCount((c) => c + 1);
    } catch (err) {
      setError(
        err.friendlyMessage ||
        "Could not connect to backend. Is it running on port 8000?"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    localStorage.removeItem("nutritionUser");
    setUser(null);
    setRecommendation(null);
    setError(null);
    setRequestCount(0);
    setLastPayload(null);
    setUserMemory(null);
  };

  // ── Onboarding ────────────────────────────────────────────────
  if (!user) return <OnboardingForm onComplete={handleOnboardingComplete} />;

  // ── Main App ──────────────────────────────────────────────────
  return (
    <div style={styles.page}>

      {/* Nav */}
      <nav style={styles.nav}>
        <div style={styles.navBrand}>
          <span style={styles.navLogo}>🌿</span>
          <span style={styles.navTitle}>NutriAI</span>
        </div>
        <div style={styles.navCenter}>
          <BackendStatus />
        </div>
        <div style={styles.navRight}>
          <span style={styles.navUser}>👤 {user.userId}</span>
          <button onClick={handleReset} style={styles.resetBtn}>Sign Out</button>
        </div>
      </nav>

      <main style={styles.main}>

        {/* Header */}
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>Your Daily Nutrition Plan</h1>
          <p style={styles.pageSubtitle}>
            Gut microbiome analysis · LightGBM prediction · Llama 3.1 explanation
          </p>
        </div>

        {/* ── MAIN LAYOUT ── */}
        <div style={styles.layout}>

          {/* LEFT — Input + Charts */}
          <div style={styles.leftCol}>

            {/* Input */}
            <ChatInput
              user={user}
              onSubmit={handleGetRecommendation}
              isLoading={isLoading}
            />

            {/* Microbiome Radar — shows after first submit */}
            {lastPayload && (
              <div style={{ marginTop: "20px" }}>
                <MicrobiomeChart
                  bifidobacteria={lastPayload.bifidobacteria}
                  firmicutes={lastPayload.firmicutes}
                  activityLevel={lastPayload.activity_level}
                  sugarIntake={lastPayload.sugar_intake}
                />
              </div>
            )}

            {/* Feature Importance Bar chart */}
            <div style={{ marginTop: "20px" }}>
              <ConfidenceChart />
            </div>

            {/* History timeline */}
            <div style={{ marginTop: "20px" }}>
              <HistoryPanel
                userId={user.userId}
                key={requestCount}
              />
            </div>

          </div>

          {/* RIGHT — Results */}
          <div style={styles.rightCol}>

            {/* Error */}
            {error && (
              <div style={styles.errorBox}>
                <span>⚠️</span>
                <div>
                  <div style={styles.errorTitle}>Connection Error</div>
                  <div style={styles.errorMsg}>{error}</div>
                </div>
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div style={styles.loadingBox}>
                <div style={styles.loadingAnim}>🔄</div>
                <p style={styles.loadingTitle}>Analyzing your microbiome...</p>
                <div style={styles.loadingSteps}>
                  <div style={styles.loadingStep}>✅ Input preprocessed</div>
                  <div style={styles.loadingStep}>🤖 LightGBM predicting...</div>
                  <div style={styles.loadingStep}>🧠 Llama 3.1 explaining...</div>
                </div>
              </div>
            )}

            {/* Results */}
            {recommendation && !isLoading && (
              <div style={styles.results}>

                <DietCard recommendation={recommendation} />

                <div style={{ marginTop: "20px" }}>
                  <ExplanationBox
                    explanation={recommendation.explanation}
                    source={recommendation.explanation_source}
                  />
                </div>

                {/* Diet History Pie chart — only for returning users */}
                {userMemory?.diet_counts && (
                  <div style={{ marginTop: "20px" }}>
                    <DietHistoryChart
                      dietCounts={userMemory.diet_counts}
                    />
                  </div>
                )}

                <div style={{ marginTop: "20px" }}>
                  <FoodList foods={recommendation.foods} />
                </div>

                <div style={styles.askAgainRow}>
                  <button
                    onClick={() => setRecommendation(null)}
                    style={styles.askAgainBtn}
                  >
                    🔄 Update My Data
                  </button>
                </div>

              </div>
            )}

            {/* Empty State */}
            {!recommendation && !isLoading && !error && (
              <div style={styles.emptyState}>
                <span style={styles.emptyIcon}>🧬</span>
                <p style={styles.emptyTitle}>Ready to analyze</p>
                <p style={styles.emptyText}>
                  Adjust the microbiome sliders and click
                  <br />
                  <strong>"Get My Recommendation"</strong>
                </p>
                <div style={styles.emptyPipeline}>
                  <span style={styles.pipelineStep}>📊 Your data</span>
                  <span style={styles.pipelineArrow}>→</span>
                  <span style={styles.pipelineStep}>🤖 LightGBM</span>
                  <span style={styles.pipelineArrow}>→</span>
                  <span style={styles.pipelineStep}>🧠 Llama 3.1</span>
                  <span style={styles.pipelineArrow}>→</span>
                  <span style={styles.pipelineStep}>🥗 Your plan</span>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight:  "100vh",
    background: "#f5f7f0",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  nav: {
    background:     "white",
    padding:        "14px 32px",
    display:        "flex",
    justifyContent: "space-between",
    alignItems:     "center",
    boxShadow:      "0 2px 10px rgba(0,0,0,0.06)",
    position:       "sticky",
    top:            0,
    zIndex:         100,
  },
  navBrand:  { display: "flex", alignItems: "center", gap: "8px" },
  navLogo:   { fontSize: "24px" },
  navTitle:  { fontWeight: "800", fontSize: "20px", color: "#1b5e20" },
  navCenter: { position: "absolute", left: "50%", transform: "translateX(-50%)" },
  navRight:  { display: "flex", alignItems: "center", gap: "16px" },
  navUser:   { fontSize: "13px", color: "#555", fontWeight: "600" },
  resetBtn: {
    background: "none", border: "1px solid #ddd",
    padding: "6px 14px", borderRadius: "8px",
    cursor: "pointer", fontSize: "13px", color: "#666",
  },
  main: { maxWidth: "1200px", margin: "0 auto", padding: "32px 20px" },
  pageHeader: { textAlign: "center", marginBottom: "32px" },
  pageTitle: {
    fontSize: "32px", fontWeight: "800",
    color: "#1b5e20", margin: "0 0 8px",
  },
  pageSubtitle: { color: "#888", fontSize: "14px", margin: 0 },
  layout: {
    display:             "grid",
    gridTemplateColumns: "400px 1fr",
    gap:                 "24px",
    alignItems:          "start",
  },
  leftCol:  { display: "flex", flexDirection: "column" },
  rightCol: { display: "flex", flexDirection: "column" },
  errorBox: {
    background: "#ffebee", border: "1px solid #ffcdd2",
    borderRadius: "12px", padding: "16px 20px",
    display: "flex", gap: "12px", marginBottom: "20px",
  },
  errorTitle: { fontWeight: "700", color: "#c62828", marginBottom: "4px" },
  errorMsg:   { color: "#c62828", fontSize: "13px" },
  loadingBox: {
    background: "white", borderRadius: "16px",
    padding: "48px 28px", textAlign: "center",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  loadingAnim:  { fontSize: "48px", display: "block" },
  loadingTitle: {
    fontSize: "18px", fontWeight: "600",
    color: "#2e7d32", margin: "16px 0 20px",
  },
  loadingSteps: {
    display: "flex", flexDirection: "column",
    gap: "10px", alignItems: "center",
  },
  loadingStep: {
    background: "#f1f8e9", padding: "8px 20px",
    borderRadius: "20px", fontSize: "13px",
    color: "#2e7d32", fontWeight: "600",
  },
  results:     { display: "flex", flexDirection: "column" },
  askAgainRow: { textAlign: "center", marginTop: "20px" },
  askAgainBtn: {
    background: "white", border: "2px solid #2e7d32",
    color: "#2e7d32", padding: "10px 28px",
    borderRadius: "12px", fontSize: "14px",
    fontWeight: "700", cursor: "pointer",
  },
  emptyState: {
    background: "white", borderRadius: "16px",
    padding: "60px 28px", textAlign: "center",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  emptyIcon:  { fontSize: "64px", display: "block", marginBottom: "16px" },
  emptyTitle: { fontSize: "20px", fontWeight: "700", color: "#333", margin: "0 0 8px" },
  emptyText:  { fontSize: "14px", color: "#888", lineHeight: "1.6", margin: "0 0 28px" },
  emptyPipeline: {
    display: "flex", justifyContent: "center",
    alignItems: "center", gap: "8px", flexWrap: "wrap",
  },
  pipelineStep: {
    background: "#f1f8e9", color: "#2e7d32",
    padding: "6px 14px", borderRadius: "20px",
    fontSize: "13px", fontWeight: "600",
  },
  pipelineArrow: { color: "#aaa", fontWeight: "700" },
};

export default App;