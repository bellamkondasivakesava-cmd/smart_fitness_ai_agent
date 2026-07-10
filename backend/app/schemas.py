from pydantic import BaseModel, Field
from typing import List, Optional
import datetime

class PredictRequest(BaseModel):
    model_name: str = Field(..., description="ML Model name (random_forest, xgboost, svm, knn, mlp)")
    Desc: Optional[str] = ""
    Type: Optional[str] = ""
    BodyPart: Optional[str] = ""
    Equipment: Optional[str] = ""
    Level: Optional[str] = ""
    Rating: float = Field(..., ge=0.0, le=10.0, description="Workout rating from 0.0 to 10.0")
    RatingDesc: Optional[str] = ""

class PredictResponse(BaseModel):
    exercise_name: str
    model_used: str
    confidence: Optional[float] = None
    difficulty: str
    calories_burned: int
    workout_duration: int
    recommended_sets: int
    recommended_reps: int
    rest_time: int
    primary_muscles: List[str]
    description: str
    safety_tips: List[str]
    recommendation_level: str  # Beginner, Intermediate, or Advanced

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

class WorkoutHistoryResponse(BaseModel):
    id: int
    timestamp: datetime.datetime
    model_used: str
    rating: float
    predicted_exercise: str
    confidence: Optional[float]
    calories_burned: int
    duration_minutes: int
    difficulty: str
    desc: Optional[str]
    body_part: Optional[str]
    equipment: Optional[str]

    class Config:
        from_attributes = True
