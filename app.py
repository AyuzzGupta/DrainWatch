from flask import Flask, request, jsonify, render_template
import pandas as pd
import numpy as np
import joblib
import os

app = Flask(__name__)

# Load model and encoders
base_dir = os.path.dirname(os.path.abspath(__file__))
model_dir = os.path.join(base_dir, 'model')
data_dir = os.path.join(base_dir, 'data')

# Try loading, but handle if it doesn't exist yet (useful for initial run before training)
try:
    rf_model = joblib.load(os.path.join(model_dir, 'flood_model.pkl'))
    label_encoders = joblib.load(os.path.join(model_dir, 'label_encoders.pkl'))
    feature_cols = joblib.load(os.path.join(model_dir, 'feature_cols.pkl'))
    print("Model loaded successfully.")
except FileNotFoundError:
    rf_model = None
    label_encoders = None
    feature_cols = None
    print("Model files not found. Ensure train_model.py is run first.")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    if not rf_model:
        return jsonify({"error": "Model not trained yet."}), 500
        
    try:
        data = request.json
        
        # Build input dataframe
        input_data = {}
        for col in feature_cols:
            val = data.get(col)
            # Handle categorical columns
            if col in label_encoders:
                # Transform using the encoder, handling unknown classes gracefully if possible
                try:
                    val_encoded = label_encoders[col].transform([str(val)])[0]
                    input_data[col] = val_encoded
                except ValueError:
                    # If unseen label, just use 0 (or some default)
                    input_data[col] = 0
            else:
                input_data[col] = float(val) if val is not None else 0.0
                
        df_input = pd.DataFrame([input_data])
        
        # Predict probability of class 1 (Flood Occurred)
        prob = rf_model.predict_proba(df_input)[0][1]
        
        # Determine risk level based on thresholds
        if prob < 0.4:
            risk_level = "LOW"
            message = "Drain conditions appear stable. Continue routine monitoring. No immediate action required."
        elif prob <= 0.7:
            risk_level = "MEDIUM"
            message = "Moderate flood risk detected. Recommend increased monitoring frequency and drain inspection within 24 hours."
        else:
            risk_level = "HIGH"
            message = "⚠️ HIGH RISK — Significant flood probability detected. Immediate drain inspection and pre-emptive clearance recommended. Alert municipal authorities."
            
        return jsonify({
            "risk_level": risk_level,
            "probability": float(prob),
            "message": message
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/stats', methods=['GET'])
def get_stats():
    # Return basic stats for homepage counters
    return jsonify({
        "data_points": "10,000+",
        "accuracy": "85%+"
    })

@app.route('/rainfall', methods=['GET'])
def get_rainfall():
    try:
        # Load rainfall data
        rainfall_path = os.path.join(data_dir, 'rainfall_in_india_1901-2015.csv')
        df = pd.read_csv(rainfall_path)
        
        # Filter for UTTAR PRADESH
        df_up = df[df['SUBDIVISION'] == 'UTTAR PRADESH']
        
        # Calculate monthly averages
        months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
        avg_rainfall = df_up[months].mean().to_dict()
        
        return jsonify(avg_rainfall)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
