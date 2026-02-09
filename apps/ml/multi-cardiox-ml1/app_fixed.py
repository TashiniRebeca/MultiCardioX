from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
import joblib
import os

app = Flask(__name__)
CORS(app)

# Disease labels (consistent across both models)
DISEASE_LABELS = ['Hypertension', 'Diabetes', 'CAD', 'Heart_Failure', 'CKD', 'Hyperlipidemia']

# ============================================================================
# OPTION 1: Simple 6-Feature Model (Matches Frontend)
# ============================================================================

# Load simple model (if exists)
SIMPLE_MODEL_PATH = 'models/simple_6feature_model.pkl'
SIMPLE_SCALER_PATH = 'models/simple_6feature_scaler.pkl'

simple_model = None
simple_scaler = None

if os.path.exists(SIMPLE_MODEL_PATH) and os.path.exists(SIMPLE_SCALER_PATH):
    try:
        simple_model = joblib.load(SIMPLE_MODEL_PATH)
        simple_scaler = joblib.load(SIMPLE_SCALER_PATH)
        print("✅ Loaded simple 6-feature model")
    except Exception as e:
        print(f"⚠️  Could not load simple model: {e}")

@app.route('/predict_simple', methods=['POST'])
def predict_simple():
    """
    Endpoint for 6-feature model (matches frontend exactly)
    
    Expected JSON:
    {
        "age": 45,
        "gender": "Male",  # or "Female"
        "trestbps": 120,   # Resting BP
        "chol": 200,       # Cholesterol
        "thalach": 150,    # Max Heart Rate
        "fbs": "True"      # or "False" - Blood Sugar > 120
    }
    """
    try:
        if simple_model is None:
            return jsonify({
                "error": "Simple model not loaded. Please train the model first using train_simple_model.py"
            }), 500
        
        data = request.get_json()
        print(f"📥 Received data: {data}")
        
        # Extract and convert features
        features = [
            int(data.get('age', 0)),
            1 if data.get('gender', '').lower() == 'male' else 0,
            int(data.get('trestbps', 0)),
            int(data.get('chol', 0)),
            int(data.get('thalach', 0)),
            1 if str(data.get('fbs', '')).lower() == 'true' else 0
        ]
        
        # Convert to numpy array and scale
        input_array = np.array(features).reshape(1, -1)
        input_scaled = simple_scaler.transform(input_array)
        
        print(f"🔢 Input features: {features}")
        
        # Get predictions and probabilities
        predictions = simple_model.predict(input_scaled)[0]
        
        # Try to get probabilities (some models support this)
        try:
            # For MultiOutput, we need to get probabilities from each estimator
            probabilities = []
            for estimator in simple_model.estimators_:
                prob = estimator.predict_proba(input_scaled)[0]
                # Get probability of class 1 (disease present)
                probabilities.append(prob[1] if len(prob) > 1 else prob[0])
            probabilities = np.array(probabilities)
        except:
            # If probabilities not available, use predictions as scores
            probabilities = predictions.astype(float)
        
        # Build response
        results = []
        for i, disease in enumerate(DISEASE_LABELS):
            prob = float(probabilities[i])
            pred = int(predictions[i])
            
            # Determine risk level
            if prob > 0.7:
                risk_level = "High Risk"
            elif prob > 0.4:
                risk_level = "Medium Risk"
            else:
                risk_level = "Low Risk"
            
            results.append({
                "disease": disease,
                "prediction": "Positive" if pred == 1 else "Negative",
                "probability": f"{prob * 100:.1f}%",
                "risk_level": risk_level
            })
        
        return jsonify({
            "status": "success",
            "model_type": "Simple 6-Feature Model",
            "detailed_report": results
        })
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ============================================================================
# OPTION 2: Full 13-Feature Model
# ============================================================================

# Load full models (your existing ensemble)
MODEL_DIR = 'models'
XGB_PATH = os.path.join(MODEL_DIR, 'xgb_base.pkl')
MLP_PATH = os.path.join(MODEL_DIR, 'mlp_base.pkl')
META_PATH = os.path.join(MODEL_DIR, 'final_meta_model-3.pkl')

