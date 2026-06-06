# backend/models/schemas.py

from pydantic import BaseModel, Field
from typing import Optional, List


class UserInput(BaseModel):
    """
    Data the frontend sends when asking for a recommendation.
    Each field is validated automatically by Pydantic.
    """

    # Microbiome data (gut bacteria levels — 0.0 to 1.0 range)
    bifidobacteria: float = Field(
        ...,                          # '...' means required
        ge=0.0,                       # greater than or equal to 0
        le=1.0,                       # less than or equal to 1
        description="Bifidobacteria level (0.0 - 1.0)"
    )
    firmicutes: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Firmicutes level (0.0 - 1.0)"
    )

    # Lifestyle data (will be converted to numeric in backend)
    activity_level: str = Field(
        ...,
        description="Activity level: low, medium, or high"
    )
    sugar_intake: str = Field(
        ...,
        description="Sugar intake: low, medium, or high"
    )

    # Optional user identity (for memory system — Phase 4)
    user_id: Optional[str] = Field(
        default="default_user",
        description="Unique user identifier for memory"
    )

    class Config:
        # This allows Swagger UI to show example values
        json_schema_extra = {
            "example": {
                "bifidobacteria": 0.65,
                "firmicutes": 0.40,
                "activity_level": "medium",
                "sugar_intake": "low",
                "user_id": "user_001"
            }
        }


class FoodItem(BaseModel):
    """Represents a single food recommendation."""
    name: str
    category: str
    benefit: str        
                      # friendly summary message

class RecommendationResponse(BaseModel):
    """Complete response sent back to the frontend."""
    user_id:            str
    diet_type:          str
    foods:              List[FoodItem]
    explanation:        str
    confidence:         float
    message:            str
    explanation_source: str = "fallback"
    is_returning_user:  bool = False    # ← NEW
    total_sessions:     int  = 1        # ← NEW