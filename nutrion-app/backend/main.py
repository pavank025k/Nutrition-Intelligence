# backend/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from routers.recommend import router as recommend_router

# -------------------------------------------------------------------
# CREATE APP INSTANCE
# -------------------------------------------------------------------
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="""
    ## Personalized Nutrition Recommender API
    
    AI-powered dietary recommendations based on gut microbiome data.
    
    ### How it works
    1. User submits microbiome + lifestyle data
    2. ML model predicts optimal diet type  
    3. LLM generates personalized explanation
    4. Memory system improves future recommendations
    """,
    docs_url="/docs",       # Swagger UI
    redoc_url="/redoc"      # ReDoc UI
)

# -------------------------------------------------------------------
# CORS MIDDLEWARE
# Must be added BEFORE routes — order matters in FastAPI
# -------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,  # which URLs can call us
    allow_credentials=True,
    allow_methods=["*"],      # allow GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],      # allow all headers
)

# -------------------------------------------------------------------
# INCLUDE ROUTERS
# This "plugs in" your recommend.py routes into the main app
# -------------------------------------------------------------------
app.include_router(recommend_router)

# -------------------------------------------------------------------
# ROOT ENDPOINTS
# -------------------------------------------------------------------
@app.get("/", tags=["Health"])
async def root():
    """Root endpoint — confirms API is running."""
    return {
        "app":     settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status":  "running",
        "docs":    "/docs"
    }

@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check — used by Render (deployment) to verify
    the server is alive. Must return 200 OK.
    """
    return {"status": "healthy", "debug": settings.DEBUG}