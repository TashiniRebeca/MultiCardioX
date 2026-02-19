from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
import joblib
import pickle
import os
import shap
import torch
import torch.nn as nn
from pytorch_tabnet.tab_model import TabNetClassifier
import sys
import __main__
from explainers import TabularSHAPExplainer

# --- 1. SETUP DEPENDENCIES ---
# Ensure ml_utils is available for pickle loading
try:
    import ml_utils
    sys.modules['ml_utils'] = ml_utils
    from ml_utils import HeartEnsemble
except ImportError:
    print("Warning: ml_utils.py not found. Model loading might fail.")

app = Flask(__name__)
CORS(app)

# --- 2. DEFINE CLASSES (For safety, though now in ml_utils) ---
class MultiLabelNN(nn.Module):
    def __init__(self, input_dim, hidden=256, dropout=0.4, n_labels=6):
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

# Inject into __main__ just in case
__main__.MultiLabelNN = MultiLabelNN
setattr(__main__, "MultiLabelNN", MultiLabelNN)

# --- 3. CONFIGURATION & DEFAULTS ---
DISEASE_LABELS = ['Hypertension', 'Diabetes', 'CAD', 'Heart_Failure', 'CKD', 'Hyperlipidemia']

# The 18 features expected by the trained model (Order matters!)
MODEL_FEATURES = [
    'gender', 'anchor_age', 'HbA1c', 'Calcium', 'Total_Cholesterol', 
    'Creatinine', 'Glucose', 'Magnesium', 'Potassium', 'Sodium', 'BUN', 
    'Heart_Rate', 'Systolic_BP', 'Diastolic_BP', 'Mean_BP', 
    'BUN_Creatinine_Ratio', 'Age_Glucose_Load', 'Cardiac_Workload'
]

# Clinical Defaults for missing data (Standard normal values)
CLINICAL_DEFAULTS = {
    'gender': 0,                # Male
    'anchor_age': 50,
    'HbA1c': 5.5,               # %
    'Calcium': 9.5,             # mg/dL
    'Total_Cholesterol': 200,   # mg/dL
    'Creatinine': 1.0,          # mg/dL
    'Glucose': 100,             # mg/dL
    'Magnesium': 2.0,           # mg/dL
    'Potassium': 4.0,           # mEq/L
    'Sodium': 140,              # mEq/L
    'BUN': 15,                  # mg/dL
    'Heart_Rate': 75,           # bpm
    'Systolic_BP': 120,         # mmHg
    'Diastolic_BP': 80,         # mmHg
    'Mean_BP': 93               # mmHg ((120 + 2*80)/3)
}

# --- 4. LOAD MODEL ---
MODEL_PATH = os.path.join('models', 'full_ensemble_model.pkl')
ensemble_model = None
shap_explainer = None

try:
    if os.path.exists(MODEL_PATH):
        print(f"Loading model from {MODEL_PATH}...")
        # Use joblib as that's how it was saved
        ensemble_model = joblib.load(MODEL_PATH)
        print("✅ Model loaded successfully!")
        
        # Initialize SHAP Explainer
        print("Initializing SHAP Explainer...")
        # Create synthetic background data (N=20) based on defaults + noise
        # This approximates the "average" patient to compare against
        background_data = []
        for _ in range(20):
            sample = []
            for feat in MODEL_FEATURES:
                base_val = CLINICAL_DEFAULTS.get(feat, 0)
                # Add 10% random noise
                noise = np.random.normal(0, 0.1 * base_val) if base_val != 0 else 0
                sample.append(base_val + noise)
            background_data.append(sample)
        background_data = np.array(background_data)
        
        # Optimize background data using K-Means (Summarize to 5 centroids)
        # This drastically speeds up KernelExplainer
        background_summary = shap.kmeans(background_data, 5)
        
        shap_explainer = TabularSHAPExplainer(
            model=ensemble_model,
            background_data=background_summary,
            feature_names=MODEL_FEATURES,
            class_names=DISEASE_LABELS
        )
        print("✅ SHAP Explainer initialized using K-Means summary!")
        
    else:
        print(f"❌ Error: Model file not found at {MODEL_PATH}")
except Exception as e:
    print(f"❌ Error loading model: {str(e)}")
    import traceback
    traceback.print_exc()

