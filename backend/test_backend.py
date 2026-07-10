import os
import sys

# Add backend directory to sys.path so we can import app
sys.path.append(os.path.dirname(__file__))

from app.predictor import load_all_models, predict_exercise, get_loaded_models_info

def test_inference():
    print("Testing model loading...")
    load_all_models()
    
    info = get_loaded_models_info()
    print("Loaded Models:", info["models"])
    print("Feature Columns:", info["feature_columns"])
    
    test_input = {
        "Rating": 8.5,
        "Desc": "The dumbbell step-up is a great exercise for building lower-body strength",
        "BodyPart": "Quadriceps",
        "Equipment": "Dumbbell"
      }
      
    print("\nRunning test predictions on all loaded models:")
    for model_name in info["models"]:
        try:
            catalog_info, confidence, exercise_name = predict_exercise(model_name, test_input)
            print(f"- {model_name}: Predicted '{exercise_name}' with confidence: {confidence}% (Difficulty: {catalog_info['difficulty']})")
        except Exception as e:
            print(f"❌ Error predicting with {model_name}: {e}")

if __name__ == "__main__":
    test_inference()
