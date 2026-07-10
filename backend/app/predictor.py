import os
import pickle
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from app.config import MODELS_DIR, EXERCISE_CATALOG

# Globals to store loaded model components
MODELS = {}
SCALER = None
LABEL_ENCODER = None
FEATURE_COLUMNS = None

MODEL_FEATURE_NAMES = [
    'Rating',
    'Desc_The cable seated row is a popular exercise to train the muscles of the upper back, including the lats (latissimus dorsi), traps, rhomboids, and rear deltoids, using a cable stack. It also targets the biceps to a lesser degree. The cable row can work well in a variety of rep-ranges, but is most popular in muscle-building workouts or as an accessory movement for strength workouts.',
    'Desc_The decline bar press sit-up is a weighted core exercise targeting the abdominal muscles, particularly the lower abs. It also challenges the shoulders and upper back to move the weight. Weighted sit-up variations are usually performed for moderate to high reps, such as 8-12 reps per set or more, as part of the core-focused portion of a workout.',
    'Desc_The dumbbell step-up is a great exercise for building lower-body strength and power. It targets all the same muscles as bodyweight step-ups, such as the quads, glutes, and hamstrings, but allows for greater muscular overload.',
    'Desc_The seated rear delt fly is an upper-body exercise that targets the real deltoid of the shoulder. By performing the movement seated, it eliminates momentum from the rest of the body. This movement is usually performed for moderate to high reps, such as 8-12 reps per set or more, as part of the upper-body or shoulder-focused portion of a workout.',
    'BodyPart_Middle Back',
    'BodyPart_Quadriceps',
    'BodyPart_Shoulders',
    'Equipment_Cable',
    'Equipment_Dumbbell'
]

# Map XGBoost predictions [0..4] to label encoder index [16, 124, 156, 336, 351]
XGB_CLASS_MAP = {0: 16, 1: 124, 2: 156, 3: 336, 4: 351}

def load_all_models():
    """Loads all models and preprocessors into memory."""
    global MODELS, SCALER, LABEL_ENCODER, FEATURE_COLUMNS
    
    # Resolve absolute path to models directory relative to backend/app/
    base_dir = os.path.dirname(os.path.dirname(__file__))
    resolved_models_dir = os.path.abspath(os.path.join(base_dir, MODELS_DIR))
    
    print(f"Loading pickle files from: {resolved_models_dir}")
    
    # Load feature columns
    fc_path = os.path.join(resolved_models_dir, "feature_columns.pkl")
    with open(fc_path, "rb") as f:
        FEATURE_COLUMNS = pickle.load(f)
    print("Loaded feature_columns.pkl successfully.")
    
    # Load scaler
    scaler_path = os.path.join(resolved_models_dir, "scaler.pkl")
    SCALER = joblib.load(scaler_path)
    print("Loaded scaler.pkl successfully.")
    
    # Load label encoder
    le_path = os.path.join(resolved_models_dir, "label_encoder.pkl")
    LABEL_ENCODER = joblib.load(le_path)
    print("Loaded label_encoder.pkl successfully.")
    
    # Load classifiers
    model_files = {
        "random_forest": "random_forest.pkl",
        "svm": "svm.pkl",
        "knn": "knn.pkl",
        "mlp": "mlp.pkl",
        "xgboost": "xgboost.pkl"
    }
    
    for key, filename in model_files.items():
        path = os.path.join(resolved_models_dir, filename)
        if os.path.exists(path):
            MODELS[key] = joblib.load(path)
            print(f"Loaded classifier '{key}' successfully from {filename}.")
        else:
            print(f"WARNING: Classifier file not found: {path}")

def get_loaded_models_info():
    """Returns list of loaded models and standard feature columns."""
    return {
        "models": list(MODELS.keys()),
        "feature_columns": FEATURE_COLUMNS
    }

