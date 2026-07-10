import os
from dotenv import load_dotenv

# Load .env file from one level up (backend/.env)
dotenv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(dotenv_path)

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///../database/fitness.db")
MODELS_DIR = os.getenv("MODELS_DIR", "../models")
PORT = int(os.getenv("PORT", 8000))
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

# Standardized exercise catalog database details for rich UI cards
EXERCISE_CATALOG = {
    "Arnold press": {
        "difficulty": "Intermediate",
        "calories_per_30_min": 180,
        "recommended_duration": 12,  # minutes
        "sets": 4,
        "reps": 10,
        "rest_seconds": 90,
        "primary_muscles": ["Shoulders (deltoids)", "Triceps"],
        "description": "The Arnold press is a variation of the traditional shoulder press named after Arnold Schwarzenegger. It involves a wrist rotation during the lift, which targets all three parts of the deltoids (anterior, lateral, and posterior).",
        "safety_tips": [
            "Maintain a tight core and straight back; do not arch your lower back.",
            "Perform the rotation smoothly during the press phase, not as a separate motion.",
            "Use a weight you can control through the entire range of motion."
        ]
    },
    "Decline bar press sit-up": {
        "difficulty": "Intermediate",
        "calories_per_30_min": 140,
        "recommended_duration": 10,
        "sets": 3,
        "reps": 12,
        "rest_seconds": 60,
        "primary_muscles": ["Rectus Abdominis (abs)", "Obliques", "Shoulders"],
        "description": "A decline bar press sit-up is a core-focused workout that combines a weighted sit-up on a decline bench with an active shoulder press at the top of the movement. It enhances core strength, shoulder endurance, and overall stability.",
        "safety_tips": [
            "Avoid raising yourself using momentum; engage your core muscles intentionally.",
            "Keep the bar directly over your shoulders at the top position.",
            "Control your descent to avoid back irritation."
        ]
    },
    "Dumbbell step-up": {
        "difficulty": "Beginner",
        "calories_per_30_min": 240,
        "recommended_duration": 15,
        "sets": 3,
        "reps": 12,  # per leg
        "rest_seconds": 75,
        "primary_muscles": ["Quadriceps", "Glutes", "Hamstrings"],
        "description": "The dumbbell step-up is a unilateral leg training exercise that builds strength, improves balance, and addresses muscle imbalances. It heavily recruits the quads and glutes to elevate the body onto a platform.",
        "safety_tips": [
            "Drive through your front heel, rather than pushing off with the back foot.",
            "Keep your chest upright and dumbbells steady at your sides.",
            "Ensure the stepping surface is stable and at an appropriate height."
        ]
    },
    "Seated Cable Rows": {
        "difficulty": "Beginner",
        "calories_per_30_min": 200,
        "recommended_duration": 12,
        "sets": 4,
        "reps": 12,
        "rest_seconds": 90,
        "primary_muscles": ["Latissimus Dorsi (lats)", "Rhomboids", "Middle Back", "Biceps"],
        "description": "The seated cable row is a fundamental pulling exercise that targets the upper and middle back. It promotes posture correction, back thickness, and shoulder blade retraction.",
        "safety_tips": [
            "Do not lean back excessively or swing your torso to pull the weight.",
            "Keep your shoulders depressed and pull with your elbows, contracting your shoulder blades.",
            "Maintain a slight bend in your knees to support your lower back."
        ]
    },
    "Seated rear delt fly": {
        "difficulty": "Beginner",
        "calories_per_30_min": 130,
        "recommended_duration": 10,
        "sets": 3,
        "reps": 15,
        "rest_seconds": 60,
        "primary_muscles": ["Rear Deltoids", "Upper Back", "Trapezius"],
        "description": "The seated rear delt fly is an isolation movement designed to target the back portion of the shoulder muscles. It is crucial for restoring shoulder balance and offseting desk-posture rounding.",
        "safety_tips": [
            "Avoid using heavy weights that force you to shrug or use momentum.",
            "Keep your wrists straight and lead the movement with your elbows.",
            "Maintain a flat back position while leaning forward from the hips."
        ]
    }
}
