# backend/ml/train.py

"""
OFFLINE TRAINING SCRIPT
=======================
Run this file ONCE to:
  1. Generate synthetic microbiome dataset
  2. Train a LightGBM classifier
  3. Save model.pkl to backend/models/

Usage:
  cd backend
  python ml/train.py

This script is NOT imported by FastAPI.
FastAPI only uses the saved model.pkl via predictor.py
"""

import numpy as np
import pandas as pd
import joblib
import os
import lightgbm as lgb

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    classification_report,
    accuracy_score,
    confusion_matrix
)
from sklearn.preprocessing import LabelEncoder


# ─────────────────────────────────────────────────────────────────
# STEP 1: CONFIGURATION
# ─────────────────────────────────────────────────────────────────

RANDOM_SEED  = 42       # makes results reproducible
N_SAMPLES    = 1000     # number of synthetic data rows
MODEL_PATH   = os.path.join(
    os.path.dirname(__file__),   # ml/ folder
    "..", "models", "model.pkl"  # → backend/models/model.pkl
)

# Normalize the path
MODEL_PATH = os.path.normpath(MODEL_PATH)


# ─────────────────────────────────────────────────────────────────
# STEP 2: GENERATE SYNTHETIC DATASET
# ─────────────────────────────────────────────────────────────────

def generate_dataset(n_samples: int, seed: int) -> pd.DataFrame:
    """
    Creates a realistic synthetic microbiome dataset.

    Design logic (mirrors real microbiome research):
    ─────────────────────────────────────────────────
    HIGH FIBER diet → person has:
      - High Bifidobacteria (fiber-feeding bacteria)
      - Variable Firmicutes
      - Medium/High activity
      - Low/Medium sugar intake

    LOW SUGAR diet → person has:
      - Low Bifidobacteria (gut dysbiosis)
      - High Firmicutes
      - Low activity
      - High sugar intake

    BALANCED diet → person has:
      - Moderate Bifidobacteria
      - Moderate Firmicutes
      - Any activity level
      - Low/Medium sugar intake
    """
    np.random.seed(seed)

    # We'll build each diet group separately, then combine
    n_per_class = n_samples // 3
    # Give remaining samples to 'balanced' (handles odd numbers)
    n_balanced  = n_samples - 2 * n_per_class

    # ── HIGH FIBER group ─────────────────────────────────────────
    high_fiber = pd.DataFrame({
        "bifidobacteria": np.random.normal(0.70, 0.10, n_per_class).clip(0, 1),
        "firmicutes":     np.random.normal(0.45, 0.12, n_per_class).clip(0, 1),
        # activity: skewed toward medium(1) and high(2)
        "activity_level": np.random.choice([1, 2], n_per_class, p=[0.45, 0.55]),
        # sugar: skewed toward low(0) and medium(1)
        "sugar_intake":   np.random.choice([0, 1], n_per_class, p=[0.65, 0.35]),
        "diet_type":      "high_fiber"
    })

    # ── LOW SUGAR group ──────────────────────────────────────────
    low_sugar = pd.DataFrame({
        "bifidobacteria": np.random.normal(0.25, 0.10, n_per_class).clip(0, 1),
        "firmicutes":     np.random.normal(0.65, 0.12, n_per_class).clip(0, 1),
        # activity: skewed toward low(0) and medium(1)
        "activity_level": np.random.choice([0, 1], n_per_class, p=[0.60, 0.40]),
        # sugar: skewed toward medium(1) and high(2)
        "sugar_intake":   np.random.choice([1, 2], n_per_class, p=[0.35, 0.65]),
        "diet_type":      "low_sugar"
    })

    # ── BALANCED group ───────────────────────────────────────────
    balanced = pd.DataFrame({
        "bifidobacteria": np.random.normal(0.50, 0.12, n_balanced).clip(0, 1),
        "firmicutes":     np.random.normal(0.50, 0.12, n_balanced).clip(0, 1),
        # activity: evenly distributed
        "activity_level": np.random.choice([0, 1, 2], n_balanced, p=[0.33, 0.34, 0.33]),
        # sugar: skewed toward low and medium
        "sugar_intake":   np.random.choice([0, 1, 2], n_balanced, p=[0.45, 0.40, 0.15]),
        "diet_type":      "balanced"
    })

    # Combine all groups
    df = pd.concat([high_fiber, low_sugar, balanced], ignore_index=True)

    # Shuffle so rows aren't grouped by class (important for training)
    df = df.sample(frac=1, random_state=seed).reset_index(drop=True)

    return df