xgb_model = None
mlp_model = None
meta_learner = None

# Try to load existing models
if all(os.path.exists(p) for p in [XGB_PATH, MLP_PATH, META_PATH]):
    try:
        xgb_model = joblib.load(XGB_PATH)
        mlp_model = joblib.load(MLP_PATH)
        meta_learner = joblib.load(META_PATH)
        print("✅ Loaded full 13-feature ensemble model")
    except Exception as e:
        print(f"⚠️  Could not load full model: {e}")

@app.route('/predict_full', methods=['POST'])
def predict_full():
    """
    Endpoint for 13-feature model (requires all classic heart disease features)
    
    Expected JSON:
    {
        "age": 45,
        "sex": 1,           # 1=Male, 0=Female
        "cp": 2,            # Chest pain type (0-3)
        "trestbps": 120,    # Resting blood pressure
        "chol": 200,        # Cholesterol
        "fbs": 1,           # Fasting blood sugar > 120 (1=True, 0=False)
        "restecg": 0,       # Resting ECG results (0-2)
        "thalach": 150,     # Max heart rate
        "exang": 0,         # Exercise induced angina (1=Yes, 0=No)
        "oldpeak": 1.5,     # ST depression
        "slope": 1,         # Slope of peak exercise ST (0-2)
        "ca": 0,            # Number of major vessels (0-3)
        "thal": 2           # Thalassemia (0-3)
    }
    """
    try:
        if xgb_model is None or mlp_model is None or meta_learner is None:
            return jsonify({
                "error": "Full model not loaded. Check if all model files exist."
            }), 500
        
        data = request.get_json()
        print(f"📥 Received full data: {data}")
        
        # Extract all 13 features in correct order
        features = [
            float(data.get('age', 0)),
            float(data.get('sex', 0)),
            float(data.get('cp', 0)),
            float(data.get('trestbps', 0)),
            float(data.get('chol', 0)),
            float(data.get('fbs', 0)),
            float(data.get('restecg', 0)),
            float(data.get('thalach', 0)),
            float(data.get('exang', 0)),
            float(data.get('oldpeak', 0)),
            float(data.get('slope', 0)),
            float(data.get('ca', 0)),
            float(data.get('thal', 0))
        ]
        
        input_array = np.array(features).reshape(1, -1)
        print(f"🔢 Input shape: {input_array.shape}")
        
        # Get base model predictions
        xgb_pred = xgb_model.predict_proba(input_array)[:, 1]
        mlp_pred = mlp_model.predict_proba(input_array)[:, 1]
        
        # Stack predictions for meta-learner
        meta_features = np.column_stack([xgb_pred, mlp_pred])
        
        # Final prediction
        final_pred = meta_learner.predict(meta_features)[0]
        final_prob = meta_learner.predict_proba(meta_features)[0][1]
        
        # Build response
        risk_level = "High Risk" if final_prob > 0.7 else "Medium Risk" if final_prob > 0.4 else "Low Risk"
        
        return jsonify({
            "status": "success",
            "model_type": "Full 13-Feature Ensemble",
            "prediction": "Positive" if final_pred == 1 else "Negative",
            "probability": f"{final_prob * 100:.1f}%",
            "risk_level": risk_level
        })
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ============================================================================
# General Routes
# ============================================================================

@app.route('/', methods=['GET'])
def home():
    return """
    <h1>✅ Multi-Disease AI API</h1>
    <h2>Available Endpoints:</h2>
    <ul>
        <li><b>/predict_simple</b> - 6-feature model (matches current frontend)</li>
        <li><b>/predict_full</b> - 13-feature model (requires all features)</li>
    </ul>
    """

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "running",
        "simple_model_loaded": simple_model is not None,
        "full_model_loaded": all([xgb_model, mlp_model, meta_learner])
    })


if __name__ == '__main__':
    print("🚀 Starting Multi-Disease AI Server")
    print(f"   Simple model: {'✅ Loaded' if simple_model else '❌ Not loaded'}")
    print(f"   Full model: {'✅ Loaded' if xgb_model else '❌ Not loaded'}")
    app.run(port=5000, debug=True)
