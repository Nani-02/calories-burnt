import numpy as np
import pandas as pd
import xgboost as xgb
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

def generate_synthetic_data(num_samples=10000):
    np.random.seed(42)
    # 0 = Female, 1 = Male
    gender = np.random.randint(0, 2, num_samples)
    age = np.random.randint(20, 80, num_samples)
    
    # Men usually taller and heavier on average
    height = np.where(gender == 1, np.random.normal(175, 8, num_samples), np.random.normal(162, 7, num_samples))
    weight = np.where(gender == 1, np.random.normal(80, 10, num_samples), np.random.normal(65, 8, num_samples))
    
    duration = np.random.uniform(5, 60, num_samples) # Exercise duration in minutes
    
    # Heart rate correlates with duration and age (simplistic model)
    resting_heart_rate = np.random.normal(65, 8, num_samples)
    resting_heart_rate = np.clip(resting_heart_rate, 40, 100)
    
    workout_intensity = np.random.randint(1, 11, num_samples) # 1 to 10 scale
    
    heart_rate_effort = duration * np.random.uniform(0.5, 1.5, num_samples) * (workout_intensity / 5.0)
    heart_rate = resting_heart_rate + heart_rate_effort
    heart_rate = np.clip(heart_rate, 80, 200) # Realistically bounded
    
    # Body temp rises with duration and effort
    body_temp = 37.0 + (duration * 0.05) + np.random.normal(0, 0.2, num_samples)
    body_temp = np.clip(body_temp, 37.0, 41.5)
    
    # Calories burnt. Complex relationship.
    # Formula approximation roughly based on standard caloric expenditure metrics
    # Male: [(Age x 0.2017) + (Weight x 0.09036) + (Heart Rate x 0.6309) - 55.0969] x Time / 4.184
    # Female: [(Age x 0.074) - (Weight x 0.05741) + (Heart Rate x 0.4472) - 20.4022] x Time / 4.184
    
    calories = np.zeros(num_samples)
    
    for i in range(num_samples):
        # Base formula modified by resting heart rate and intensity
        intensity_multiplier = 1.0 + (workout_intensity[i] - 5) * 0.1
        fitness_factor = 1.0 - (resting_heart_rate[i] - 65) * 0.005
        
        if gender[i] == 1:
            cal = ((age[i] * 0.2017) + (weight[i] * 0.09036) + (heart_rate[i] * 0.6309) - 55.0969) * duration[i] / 4.184
        else:
            cal = ((age[i] * 0.074) - (weight[i] * 0.05741) + (heart_rate[i] * 0.4472) - 20.4022) * duration[i] / 4.184
        
        cal = cal * intensity_multiplier * fitness_factor
        calories[i] = max(0, cal + np.random.normal(0, 5)) # Add some noise
        
    df = pd.DataFrame({
        'Gender': gender,
        'Age': age,
        'Height': height,
        'Weight': weight,
        'Duration': duration,
        'Heart_Rate': heart_rate,
        'Body_Temp': body_temp,
        'Resting_Heart_Rate': resting_heart_rate,
        'Workout_Intensity': workout_intensity,
        'Calories': calories
    })
    
    return df

if __name__ == "__main__":
    print("Generating synthetic dataset...")
    df = generate_synthetic_data(10000)
    
    X = df.drop(columns=['Calories'])
    y = df['Calories']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training XGBoost Regressor model...")
    model = xgb.XGBRegressor(n_estimators=100, learning_rate=0.1, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"Model Training Completed.\nMAE: {mae:.2f}\nR2 Score: {r2:.4f}")
    
    print("Saving model and preprocessor...")
    joblib.dump(model, "xgb_calories_model.pkl")
    print("Saved as xgb_calories_model.pkl")
