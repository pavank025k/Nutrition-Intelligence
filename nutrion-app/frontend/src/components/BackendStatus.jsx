// frontend/src/components/BackendStatus.jsx

import { useState, useEffect } from "react";
import { checkHealth } from "../services/api";

function BackendStatus() {
  const [status, setStatus] = useState("checking"); // checking | online | offline

  useEffect(() => {
    const check = async () => {
      try {
        await checkHealth();
        setStatus("online");
      } catch {
        setStatus("offline");
      }
    };

    // Check immediately on mount
    check();

    // Re-check every 30 seconds
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  const config = {
    checking: { dot: "#ffa726", text: "Connecting...",   bg: "#fff3e0" },
    online:   { dot: "#66bb6a", text: "Backend Online",  bg: "#e8f5e9" },
    offline:  { dot: "#ef5350", text: "Backend Offline", bg: "#ffebee" },
  }[status];

  return (
    <div style={{ ...styles.badge, background: config.bg }}>
      <span style={{ ...styles.dot, background: config.dot }} />
      <span style={styles.text}>{config.text}</span>
    </div>
  );
}

const styles = {
  badge: {
    display:      "inline-flex",
    alignItems:   "center",
    gap:          "6px",
    padding:      "5px 12px",
    borderRadius: "20px",
    fontSize:     "12px",
    fontWeight:   "600",
  },
  dot: {
    width:        "8px",
    height:       "8px",
    borderRadius: "50%",
    display:      "inline-block",
  },
  text: {
    color: "#444",
  },
};

export default BackendStatus;