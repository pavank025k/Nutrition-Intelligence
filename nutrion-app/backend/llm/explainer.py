# backend/llm/explainer.py

"""
LLM EXPLAINER — using Groq (free tier)
=======================================
Groq runs open-source Llama models on custom hardware.
API is OpenAI-compatible — very similar code structure.
Falls back to a structured static response if the API fails.

This module is intentionally separate from ML logic:
  ML model  → decides WHAT to recommend
  LLM       → explains WHY and HOW
"""

import os
from groq import Groq
from dotenv import load_dotenv
from typing import Optional

load_dotenv()


# ─────────────────────────────────────────────────────────────────
# CLIENT SETUP
# ─────────────────────────────────────────────────────────────────

# Single client instance — created once, reused across all requests
_client: Optional[Groq] = None


def _get_client() -> Optional[Groq]:
    """
    Returns Groq client instance.
    Returns None if no API key is configured.
    This prevents crashes during development or if key is missing.
    """
    global _client

    if _client is not None:
        return _client   # already initialized — return cached

    api_key = os.getenv("GROQ_API_KEY", "")

    if not api_key or api_key == "your_groq_key_here":
        print("⚠️  No Groq API key found — LLM will use fallback responses")
        return None

    _client = Groq(api_key=api_key)
    print("✅ Groq client initialized")
    return _client


# ─────────────────────────────────────────────────────────────────
# PROMPT ENGINEERING
# ─────────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """
You are a friendly, knowledgeable gut health nutritionist named "Nora".
Your role is to explain personalized diet recommendations to users
based on their gut microbiome data and lifestyle.

Guidelines:
- Speak warmly and conversationally — like a caring health coach
- Keep responses between 3-5 sentences
- Always mention the specific microbiome values when explaining
- Explain WHY the recommended diet helps their specific gut profile
- End with one practical, encouraging tip for today
- Never use medical jargon without explaining it
- Never claim to diagnose or treat any condition
"""


def _build_user_prompt(
    diet_type:      str,
    confidence:     float,
    bifidobacteria: float,
    firmicutes:     float,
    activity_level: str,
    sugar_intake:   str,
    foods:          list,
    user_id:        str,
    memory_summary: str = ""
) -> str:
    """
    Builds the request sent to the LLM.
    All ML context is injected here so the LLM
    can give a truly personalized response.

    Important: we pass the ML output AS context —
    the LLM explains the decision, it doesn't make it.
    """

    # Get top 3 food names for the prompt
    food_names = ", ".join([
        f["name"] if isinstance(f, dict) else f.name
        for f in foods[:3]
    ])

    diet_label     = diet_type.replace("_", " ").title()
    confidence_pct = f"{confidence:.0%}"

    return f"""
Please explain this personalized nutrition recommendation to the user.

USER PROFILE:
- User ID: {user_id}
- Bifidobacteria level: {bifidobacteria:.0%} (healthy range: 50-80%)
- Firmicutes level: {firmicutes:.0%} (healthy range: 30-60%)
- Activity level: {activity_level}
- Sugar intake: {sugar_intake}

AI RECOMMENDATION:
- Recommended diet: {diet_label}
- Model confidence: {confidence_pct}
- Top suggested foods: {food_names}

Write a warm, personalized 3-5 sentence explanation for why
this diet suits their gut microbiome profile, and end with
one practical tip they can act on today.
"""


# ─────────────────────────────────────────────────────────────────
# FALLBACK RESPONSES
# ─────────────────────────────────────────────────────────────────
# Used when Groq API is unavailable — app stays functional

FALLBACK_EXPLANATIONS = {
    "high_fiber": (
        "Your gut microbiome profile shows strong Bifidobacteria activity, "
        "which means your digestive system is primed to benefit from fiber-rich foods. "
        "A high-fiber diet will feed your beneficial bacteria, boost short-chain "
        "fatty acid production, and strengthen your gut lining. "
        "Start today by swapping refined grains for oats or lentils at one meal!"
    ),
    "low_sugar": (
        "Your microbiome data suggests your Bifidobacteria levels could use a boost. "
        "Reducing sugar intake gives your beneficial gut bacteria the environment "
        "they need to recover and thrive. "
        "Try replacing one sugary snack today with Greek yogurt — "
        "it's packed with probiotics that directly support gut recovery."
    ),
    "balanced": (
        "Your microbiome shows a moderate profile with room to optimize. "
        "A balanced diet will nourish the diverse community of gut bacteria "
        "you already have while preventing imbalance. "
        "Try adding one fermented food today — like kefir or kimchi — "
        "to introduce new beneficial bacteria strains to your gut ecosystem."
    )
}


def _get_fallback(
    diet_type:      str,
    bifidobacteria: float,
    firmicutes:     float,
    confidence:     float
) -> str:
    """
    Returns a static but informative fallback explanation.
    Slightly personalized using actual values even without LLM.
    """
    base = FALLBACK_EXPLANATIONS.get(
        diet_type,
        FALLBACK_EXPLANATIONS["balanced"]
    )

    return (
        f"[Bifidobacteria: {bifidobacteria:.0%}, "
        f"Firmicutes: {firmicutes:.0%}, "
        f"Confidence: {confidence:.0%}] "
        f"{base}"
    )


# ─────────────────────────────────────────────────────────────────
# MAIN PUBLIC FUNCTION
# ─────────────────────────────────────────────────────────────────

def generate_explanation(
    diet_type:      str,
    confidence:     float,
    bifidobacteria: float,
    firmicutes:     float,
    activity_level: str,
    sugar_intake:   str,
    foods:          list,
    user_id:        str = "user",
    memory_summary: str = ""

) -> dict:
    """
    Generates a personalized diet explanation using Groq (free).
    Falls back to static response if API is unavailable.

    Returns:
        {
            "explanation": str,   # the explanation text
            "source":      str,   # "groq" or "fallback"
            "model":       str    # which model was used
        }
    """

    client = _get_client()

    # ── Try Groq (Llama 3.1) ─────────────────────────────────────
    if client is not None:
        try:
            user_prompt = _build_user_prompt(
                diet_type      = diet_type,
                confidence     = confidence,
                bifidobacteria = bifidobacteria,
                firmicutes     = firmicutes,
                activity_level = activity_level,
                sugar_intake   = sugar_intake,
                foods          = foods,
                user_id        = user_id
            )

            response = client.chat.completions.create(
                model      = "llama-3.1-8b-instant",  # free + fast
                messages   = [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user",   "content": user_prompt}
                ],
                max_tokens  = 250,   # 3-5 sentences
                temperature = 0.7,   # slight creativity, stays on topic
            )

            explanation = response.choices[0].message.content.strip()

            return {
                "explanation": explanation,
                "source":      "groq",
                "model":       "llama-3.1-8b-instant"
            }

        except Exception as e:
            # Log the error but never crash — fall through to fallback
            print(f"⚠️  Groq API error: {type(e).__name__}: {e}")
            print("   → Using fallback explanation")

    # ── Fallback ─────────────────────────────────────────────────
    return {
        "explanation": _get_fallback(
            diet_type, bifidobacteria, firmicutes, confidence
        ),
        "source": "fallback",
        "model":  "static"
    }