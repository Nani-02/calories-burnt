from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(title="Calories Burnt Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],    
    allow_headers=["*"],
)

# Load the trained model
MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "xgb_calories_model.pkl")
try:
    model = joblib.load(MODEL_PATH)
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

class PredictionRequest(BaseModel):
    Gender: int # 0 for Female, 1 for Male
    Age: int
    Height: float
    Weight: float
    Duration: float
    Heart_Rate: float
    Body_Temp: float
    Resting_Heart_Rate: float
    Workout_Intensity: int

@app.post("/predict")
def predict_calories(req: PredictionRequest):
    if not model:
        return {"error": "Model not loaded properly on the server."}
    
    # Needs to match training feature names exactly
    data = pd.DataFrame([{
        'Gender': req.Gender,
        'Age': req.Age,
        'Height': req.Height,
        'Weight': req.Weight,
        'Duration': req.Duration,
        'Heart_Rate': req.Heart_Rate,
        'Body_Temp': req.Body_Temp,
        'Resting_Heart_Rate': req.Resting_Heart_Rate,
        'Workout_Intensity': req.Workout_Intensity
    }])
    
    prediction = model.predict(data)[0]
    
    return {"calories_burnt": max(0.0, float(prediction))}

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Calories Burnt Prediction backend is running."}
