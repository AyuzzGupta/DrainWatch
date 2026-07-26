import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

def main():
    print("Loading data...")
    # Get absolute paths assuming script runs from drainwatch folder or model folder
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_path = os.path.join(base_dir, 'data', 'flood_risk_dataset_india.csv')
    
    df = pd.read_csv(data_path)
    
    # Features required
    feature_cols = [
        'Rainfall (mm)', 'Temperature (°C)', 'Humidity (%)', 
        'River Discharge (m³/s)', 'Water Level (m)', 'Elevation (m)', 
        'Land Cover', 'Soil Type', 'Population Density', 
        'Infrastructure', 'Historical Floods'
    ]
    
    X = df[feature_cols].copy()
    y_raw = df['Flood Occurred']
    
    # Encode categorical columns
    categorical_cols = ['Land Cover', 'Soil Type', 'Infrastructure']
    label_encoders = {}
    
    print("Encoding categorical variables...")
    for col in categorical_cols:
        le = LabelEncoder()
        # Convert to string just in case there are mixed types, especially for Infrastructure if it's numeric
        X[col] = le.fit_transform(X[col].astype(str))
        label_encoders[col] = le
        
    print("Training model...")
    # We train on y_raw (0/1) directly since RandomForest handles binary classification well
    X_train, X_test, y_train, y_test = train_test_split(X, y_raw, test_size=0.2, random_state=42)
    
    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X_train, y_train)
    
    # Evaluate
    y_pred = rf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Accuracy: {acc:.4f}")
    print("Classification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save the model and encoders
    model_dir = os.path.join(base_dir, 'model')
    os.makedirs(model_dir, exist_ok=True)
    
    joblib.dump(rf, os.path.join(model_dir, 'flood_model.pkl'))
    joblib.dump(label_encoders, os.path.join(model_dir, 'label_encoders.pkl'))
    
    # Save feature names for reference in API
    joblib.dump(feature_cols, os.path.join(model_dir, 'feature_cols.pkl'))
    
    print("Model and encoders saved successfully in drainwatch/model/")

if __name__ == "__main__":
    main()
