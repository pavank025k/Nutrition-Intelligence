# backend/memory/manager.py

"""
MEMORY MANAGER
==============
Handles all user memory operations using a JSON file.
Stores user history, preferences, and past recommendations.
Used to personalize future LLM explanations.

File location: backend/memory/user_memory.json
Auto-created on first use — no setup needed.
"""

import json
import os
from datetime import datetime
from typing import Optional

# ─────────────────────────────────────────────────────────────────
# FILE PATH
# ─────────────────────────────────────────────────────────────────

MEMORY_FILE = os.path.join(
    os.path.dirname(__file__),
    "user_memory.json"
)


# ─────────────────────────────────────────────────────────────────
# LOW-LEVEL FILE OPERATIONS
# ─────────────────────────────────────────────────────────────────

def _load_all_memory() -> dict:
    """
    Loads entire memory file into a dict.
    Returns empty dict if file doesn't exist yet.
    """
    if not os.path.exists(MEMORY_FILE):
        return {}

    try:
        with open(MEMORY_FILE, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        # File corrupted or unreadable — start fresh
        print("⚠️  Memory file corrupted — starting fresh")
        return {}


def _save_all_memory(data: dict) -> None:
    """
    Saves entire memory dict to JSON file.
    indent=2 makes it human-readable when you open the file.
    """
    try:
        with open(MEMORY_FILE, "w") as f:
            json.dump(data, f, indent=2, default=str)
    except IOError as e:
        print(f"⚠️  Could not save memory: {e}")


# ─────────────────────────────────────────────────────────────────
# USER MEMORY OPERATIONS
# ─────────────────────────────────────────────────────────────────

def get_user_memory(user_id: str) -> Optional[dict]:
    """
    Returns memory for a specific user.
    Returns None if user has no history yet.
    """
    all_memory = _load_all_memory()
    return all_memory.get(user_id, None)


def save_interaction(
    user_id:        str,
    bifidobacteria: float,
    firmicutes:     float,
    activity_level: str,
    sugar_intake:   str,
    diet_type:      str,
    confidence:     float
) -> None:
    """
    Saves a single recommendation interaction to memory.
    Creates new user record if first time, updates if returning user.
    """
    all_memory = _load_all_memory()
    now        = datetime.utcnow().isoformat()

    # ── Build interaction record ──────────────────────────────────
    interaction = {
        "timestamp":     now,
        "diet_type":     diet_type,
        "confidence":    confidence,
        "bifidobacteria": bifidobacteria,
        "firmicutes":    firmicutes,
        "activity_level": activity_level,
        "sugar_intake":  sugar_intake
    }

    # ── New user — create their record ───────────────────────────
    if user_id not in all_memory:
        all_memory[user_id] = {
            "user_id":        user_id,
            "first_seen":     now,
            "last_seen":      now,
            "total_requests": 1,
            "profile": {
                "activity_level": activity_level,
                "sugar_intake":   sugar_intake
            },
            "history":     [interaction],
            "diet_counts": {diet_type: 1}
        }
        print(f"🆕 New user created in memory: {user_id}")

    # ── Returning user — update their record ─────────────────────
    else:
        user = all_memory[user_id]

        user["last_seen"]       = now
        user["total_requests"] += 1

        # Update latest profile
        user["profile"]["activity_level"] = activity_level
        user["profile"]["sugar_intake"]   = sugar_intake

        # Append to history (keep last 10 interactions)
        user["history"].append(interaction)
        user["history"] = user["history"][-10:]

        # Update diet type counts
        diet_counts = user.get("diet_counts", {})
        diet_counts[diet_type] = diet_counts.get(diet_type, 0) + 1
        user["diet_counts"] = diet_counts

        print(f"🔄 Memory updated for returning user: {user_id} (visit #{user['total_requests']})")

    _save_all_memory(all_memory)


# ─────────────────────────────────────────────────────────────────
# MEMORY SUMMARY FOR LLM
# ─────────────────────────────────────────────────────────────────

def get_memory_summary(user_id: str) -> str:
    """
    Generates a human-readable memory summary for the LLM prompt.
    The LLM uses this to personalize its explanation.

    Returns empty string if no history (first-time user).
    """
    memory = get_user_memory(user_id)

    if not memory:
        return ""   # first-time user — no context to add

    total     = memory.get("total_requests", 0)
    history   = memory.get("history", [])
    counts    = memory.get("diet_counts", {})
    first     = memory.get("first_seen", "")[:10]   # just the date

    # Most recommended diet
    most_common = max(counts, key=counts.get) if counts else "unknown"

    # Last 3 diet types
    recent_diets = [h["diet_type"] for h in history[-3:]]

    # Bifidobacteria trend
    if len(history) >= 2:
        old_bif = history[-2]["bifidobacteria"]
        new_bif = history[-1]["bifidobacteria"]
        diff    = new_bif - old_bif
        if diff > 0.05:
            trend = f"improving (was {old_bif:.0%}, now {new_bif:.0%})"
        elif diff < -0.05:
            trend = f"declining (was {old_bif:.0%}, now {new_bif:.0%})"
        else:
            trend = f"stable at {new_bif:.0%}"
        bif_trend = f"Bifidobacteria trend: {trend}."
    else:
        bif_trend = ""

    summary = (
        f"RETURNING USER CONTEXT:\n"
        f"- Member since: {first}\n"
        f"- Total sessions: {total}\n"
        f"- Most recommended diet: {most_common.replace('_', ' ')}\n"
        f"- Recent diet history: {', '.join(recent_diets)}\n"
        f"- {bif_trend}\n"
        f"Please acknowledge their journey and reference their progress."
    )

    return summary


# ─────────────────────────────────────────────────────────────────
# UTILITY FUNCTIONS
# ─────────────────────────────────────────────────────────────────

def get_all_users() -> list:
    """Returns list of all user IDs in memory."""
    return list(_load_all_memory().keys())


def delete_user_memory(user_id: str) -> bool:
    """
    Deletes all memory for a user.
    Returns True if deleted, False if user not found.
    """
    all_memory = _load_all_memory()

    if user_id not in all_memory:
        return False

    del all_memory[user_id]
    _save_all_memory(all_memory)
    print(f"🗑️  Memory deleted for user: {user_id}")
    return True