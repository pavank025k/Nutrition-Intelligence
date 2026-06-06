# backend/core/config.py

from dotenv import load_dotenv
import os

load_dotenv()

class Settings:
    """
    Central configuration for the entire app.
    All settings come from .env — never hardcoded.
    """

    # App metadata
    APP_NAME:    str  = os.getenv("APP_NAME", "Nutrition Recommender API")
    APP_VERSION: str  = os.getenv("APP_VERSION", "0.1.0")
    DEBUG:       bool = os.getenv("DEBUG", "True") == "True"

    # Groq API (free LLM)
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")

    # CORS — which frontend URLs are allowed to call this backend
    ALLOWED_ORIGINS: list = [
        "http://localhost:5173",      # React dev server (Vite)
        "http://localhost:3000",      # Alternative React port
        "https://your-app.vercel.app" # Production (update in Phase 8)
    ]

# Single instance — imported everywhere else
settings = Settings()