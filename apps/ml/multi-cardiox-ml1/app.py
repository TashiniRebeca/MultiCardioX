from flask import Flask, request, jsonify
import pandas as pd
import pickle
import os

# Initialize Flask
app = Flask(__name__)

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

        # --- PREDICTION LOGIC ---
        if model:
            # 1. REAL AI PREDICTION (Once model is ready)
            # We need to convert JSON to the exact format your model expects (DataFrame or Array)
            # Example:
            # features = pd.DataFrame([data])
            # prediction = model.predict(features)[0]

            # Placeholder for now until we map your specific columns:
            prediction = "High Risk"
            confidence = "92% (Model Loaded)"
        else:
            # 2. DUMMY LOGIC (To test connection if model is missing)
            risk_score = 0
            # Simple logic: Age > 50 or High BP increases risk
            if int(data.get('age', 0)) > 50: risk_score += 1
            if int(data.get('trestbps', 0)) > 140: risk_score += 1

            prediction = "High Risk" if risk_score > 0 else "Low Risk"
            confidence = "Test Mode (No Model)"

        # Send result back
        return jsonify({
            "prediction": prediction,
            "confidence": confidence,
            "status": "success"
        })

    except Exception as e:
        print("Error:", e)
        return jsonify({"error": str(e), "status": "error"})


if __name__ == '__main__':
    print("🚀 Starting Python AI Server on port 5000...")
    app.run(port=5000, debug=True)