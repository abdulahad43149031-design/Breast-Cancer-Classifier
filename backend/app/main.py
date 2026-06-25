import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import router as api_router

app = FastAPI(
    title="Breast Cancer Classification API",
    description="FastAPI backend serving a Random Forest machine learning model for tumor diagnostic classification.",
    version="1.0.0"
)

# Configure CORS
# React development server typically runs on http://localhost:5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development, allow all origins. Can be restricted to ["http://localhost:5173"] in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
