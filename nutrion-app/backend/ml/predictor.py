# backend/ml/predictor.py

"""
RUNTIME PREDICTOR
=================
This module is imported by FastAPI.
It loads model.pkl ONCE at startup (not per request)
and exposes a predict() function used in the endpoint.
"""

import joblib
import numpy as np
import os
from typing import Tuple

# ─────────────────────────────────────────────────────────────────
# MODEL PATH
# ─────────────────────────────────────────────────────────────────

MODEL_PATH = os.path.normpath(
    os.path.join(os.path.dirname(__file__), "..", "models", "model.pkl")
)

# ─────────────────────────────────────────────────────────────────
# LOAD MODEL AT MODULE IMPORT TIME
# ─────────────────────────────────────────────────────────────────
# This runs ONCE when FastAPI starts — not on every request.
# Loading a model is slow (disk I/O). We cache it in memory
# as a module-level variable so predictions are instant.

_payload       = None
_model         = None
_label_encoder = None
_feature_cols  = None


def _load_model():
    """
    Internal function — loads model.pkl into module-level variables.
    Called automatically on first prediction if not already loaded.
    """
    global _payload, _model, _label_encoder, _feature_cols

    if _model is not None:
        return   # already loaded — skip

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"model.pkl not found at {MODEL_PATH}. "
            f"Run 'python ml/train.py' first."
        )

    _payload        = joblib.load(MODEL_PATH)
    _model          = _payload["model"]
    _label_encoder  = _payload["label_encoder"]
    _feature_cols   = _payload["feature_cols"]

    print(f"✅ Model loaded from {MODEL_PATH} (v{_payload.get('version', 'unknown')})")


# ─────────────────────────────────────────────────────────────────
# PUBLIC API
# ─────────────────────────────────────────────────────────────────

def predict_diet(
    bifidobacteria: float,
    firmicutes:     float,
    activity_level: int,    # already encoded: 0/1/2
    sugar_intake:   int     # already encoded: 0/1/2
) -> Tuple[str, float]:
    """
    Makes a diet type prediction using the trained LightGBM model.

    Parameters (all numeric — encoding done in recommend.py):
      bifidobacteria : float  (0.0 – 1.0)
      firmicutes     : float  (0.0 – 1.0)
      activity_level : int    (0=low, 1=medium, 2=high)
      sugar_intake   : int    (0=low, 1=medium, 2=high)

    Returns:
      (diet_type: str, confidence: float)
      e.g. ("high_fiber", 0.91)
    """
    _load_model()
    
    import pandas as pd

    features = pd.DataFrame([{
    "bifidobacteria": bifidobacteria,
    "firmicutes":     firmicutes,
    "activity_level": activity_level,
    "sugar_intake":   sugar_intake
    }])

    # Get predicted class index (e.g. 1)
    predicted_index = _model.predict(features)[0]

    # Get probability for every class
    # Shape: (1, 3) — one sample, three class probabilities
    probabilities = _model.predict_proba(features)[0]

    # Confidence = probability of the predicted class
    confidence = float(probabilities[predicted_index])

    # Decode index back to string label (e.g. 1 → "high_fiber")
    diet_type = _label_encoder.inverse_transform([predicted_index])[0]

    return diet_type, round(confidence, 4)


def get_feature_importance() -> dict:
    """
    Returns feature importance scores.
    Used by the /feature-importance endpoint (useful for charts).
    """
    _load_model()

    return {
        feat: int(imp)
        for feat, imp in zip(
            _feature_cols,
            _model.feature_importances_
        )
    }


def is_model_loaded() -> bool:
    """Health check — tells us if model is ready."""
    return _model is not None