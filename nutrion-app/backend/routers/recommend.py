# backend/routers/recommend.py

from fastapi import APIRouter, HTTPException
from models.schemas import UserInput, RecommendationResponse, FoodItem
from ml.predictor import predict_diet, get_feature_importance, is_model_loaded
from llm.explainer import generate_explanation
from memory.manager import (            # ← NEW
    get_user_memory,
    save_interaction,
    get_memory_summary,
    get_all_users,
    delete_user_memory
)

router = APIRouter(prefix="/api/v1", tags=["Recommendations"])

ACTIVITY_ENCODING = {"low": 0, "medium": 1, "high": 2}
SUGAR_ENCODING    = {"low": 0, "medium": 1, "high": 2}

FOOD_DATABASE = {
    "high_fiber": [
        FoodItem(name="Lentil Soup",     category="legumes",    benefit="Rich in prebiotic fiber that feeds Bifidobacteria"),
        FoodItem(name="Oat Porridge",    category="grains",     benefit="Beta-glucan fiber supports gut microbiome balance"),
        FoodItem(name="Broccoli",        category="vegetables", benefit="Contains inulin which promotes healthy gut bacteria"),
        FoodItem(name="Chia Seeds",      category="seeds",      benefit="High soluble fiber improves digestive transit"),
        FoodItem(name="Black Beans",     category="legumes",    benefit="Resistant starch feeds beneficial gut microbes"),
    ],
    "low_sugar": [
        FoodItem(name="Greek Yogurt",    category="dairy",      benefit="Probiotics directly support Bifidobacteria levels"),
        FoodItem(name="Cucumber Salad",  category="vegetables", benefit="Low glycemic, hydrating, reduces sugar load"),
        FoodItem(name="Almonds",         category="nuts",       benefit="Healthy fats with minimal sugar impact"),
        FoodItem(name="Grilled Chicken", category="protein",    benefit="Lean protein without sugar, supports microbiome repair"),
        FoodItem(name="Spinach",         category="vegetables", benefit="Magnesium-rich, balances blood sugar levels"),
    ],
    "balanced": [
        FoodItem(name="Quinoa Bowl",     category="grains",     benefit="Complete protein with fiber for balanced gut health"),
        FoodItem(name="Salmon",          category="protein",    benefit="Omega-3s reduce gut inflammation"),
        FoodItem(name="Sweet Potato",    category="vegetables", benefit="Complex carbs with beta-carotene for gut lining"),
        FoodItem(name="Kefir",           category="dairy",      benefit="Diverse probiotic strains improve microbiome diversity"),
        FoodItem(name="Walnuts",         category="nuts",       benefit="Polyphenols act as prebiotics for gut bacteria"),
    ]
}


def preprocess_input(user_input: UserInput) -> dict:
    activity_num = ACTIVITY_ENCODING.get(user_input.activity_level.lower())
    sugar_num    = SUGAR_ENCODING.get(user_input.sugar_intake.lower())

    if activity_num is None:
        raise HTTPException(status_code=422,
            detail="Invalid activity_level. Choose: low, medium, high")
    if sugar_num is None:
        raise HTTPException(status_code=422,
            detail="Invalid sugar_intake. Choose: low, medium, high")

    return {
        "bifidobacteria": user_input.bifidobacteria,
        "firmicutes":     user_input.firmicutes,
        "activity_level": activity_num,
        "sugar_intake":   sugar_num
    }


# ─────────────────────────────────────────────────────────────────
# MAIN ENDPOINT — now with memory
# ─────────────────────────────────────────────────────────────────

@router.post("/recommend", response_model=RecommendationResponse)
async def get_recommendation(user_input: UserInput):
    """
    Full AI pipeline with memory:
      1. Load user memory (if exists)
      2. Preprocess input
      3. LightGBM predicts diet type
      4. Groq/Llama explains with memory context
      5. Save interaction to memory
      6. Return personalized response
    """

    # Step 1: Load memory BEFORE prediction
    past_memory      = get_user_memory(user_input.user_id)
    memory_summary   = get_memory_summary(user_input.user_id)
    is_returning     = past_memory is not None
    total_sessions   = past_memory["total_requests"] + 1 if is_returning else 1

    if is_returning:
        print(f"👤 Returning user: {user_input.user_id} (session #{total_sessions})")
    else:
        print(f"🆕 New user: {user_input.user_id}")

    # Step 2: Preprocess
    processed = preprocess_input(user_input)

    # Step 3: ML Prediction
    try:
        diet_type, confidence = predict_diet(
            bifidobacteria = processed["bifidobacteria"],
            firmicutes     = processed["firmicutes"],
            activity_level = processed["activity_level"],
            sugar_intake   = processed["sugar_intake"]
        )
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))

    # Step 4: Food list
    foods = FOOD_DATABASE.get(diet_type, FOOD_DATABASE["balanced"])

    # Step 5: LLM explanation WITH memory context
    llm_result = generate_explanation(
        diet_type      = diet_type,
        confidence     = confidence,
        bifidobacteria = user_input.bifidobacteria,
        firmicutes     = user_input.firmicutes,
        activity_level = user_input.activity_level,
        sugar_intake   = user_input.sugar_intake,
        foods          = foods,
        user_id        = user_input.user_id,
        memory_summary = memory_summary        # ← passes history to LLM
    )

    # Step 6: Save this interaction AFTER prediction
    save_interaction(
        user_id        = user_input.user_id,
        bifidobacteria = user_input.bifidobacteria,
        firmicutes     = user_input.firmicutes,
        activity_level = user_input.activity_level,
        sugar_intake   = user_input.sugar_intake,
        diet_type      = diet_type,
        confidence     = confidence
    )

    # Step 7: Return full response
    return RecommendationResponse(
        user_id            = user_input.user_id,
        diet_type          = diet_type,
        foods              = foods,
        explanation        = llm_result["explanation"],
        confidence         = confidence,
        message            = f"Your personalized {diet_type.replace('_', ' ')} plan is ready!",
        explanation_source = llm_result["source"],
        is_returning_user  = is_returning,      # ← NEW
        total_sessions     = total_sessions      # ← NEW
    )


# ─────────────────────────────────────────────────────────────────
# MEMORY ENDPOINTS
# ─────────────────────────────────────────────────────────────────

@router.get("/memory/{user_id}", tags=["Memory"])
async def get_memory(user_id: str):
    """Returns full memory record for a user."""
    memory = get_user_memory(user_id)
    if not memory:
        return {"user_id": user_id, "message": "No memory found", "history": []}
    return memory


@router.get("/memory", tags=["Memory"])
async def list_users():
    """Returns all user IDs stored in memory."""
    users = get_all_users()
    return {"total_users": len(users), "user_ids": users}


@router.delete("/memory/{user_id}", tags=["Memory"])
async def delete_memory(user_id: str):
    """Deletes all memory for a specific user."""
    deleted = delete_user_memory(user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"User '{user_id}' not found")
    return {"message": f"Memory deleted for user: {user_id}"}


# ─────────────────────────────────────────────────────────────────
# EXISTING ENDPOINTS
# ─────────────────────────────────────────────────────────────────

@router.get("/feature-importance", tags=["Model Info"])
async def feature_importance():
    try:
        return {
            "feature_importance": get_feature_importance(),
            "description": "Higher score = more influential in prediction"
        }
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get("/model-status", tags=["Model Info"])
async def model_status():
    loaded = is_model_loaded()
    return {"model_loaded": loaded, "status": "ready" if loaded else "not loaded yet"}


@router.get("/ping")
async def ping():
    return {"message": "Recommendation router is online ✓"}