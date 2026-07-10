from sqlalchemy import Column, Integer, String, Float, DateTime, Text
import datetime
from app.database import Base

class WorkoutHistory(Base):
    __tablename__ = "workout_history"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    model_used = Column(String(50), nullable=False)
    rating = Column(Float, nullable=False)
    predicted_exercise = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=True)  # Will hold percentage e.g., 95.5
    calories_burned = Column(Integer, nullable=False)
    duration_minutes = Column(Integer, nullable=False)
    difficulty = Column(String(20), nullable=False)
    
    # Raw feature fields entered by the user
    desc = Column(Text, nullable=True)
    body_part = Column(String(50), nullable=True)
    equipment = Column(String(50), nullable=True)
