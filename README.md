# DrainWatch — Urban Flood Risk Monitoring System

DrainWatch is an AI-powered full-stack web application designed to predict urban drain overflow before it happens. Built for the 1M1B Green Skills & Applied AI Internship.

## Features
- **Real-Time Map**: Leaflet.js map with simulated urban drain markers indicating low/medium/high risk.
- **Predictive ML Model**: Scikit-Learn Random Forest Classifier that predicts flood risk based on meteorological and civic parameters.
- **Data Insights**: Visualized historical rainfall trends (using real UP data from 1901-2015) and risk distribution using Chart.js.
- **Sustainable UI**: Custom dark olive, warm cream, and muted amber theme built purely in CSS. No heavy frameworks.

## Setup Instructions

1. **Navigate to project directory**:
   ```bash
   cd drainwatch
   ```

2. **Create and activate a virtual environment** (optional but recommended):
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Train the Model**:
   Ensure `flood_risk_dataset_india.csv` and `rainfall_in_india_1901-2015.csv` are inside `data/` folder.
   ```bash
   python model/train_model.py
   ```

5. **Run the Server**:
   ```bash
   python app.py
   ```

6. **View the Application**:
   Open a web browser and go to `http://127.0.0.1:5001/`.

## Architecture
- **Backend**: Python, Flask, Pandas, Joblib
- **Machine Learning**: Scikit-Learn
- **Frontend**: HTML5, CSS3, Vanilla JS, Chart.js, Leaflet.js