# ─────────────────────────────────────────────────────────────────
# STEP 3: TRAIN THE MODEL
# ─────────────────────────────────────────────────────────────────

def train_model():
    """
    Full training pipeline:
      generate → explore → split → encode → train → evaluate → save
    """

    print("=" * 55)
    print("  NUTRITION RECOMMENDER — MODEL TRAINING")
    print("=" * 55)


    # ── 3a. Generate data ────────────────────────────────────────
    print(f"\n[1/6] Generating synthetic dataset ({N_SAMPLES} samples)...")
    df = generate_dataset(N_SAMPLES, RANDOM_SEED)

    print(f"      Shape: {df.shape}")
    print(f"\n      First 5 rows:")
    print(df.head().to_string(index=False))
    print(f"\n      Class distribution:")
    print(df["diet_type"].value_counts().to_string())
    print(f"\n      Feature statistics:")
    print(df.describe().to_string())


    # ── 3b. Separate features (X) and target (y) ────────────────
    print("\n[2/6] Preparing features and target...")

    FEATURE_COLS = ["bifidobacteria", "firmicutes",
                    "activity_level", "sugar_intake"]

    X = df[FEATURE_COLS]   # everything the model sees
    y = df["diet_type"]    # what the model should predict

    print(f"      Features (X): {list(X.columns)}")
    print(f"      Target   (y): {y.unique()}")


    # ── 3c. Encode target labels to integers ────────────────────
    # LightGBM needs numbers, not strings
    # "balanced"→0, "high_fiber"→1, "low_sugar"→2 (alphabetical)
    print("\n[3/6] Encoding target labels...")

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)

    print(f"      Mapping: {dict(zip(label_encoder.classes_, range(len(label_encoder.classes_))))}")


    # ── 3d. Train/Test split ─────────────────────────────────────
    # 80% training, 20% testing — stratify keeps class balance
    print("\n[4/6] Splitting data (80% train / 20% test)...")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded,
        test_size    = 0.20,
        random_state = RANDOM_SEED,
        stratify     = y_encoded    # preserves class balance in split
    )

    print(f"      Training samples: {len(X_train)}")
    print(f"      Testing samples:  {len(X_test)}")


    # ── 3e. Train LightGBM ───────────────────────────────────────
    print("\n[5/6] Training LightGBM model...")

    model = lgb.LGBMClassifier(
        n_estimators    = 200,    # number of trees
        learning_rate   = 0.05,   # how much each tree corrects
        max_depth       = 5,      # max tree depth (prevents overfit)
        num_leaves      = 20,     # max leaves per tree
        random_state    = RANDOM_SEED,
        verbose         = -1      # suppress training logs
    )

    model.fit(
        X_train, y_train,
        eval_set              = [(X_test, y_test)],
        callbacks             = [lgb.early_stopping(20, verbose=False),
                                 lgb.log_evaluation(period=-1)]
    )

    print(f"      Best iteration: {model.best_iteration_}")


    # ── 3f. Evaluate ─────────────────────────────────────────────
    print("\n[6/6] Evaluating model performance...")

    y_pred    = model.predict(X_test)
    accuracy  = accuracy_score(y_test, y_pred)

    print(f"\n      ✅ Accuracy: {accuracy:.2%}")
    print(f"\n      Classification Report:")
    print(classification_report(
        y_test, y_pred,
        target_names=label_encoder.classes_
    ))

    print(f"      Confusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    cm_df = pd.DataFrame(
        cm,
        index   = [f"actual_{c}"    for c in label_encoder.classes_],
        columns = [f"predicted_{c}" for c in label_encoder.classes_]
    )
    print(cm_df.to_string())

    # Feature importance
    print(f"\n      Feature Importances:")
    for feat, imp in sorted(
        zip(FEATURE_COLS, model.feature_importances_),
        key=lambda x: x[1], reverse=True
    ):
        bar = "█" * int(imp / max(model.feature_importances_) * 20)
        print(f"      {feat:<20} {bar} ({imp})")


    # ── 3g. Save model + encoder ─────────────────────────────────
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

    payload = {
        "model":          model,
        "label_encoder":  label_encoder,
        "feature_cols":   FEATURE_COLS,
        "version":        "1.0.0"
    }
    joblib.dump(payload, MODEL_PATH)
    print(f"\n✅ Model saved → {MODEL_PATH}")
    print("=" * 55)

    return payload


# ─────────────────────────────────────────────────────────────────
# ENTRY POINT
# ─────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    train_model()