from flask import Flask, request, jsonify
import numpy as np
import pickle
import os
import shap
import torch
import torch.nn as nn
import __main__
import pandas as pd
import pickle
import os
import pandas as pd
import pickle
import os

# Initialize Flask
app = Flask(__name__)

# --- 1. DEFINE THE CLASS (Blueprint) ---
class MultiLabelNN(nn.Module):
    def __init__(self, input_dim, hidden=256, dropout=0.4, n_labels=5):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, hidden),
            nn.BatchNorm1d(hidden),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden, hidden // 2),
            nn.BatchNorm1d(hidden // 2),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden // 2, n_labels),
            nn.Sigmoid()
        )

    def forward(self, x):
        return self.net(x)


# Fix Pickle Namespace Issue
setattr(__main__, "MultiLabelNN", MultiLabelNN)

# --- 2. LOAD MODEL ---
MODEL_PATH = os.path.join('models', 'multi_cardiox_stacking_model.pkl')
ensemble = None

# IMPORTANT: DEFINE YOUR DISEASE LABELS HERE IN THE EXACT ORDER USED IN TRAINING
# Look at your y_train.columns in the notebook to be sure!
DISEASE_LABELS = [
    'Acute Myocardial Infarction (Heart Attack)',
       'Chronic Ischemic Heart Disease (CAD)', 'Heart Failure',
       'Atrial Fibrillation / Flutter', 'Hypertension', 'Diabetes Mellitus',
       'Chronic Kidney Disease (CKD)', 'Hypertensive Heart Disease',
       'Cardiomyopathy', 'Angina Pectoris'
]

FEATURE_NAMES = [
    "Age", "Gender", "Chest Pain", "Resting BP", "Cholesterol",
    "Fasting BS", "Max HR", "Exercise Angina",
    "Rest ECG", "Oldpeak", "Slope", "CA", "Thal", # The Defaults
    "CP_0", "CP_1", "CP_2", "CP_3", "RestECG_0", "RestECG_1", "RestECG_2" # The One-Hot Padding
]

if os.path.exists(MODEL_PATH):
    with open(MODEL_PATH, 'rb') as f:
        ensemble = pickle.load(f)
    print(f"✅ Ensemble loaded. Predicting for: {DISEASE_LABELS}")
else:
    print(f"❌ Error: Model not found at {MODEL_PATH}")


@app.route('/', methods=['GET'])
def home():
    return "<h1>✅ Python Multi-Disease AI is Running!</h1>"

# --- CONFIGURATION ---
MODEL_PATH = os.path.join('models', 'random_forest_model.pkl')  # Change name to match your file

# Global variable for the model
model = None


def load_model():
    global model
    try:
        # Check if model exists
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, 'rb') as f:
                model = pickle.load(f)
            print(f"✅ Model loaded successfully from {MODEL_PATH}")
        else:
            print(f"⚠️ Warning: Model not found at {MODEL_PATH}. Using Dummy Logic for testing.")
    except Exception as e:
        print(f"❌ Error loading model: {e}")


