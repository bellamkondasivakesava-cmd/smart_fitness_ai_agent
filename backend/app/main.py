import os
from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime

from app.database import get_db, engine, Base
from app.models import WorkoutHistory
from app.schemas import (
    PredictRequest, 
    PredictResponse, 
    ChatRequest, 
    ChatResponse, 
    WorkoutHistoryResponse
)
from app.predictor import load_all_models, get_loaded_models_info, predict_exercise
from app.coach import ask_coach

# Initialize Database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Gym Exercise Classification Agent API",
    description="FastAPI backend to classify gym exercises, track workout logs, and provide coaching tips.",
    version="1.0.0"
)

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, restrict to allowed origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lifespan/Startup event to load ML models
@app.on_event("startup")
def startup_event():
    try:
        load_all_models()
        print("All machine learning models and preprocessors loaded successfully.")
    except Exception as e:
        print(f"ERROR: Failed to load models during startup: {e}")

# Register API root welcome message only if React production assets are not present
frontend_dist_check = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if not os.path.exists(frontend_dist_check):
    @app.get("/", tags=["General"])
    def read_root():
        return {
            "status": "online",
            "message": "Welcome to the AI Gym Exercise Classification Agent API (API-only mode)",
            "documentation": "/docs",
            "timestamp": datetime.datetime.utcnow().isoformat()
        }

@app.get("/health", tags=["General"])
def health_check():
    return {
        "status": "healthy",
        "uptime": "100%",
        "database": "connected"
    }

@app.get("/models", tags=["ML Models"])
def get_models():
    """Returns loaded classifiers and standard feature columns."""
    try:
        info = get_loaded_models_info()
        return info
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch model info: {str(e)}"
        )

@app.post("/predict", response_model=PredictResponse, tags=["ML Models"])
def make_prediction(payload: PredictRequest, db: Session = Depends(get_db)):
    """
    Process raw dynamic inputs from feature_columns.pkl, scale and transform features,
    make a prediction using the specified model, and log the exercise in history.
    """
    try:
        # 1. Run inference
        catalog_info, confidence, exercise_name = predict_exercise(
            payload.model_name.lower(),
            payload.model_dump()
        )
        
        # 2. Map confidence score if None (or keep it if returned)
        db_confidence = confidence if confidence is not None else 100.0
        
        # 3. Determine beginner, intermediate, or advanced recommendation
        rec_level = catalog_info["difficulty"]
        
        # 4. Save to history database
        history_entry = WorkoutHistory(
            model_used=payload.model_name,
            rating=payload.Rating,
            predicted_exercise=exercise_name,
            confidence=confidence,
            calories_burned=catalog_info["calories_per_30_min"],
            duration_minutes=catalog_info["recommended_duration"],
            difficulty=rec_level,
            desc=payload.Desc,
            body_part=payload.BodyPart,
            equipment=payload.Equipment
        )
        
        db.add(history_entry)
        db.commit()
        db.refresh(history_entry)
        
        # 5. Return structure
        return PredictResponse(
            exercise_name=exercise_name,
            model_used=payload.model_name,
            confidence=confidence,
            difficulty=catalog_info["difficulty"],
            calories_burned=catalog_info["calories_per_30_min"],
            workout_duration=catalog_info["recommended_duration"],
            recommended_sets=catalog_info["sets"],
            recommended_reps=catalog_info["reps"],
            rest_time=catalog_info["rest_seconds"],
            primary_muscles=catalog_info["primary_muscles"],
            description=catalog_info["description"],
            safety_tips=catalog_info["safety_tips"],
            recommendation_level=rec_level
        )
        
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction system error: {str(e)}"
        )

@app.post("/chat", response_model=ChatResponse, tags=["AI Coach"])
def chat_with_coach(payload: ChatRequest):
    """Chat with the AI Fitness Coach using Gemini LLM or keyword fallbacks."""
    try:
        reply = ask_coach(payload.message)
        return ChatResponse(response=reply)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Coach chatbot failed: {str(e)}"
        )

@app.get("/history", response_model=List[WorkoutHistoryResponse], tags=["History"])
def get_workout_history(
    search: Optional[str] = Query(None, description="Search by exercise name or description"),
    model_name: Optional[str] = Query(None, description="Filter by model used"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty level"),
    db: Session = Depends(get_db)
):
    """Fetch workout prediction history with search and filter capabilities."""
    try:
        query = db.query(WorkoutHistory)
        
        if search:
            query = query.filter(
                (WorkoutHistory.predicted_exercise.ilike(f"%{search}%")) |
                (WorkoutHistory.desc.ilike(f"%{search}%"))
            )
        if model_name:
            query = query.filter(WorkoutHistory.model_used.ilike(model_name))
        if difficulty:
            query = query.filter(WorkoutHistory.difficulty.ilike(difficulty))
            
        # Order by latest first
        query = query.order_by(WorkoutHistory.timestamp.desc())
        return query.all()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch history: {str(e)}"
        )

@app.delete("/history", tags=["History"])
def clear_workout_history(db: Session = Depends(get_db)):
    """Deletes all logged predictions from workout history."""
    try:
        db.query(WorkoutHistory).delete()
        db.commit()
        return {"message": "Workout history cleared successfully."}
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to clear history: {str(e)}"
        )

# Serve built static frontend assets if available
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="static")
    print(f"Mounted React production build from {frontend_dist}")
else:
    print(f"React production build not found at {frontend_dist}, API routes only active.")