def preprocess_features(raw_input: Dict[str, Any]) -> pd.DataFrame:
    """Preprocesses a raw dictionary of user features into the 10-feature model format."""
    # 1. Scale Rating
    rating = float(raw_input.get("Rating", 8.5))
    try:
        scaled_rating = SCALER.transform([[rating]])[0][0]
    except Exception:
        # Fallback if scaling fails
        scaled_rating = (rating - 8.56) / np.sqrt(0.0664)
        
    # 2. Build dictionary of 10 features
    features = {name: 0.0 for name in MODEL_FEATURE_NAMES}
    features["Rating"] = scaled_rating
    
    desc_val = str(raw_input.get("Desc", "")).lower()
    body_part_val = str(raw_input.get("BodyPart", ""))
    equipment_val = str(raw_input.get("Equipment", ""))
    
    # Substring matching for Desc
    if "seated row" in desc_val or "cable seated row" in desc_val:
        features[MODEL_FEATURE_NAMES[1]] = 1.0
    elif "decline bar" in desc_val or "decline press" in desc_val:
        features[MODEL_FEATURE_NAMES[2]] = 1.0
    elif "step-up" in desc_val or "dumbbell step-up" in desc_val:
        features[MODEL_FEATURE_NAMES[3]] = 1.0
    elif "rear delt fly" in desc_val or "seated rear delt" in desc_val:
        features[MODEL_FEATURE_NAMES[4]] = 1.0
        
    # Match BodyPart
    bp_col = f"BodyPart_{body_part_val}"
    if bp_col in features:
        features[bp_col] = 1.0
        
    # Match Equipment
    eq_col = f"Equipment_{equipment_val}"
    if eq_col in features:
        features[eq_col] = 1.0
        
    # Return as DataFrame with correct columns order
    return pd.DataFrame([features], columns=MODEL_FEATURE_NAMES)

def predict_exercise(model_name: str, raw_input: Dict[str, Any]) -> Tuple[Dict[str, Any], float]:
    """
    Predicts the exercise name and returns its catalog details + confidence score.
    """
    if model_name not in MODELS:
        raise ValueError(f"Model '{model_name}' is not loaded.")
        
    model = MODELS[model_name]
    df_features = preprocess_features(raw_input)
    
    # Run prediction
    pred = model.predict(df_features)[0]
    
    # Map index if XGBoost
    if model_name == "xgboost":
        # XGBoost predicts classes in [0..4]
        class_idx = XGB_CLASS_MAP.get(int(pred), int(pred))
    else:
        class_idx = int(pred)
        
    # Look up name in Label Encoder
    exercise_name = LABEL_ENCODER.classes_[class_idx]
    
    # Resolve confidence score if supported
    confidence = None
    if hasattr(model, "predict_proba"):
        try:
            proba = model.predict_proba(df_features)[0]
            # If xgboost, classes are [0, 1, 2, 3, 4]
            # If others, classes are [16, 124, 156, 336, 351]
            predicted_label_index = np.where(model.classes_ == pred)[0][0]
            confidence = float(proba[predicted_label_index]) * 100.0
        except Exception:
            confidence = None
            
    # Lookup in catalog, fallback to generic if not found
    catalog_info = EXERCISE_CATALOG.get(exercise_name, {
        "difficulty": raw_input.get("Level", "Intermediate"),
        "calories_per_30_min": 150,
        "recommended_duration": 15,
        "sets": 3,
        "reps": 10,
        "rest_seconds": 60,
        "primary_muscles": [raw_input.get("BodyPart", "General Muscles")],
        "description": f"A standard workout focusing on training your {raw_input.get('BodyPart', 'muscles')} using {raw_input.get('Equipment', 'gym equipment')}.",
        "safety_tips": [
            "Maintain correct posture throughout the exercise.",
            "Breathe steadily, exhaling on exertion.",
            "Stop immediately if you experience sharp pain."
        ]
    })
    
    return catalog_info, confidence, exercise_name