# Load model on startup
load_model()


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        print("📥 Received Data:", data)

        if ensemble:
            scaler = ensemble['scaler']
            tabnet = ensemble['tabnet']
            xgb = ensemble['xgb']
            nn_model = ensemble['nn']
            meta_learner = ensemble['meta_learner']

            # --- STEP 1: PREPARE FEATURES (Fixing the 13 vs 20 crash) ---
            # We pad with zeros to match the One-Hot Encoding used during training
            features = [
                # The 8 Inputs from React
                int(data['age']),
                1 if data['gender'] == 'Male' else 0,
                int(data['cp_value']),
                int(data['trestbps']),
                int(data['chol']),
                1 if data['fbs'] == 'True' else 0,
                int(data['thalach']),
                1 if data['exang'] == 'Yes' else 0,

                # Default values for missing medical columns (Standard 13 features)
                0,  # restecg
                0.0,  # oldpeak
                1,  # slope
                0,  # ca
                2,  # thal

                # EXTRA PADDING for One-Hot Encoding (To reach 20 features)
                0, 0, 0, 0, 0, 0, 0
            ]

            # Convert to numpy array
            input_data = np.array([features])

            # Scale Data
            data_scaled = scaler.transform(input_data)

            # --- STEP 2: GET BASE MODEL PREDICTIONS ---

            # TabNet
            tabnet_prob = np.array([p[:, 1] for p in tabnet.predict_proba(data_scaled)]).T

            # XGBoost
            xgb_prob = np.array([est.predict_proba(data_scaled)[:, 1] for est in xgb.estimators_]).T

            # Neural Network
            nn_model.eval()
            with torch.no_grad():
                inputs = torch.FloatTensor(data_scaled)
                nn_prob = nn_model(inputs).numpy()

            # Stack them
            X_stack = np.hstack([tabnet_prob, xgb_prob, nn_prob])

            # --- STEP 3: FINAL MULTI-LABEL PREDICTION ---
            # This returns a LIST of probability arrays (one for each disease)
            all_probs = meta_learner.predict_proba(X_stack)

            results = []
            highest_risk_index = 0
            highest_risk_val = -1

            # Loop through each disease and calculate risk
            for i, disease_name in enumerate(DISEASE_LABELS):
                # Check if we have predictions for this label
                if i < len(all_probs):
                    # Get probability of "Positive" (Class 1)
                    prob = all_probs[i][0][1]
                    risk_percentage = round(prob * 100, 2)
                    if prob > highest_risk_val:
                        highest_risk_val = prob
                        highest_risk_index = i

                    # Determine Risk Level
                    risk = "High Risk" if prob > 0.75 else "Medium Risk" if prob > 0.4 else "Low Risk"
                    results.append({"disease": disease_name, "risk_level": risk, "probability": f"{round(prob * 100, 1)}%"})

            # Send the detailed list back to React
            response = {
                "status": "success",
                "prediction_type": "Multi-Label",
                "detailed_report": results
            }

            try:
                # Get the specific XGBoost estimator for the main disease
                explainer_model = xgb.estimators_[highest_risk_index]

                # Create Explainer (TreeExplainer is fast)
                explainer = shap.TreeExplainer(explainer_model)
                shap_values = explainer.shap_values(data_scaled)

                # If shap returns a list (for binary class), take the "Positive" class (index 1) or just the array
                # XGBoost usually returns raw margin values.

                # Zip values with feature names
                # We only care about the top 8 inputs (the real data), not the padding
                real_feature_count = 8
                explanation_list = []

                for j in range(real_feature_count):
                    # Simple heuristic: Value * SHAP roughly equals contribution
                    explanation_list.append({
                        "feature": FEATURE_NAMES[j],
                        "impact": float(shap_values[0][j])  # Convert to float for JSON
                    })

                # Sort by absolute impact (biggest drivers first)
                explanation_list.sort(key=lambda x: abs(x['impact']), reverse=True)

            except Exception as shap_error:
                print(f"SHAP Error: {shap_error}")
                explanation_list = []

            return jsonify({
                "status": "success",
                "detailed_report": results,
                "shap_data": explanation_list  # ✅ Sending SHAP to Frontend
            })

        else:
            response = {"status": "error", "message": "Model not loaded"}

        return jsonify(response)

    except Exception as e:
        print("Error:", e)
        return jsonify({"error": str(e)})


# if __name__ == '__main__':
#     try:
#         print("🚀 Starting Multi-Disease AI Server on Port 5001")
#         app.run(port=5001, debug=True)
#         # --- PREDICTION LOGIC ---
#         if model:
#             # 1. REAL AI PREDICTION (Once model is ready)
#             # We need to convert JSON to the exact format your model expects (DataFrame or Array)
#             # Example:
#             # features = pd.DataFrame([data])
#             # prediction = model.predict(features)[0]
#
#             # Placeholder for now until we map your specific columns:
#             prediction = "High Risk"
#             confidence = "92% (Model Loaded)"
#         else:
#             # 2. DUMMY LOGIC (To test connection if model is missing)
#             risk_score = 0
#             # Simple logic: Age > 50 or High BP increases risk
#             if int(data.get('age', 0)) > 50: risk_score += 1
#             if int(data.get('trestbps', 0)) > 140: risk_score += 1
#
#             prediction = "High Risk" if risk_score > 0 else "Low Risk"
#             confidence = "Test Mode (No Model)"
#
#         # Send result back
#         return jsonify({
#             "prediction": prediction,
#             "confidence": confidence,
#             "status": "success"
#         })
#
#     except Exception as e:
#         print("Error:", e)
#         return jsonify({"error": str(e), "status": "error"})


if __name__ == '__main__':
    print("🚀 Starting Python AI Server on port 5000...")
    app.run(port=5000, debug=True)
    app.run(port=5000, debug=True)
