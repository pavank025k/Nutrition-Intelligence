// frontend/src/services/api.js

import axios from "axios";

// ─────────────────────────────────────────────────────────────────
// BASE CONFIG
// ─────────────────────────────────────────────────────────────────

const BASE_URL = "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
});

// ─────────────────────────────────────────────────────────────────
// INTERCEPTORS — global error handling
// ─────────────────────────────────────────────────────────────────

// Request interceptor — runs before every request
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here later
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — runs after every response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Build a clean error message for the UI
    if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
      error.friendlyMessage =
        "Cannot connect to backend. Make sure FastAPI is running on port 8000.";
    } else if (error.code === "ECONNABORTED") {
      error.friendlyMessage =
        "Request timed out. The AI is taking too long — try again.";
    } else if (error.response?.status === 422) {
      error.friendlyMessage =
        "Invalid input data. Please check your values and try again.";
    } else if (error.response?.status === 503) {
      error.friendlyMessage =
        "AI model not ready. Make sure model.pkl exists (run train.py).";
    } else {
      error.friendlyMessage =
        error.response?.data?.detail || "Something went wrong. Please try again.";
    }
    return Promise.reject(error);
  }
);

// ─────────────────────────────────────────────────────────────────
// API FUNCTIONS
// ─────────────────────────────────────────────────────────────────

/**
 * Get personalized diet recommendation
 */
export const getRecommendation = async (userData) => {
  const response = await api.post("/recommend", userData);
  return response.data;
};

/**
 * Get feature importance from ML model
 */
export const getFeatureImportance = async () => {
  const response = await api.get("/feature-importance");
  return response.data;
};

/**
 * Get user memory/history
 */
export const getUserMemory = async (userId) => {
  const response = await api.get(`/memory/${userId}`);
  return response.data;
};

/**
 * Check if backend is reachable
 */
export const checkHealth = async () => {
  const response = await axios.get(
    "http://localhost:8000/health",
    { timeout: 3000 }
  );
  return response.data;
};