# --- 5. HELPER FUNCTIONS ---
def map_frontend_to_model(data):
    """
    Maps 6 frontend features to the 18 model features using defaults.
    """
    # 1. Parse Input
    try:
        # Check if data is nested under 'features' (list) or direct dict
        if 'features' in data and isinstance(data['features'], list):
            # This is the OLD format, we likely won't see this with the new frontend logic
            # But handling just in case of raw API testing
            raw_list = data['features']
            # Map loosely: Age, Gender, CP, BP, Chol, FBS...
            # This is risky, better to assume dict input from new frontend
            print("Warning: Received raw list input. Defaults might be inaccurate.")
            # Basic mapping if list length < 18
            age = float(raw_list[0]) if len(raw_list) > 0 else 50
            gender = float(raw_list[1]) if len(raw_list) > 1 else 0
            # ... skipping list logic for now, favoring dict input
            
        
        # Dictionary Parsing (Frontend Vitals Form)
        # "Age": "45"
        age = float(data.get('Age', CLINICAL_DEFAULTS['anchor_age']))
        
        gender_str = data.get('Gender', 'Male')
        gender = 1 if str(gender_str).lower().startswith('f') else 0
        
        rest_bp = float(data.get('Resting BP', CLINICAL_DEFAULTS['Systolic_BP']))
        chol = float(data.get('Cholesterol', CLINICAL_DEFAULTS['Total_Cholesterol']))
        max_hr = float(data.get('Max HR', CLINICAL_DEFAULTS['Heart_Rate']))
        
        sugar_str = data.get('Blood Sugar > 120?', 'No')
        glucose = 150 if str(sugar_str).lower().startswith('y') else 90
        
    except ValueError as e:
        print(f"Input parsing error: {e}")
        # Fallback to defaults
        age = CLINICAL_DEFAULTS['anchor_age']
        gender = CLINICAL_DEFAULTS['gender']
        rest_bp = CLINICAL_DEFAULTS['Systolic_BP']
        chol = CLINICAL_DEFAULTS['Total_Cholesterol']
        max_hr = CLINICAL_DEFAULTS['Heart_Rate']
        glucose = CLINICAL_DEFAULTS['Glucose']

    # 2. Build Feature Dictionary with Defaults
    features = CLINICAL_DEFAULTS.copy()
    
    # Update with actual values
    features['anchor_age'] = age
    features['gender'] = gender
    features['Systolic_BP'] = rest_bp
    features['Total_Cholesterol'] = chol
    features['Heart_Rate'] = max_hr
    features['Glucose'] = glucose
    
    # Calculate Mean BP approximation (MAP ~= DP + 1/3(SP - DP))
    # Using default Diastolic since we don't have it
    diastolic = features['Diastolic_BP']
    features['Mean_BP'] = diastolic + (rest_bp - diastolic) / 3.0

    # 3. Calculate Derived Interaction Features
    # BUN_Creatinine_Ratio
    features['BUN_Creatinine_Ratio'] = features['BUN'] / (features['Creatinine'] + 0.1)
    
    # Age_Glucose_Load
    features['Age_Glucose_Load'] = features['anchor_age'] * features['Glucose']
    
    # Cardiac_Workload
    features['Cardiac_Workload'] = features['Heart_Rate'] * features['Systolic_BP']

    # 4. Convert to Ordered Array
    feature_vector = [features[col] for col in MODEL_FEATURES]
    return np.array(feature_vector).reshape(1, -1)

@app.route('/predict', methods=['POST'])
def predict():
    if ensemble_model is None:
        return jsonify({"error": "Model not loaded"}), 500

    try:
        data = request.get_json()
        print(f"DEBUG: Received data: {data}")

        # 1. Map Input (Handle both Java and Frontend formats)
        # Try Java keys first (matching PredictionRequest.java)
        parsed_data = {}
        parsed_data['Age'] = data.get('age', data.get('Age'))
        parsed_data['Gender'] = data.get('gender', data.get('Gender'))
        parsed_data['Resting BP'] = data.get('trestbps', data.get('Resting BP'))
        parsed_data['Cholesterol'] = data.get('chol', data.get('Cholesterol'))
        parsed_data['Max HR'] = data.get('thalach', data.get('Max HR'))
        
        # Handle FBS (Boolean or String)
        fbs_val = data.get('fbs', data.get('Blood Sugar > 120?'))
        parsed_data['Blood Sugar > 120?'] = "Yes" if str(fbs_val).lower() in ['true', '1', 'yes'] else "No"

        input_features = map_frontend_to_model(parsed_data)
        
        # 2. Predict
        final_probs = ensemble_model.predict_proba(input_features)
        
        if isinstance(final_probs, list):
             probs_flat = [p[0][1] for p in final_probs]
        elif final_probs.ndim == 2:
             probs_flat = final_probs[0]
        else:
             probs_flat = final_probs

        # 3. Format Results for Java Backend (PredictionResponse.java)
        # Java expects: { "report": [ { "disease": "...", "risk_level": "...", "probability": ... } ], "xaiData": [] }
        
        report_list = []
        
        LOW_THRESHOLD = 0.35
        HIGH_THRESHOLD = 0.65
        
        for i, label in enumerate(DISEASE_LABELS):
            prob_val = float(probs_flat[i])
            
            if prob_val > HIGH_THRESHOLD:
                risk_level = "High Risk"
            elif prob_val > LOW_THRESHOLD:
                risk_level = "Medium Risk"
            else:
                risk_level = "Low Risk"
            
            report_list.append({
                "disease": label,
                "risk_level": risk_level,
                "probability": prob_val
            })

        # XAI Placeholder (Java expects this field)
        xai_data = []
        actionable_advice = []
        
        if shap_explainer:
            try:
                explanation = shap_explainer.explain(input_features)
                # Map explanation to the format expected by frontend/Java
                # The 'feature_importances' list from explainer contains: {feature, value, shap_value, description}
                # We can use this directly or adapt it.
                
                # Java expects: [{"feature": "Name", "impact": 0.12}, ...]
                # We can add 'description' (advice) to this if the frontend supports it, 
                # or send a separate 'advice' list.
                
                # Let's populate xaiData with the standard structure
                for item in explanation['feature_importances']:
                    xai_data.append({
                        "feature": item['feature'], 
                        "impact": item['shap_value'],
                        "value": item['value'],
                        "advice": item['description'] # Sending advice here
                    })
                
                actionable_advice = explanation['actionable_advice']
                
            except Exception as e:
                print(f"Error generating SHAP explanation: {e}")
                import traceback
                traceback.print_exc()

        return jsonify({
            "report": report_list,
            "xaiData": xai_data,
            "advice": actionable_advice # Explicit separate advice list
        })

    except Exception as e:
        print(f"Error during prediction: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
