from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import joblib
import os
import traceback
import torch.nn as nn
import sys
import shap
import __main__
from explainers import TabularSHAPExplainer

# Import custom ensemble and component classes from the shared utilities module.
try:
    import ml_utils
    sys.modules['ml_utils'] = ml_utils
    from ml_utils import HeartEnsemble, MultiLabelNN
except ImportError:
    print("Warning: ml_utils.py is missing. Expect model loading errors.")

app = Flask(__name__)
CORS(app)

# Injecting classes into __main__ to support legacy pickle loading if necessary.
__main__.MultiLabelNN = MultiLabelNN
__main__.HeartEnsemble = HeartEnsemble
setattr(__main__, "MultiLabelNN", MultiLabelNN)
setattr(__main__, "HeartEnsemble", HeartEnsemble)

# Core clinical target labels
DISEASE_LABELS = ['Hypertension', 'Diabetes', 'CAD', 'Heart_Failure', 'CKD', 'Hyperlipidemia']

# Finalized 16-feature list (aligned with notebook training)
MODEL_FEATURES = [
    'gender', 'anchor_age', 'HbA1c', 'Total_Cholesterol', 'Creatinine', 
    'Glucose', 'Potassium', 'Sodium', 'BUN', 'Heart_Rate', 
    'Systolic_BP', 'Diastolic_BP', 'Mean_BP', 'BUN_Creatinine_Ratio', 
    'Age_Glucose_Load', 'Cardiac_Workload'
]

# Medically accepted standard values used for imputation if data is missing.
CLINICAL_DEFAULTS = {
    'gender': 0,                
    'anchor_age': 50,
    'HbA1c': 5.5,               
    'Total_Cholesterol': 200,   
    'Creatinine': 1.0,          
    'Glucose': 100,             
    'Potassium': 4.0,           
    'Sodium': 140,              
    'BUN': 15,                  
    'Heart_Rate': 75,           
    'Systolic_BP': 120,         
    'Diastolic_BP': 80,         
    'Mean_BP': 93,
    'BUN_Creatinine_Ratio': 13.6, 
    'Age_Glucose_Load': 50.0,      
    'Cardiac_Workload': 90.0   
}

# Initializing the model and SHAP global objects.
MODEL_PATH = os.path.join('models', 'full_ensemble_model.pkl')
ensemble_model = None
shap_explainer = None

try:
    if os.path.exists(MODEL_PATH):
        print(f"Loading pre-trained ensemble from {MODEL_PATH}...")
        ensemble_model = joblib.load(MODEL_PATH)
        print("Model state loaded.")
        
        median_sample = [CLINICAL_DEFAULTS.get(f, 0) for f in MODEL_FEATURES]
        background_summary = np.array([median_sample])
        
        shap_explainer = TabularSHAPExplainer(
            model=ensemble_model,
            background_data=background_summary,
            feature_names=MODEL_FEATURES,
            class_names=DISEASE_LABELS
        )
        print("SHAP explainer ready.")
    else:
        print(f"Critical Error: Model file not found at {MODEL_PATH}")
except Exception as e:
    print(f"Failed to load model resources: {str(e)}")
    traceback.print_exc()

def map_frontend_to_model(data):
    """
    Transforms raw user inputs into the 18-feature vector required by the model.
    Handles unit conversion and clinical feature engineering.
    """
    try:
        age = float(data.get('Age', CLINICAL_DEFAULTS['anchor_age']))
        gender_str = data.get('Gender', 'Male')
        gender = 1 if str(gender_str).lower().startswith('f') else 0

        systolic  = float(data.get('Systolic_BP',  CLINICAL_DEFAULTS['Systolic_BP']))
        diastolic = float(data.get('Diastolic_BP', CLINICAL_DEFAULTS['Diastolic_BP']))
        chol   = float(data.get('Cholesterol', CLINICAL_DEFAULTS['Total_Cholesterol']))
        max_hr = float(data.get('Max_HR',      CLINICAL_DEFAULTS['Heart_Rate']))
        glucose = float(data.get('Glucose', CLINICAL_DEFAULTS['Glucose']))

    except (ValueError, TypeError):
        age, gender = CLINICAL_DEFAULTS['anchor_age'], CLINICAL_DEFAULTS['gender']
        systolic, diastolic = CLINICAL_DEFAULTS['Systolic_BP'], CLINICAL_DEFAULTS['Diastolic_BP']
        chol, max_hr, glucose = 200.0, 75.0, 100.0

    features = CLINICAL_DEFAULTS.copy()
    features.update({
        'anchor_age': age,
        'gender': gender,
        'Systolic_BP': systolic,
        'Diastolic_BP': diastolic,
        'Total_Cholesterol': chol,
        'Heart_Rate': max_hr,
        'Glucose': glucose
    })

    # Mean Arterial Pressure (MAP) calculation
    features['Mean_BP'] = diastolic + (systolic - diastolic) / 3.0

    # Overriding with secondary clinical labs if provided.
    for key in ['HbA1c', 'Creatinine', 'Potassium', 'Sodium', 'BUN']:
        val = data.get(key)
        if val is not None:
            try:
                features[key] = float(val)
            except (ValueError, TypeError):
                pass 

    # Clinical Feature Engineering
    # We only recalculate if the user actually provided BOTH inputs
    if data.get('BUN') is not None and data.get('Creatinine') is not None:
        features['BUN_Creatinine_Ratio'] = features['BUN'] / (features['Creatinine'] + 0.1)
    
    if data.get('Age') is not None and data.get('Glucose') is not None:
        features['Age_Glucose_Load'] = features['anchor_age'] * features['Glucose'] / 100.0
        
    if data.get('Max_HR') is not None and data.get('Systolic_BP') is not None:
        features['Cardiac_Workload'] = features['Heart_Rate'] * features['Systolic_BP'] / 100.0

    feature_vector = [features[col] for col in MODEL_FEATURES]
    return np.array(feature_vector).reshape(1, -1)

@app.route('/predict', methods=['POST'])
def predict():
    """ Main entry point for patient risk analysis. """
    if ensemble_model is None:
        return jsonify({"error": "Service unavailable: Model not loaded"}), 500

    try:
        data = request.get_json()
        
        # Normalizing keys from the Java (Spring Boot) camelCase format.
        parsed_data = {
            'Age': data.get('age', data.get('Age')),
            'Gender': data.get('gender', data.get('Gender')),
            'Systolic_BP': data.get('systolicBp', data.get('Systolic_BP', 120)),
            'Diastolic_BP': data.get('diastolicBp', data.get('Diastolic_BP', 80)),
            'Cholesterol': data.get('chol', data.get('Cholesterol', 200)),
            'Max_HR': data.get('thalach', data.get('Max_HR', 75)),
            'Glucose': data.get('glucose', data.get('Glucose', 100)),
            'HbA1c': data.get('hba1c'),
            'Creatinine': data.get('creatinine'),
            'Potassium': data.get('potassium'),
            'Sodium': data.get('sodium'),
            'BUN': data.get('bun')
        }

        input_features = map_frontend_to_model(parsed_data)
        
        # Executing the ensemble model prediction.
        final_probs = ensemble_model.predict_proba(input_features)
        
        if isinstance(final_probs, list):
             probs_flat = [p[0][1] for p in final_probs]
        elif final_probs.ndim == 2:
             probs_flat = final_probs[0]
        else:
             probs_flat = final_probs

        # Categorizing risk based on internal study thresholds.
        report_list = []
        LOW_THRESHOLD, HIGH_THRESHOLD = 0.35, 0.65
        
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

        xai_data = []
        actionable_advice = []
        
        # Generating SHAP explanations for clinical clinical interpretability.
        if shap_explainer:
            try:
                explanation = shap_explainer.explain(input_features)
                for item in explanation['feature_importances']:
                    xai_data.append({
                        "feature": item['feature'], 
                        "impact": item['impact'],       
                        "value": item['value'],
                        "advice": item['advice']        
                    })
                actionable_advice = explanation['actionable_advice']
            except Exception as e:
                print(f"SHAP engine failure: {e}")

        return jsonify({
            "report": report_list,
            "xaiData": xai_data,
            "advice": actionable_advice 
        })

    except Exception as e:
        print(f"Internal prediction logic error: {str(e)}")
        return jsonify({"error": "Internal processing error"}), 500

@app.route('/api/shap_html_report', methods=['POST'])
def shap_html_report():
    """ Generates exactly the native SHAP Javascript force plots for all 6 diseases directly. """
    if ensemble_model is None or shap_explainer is None:
        return jsonify({"error": "Service unavailable: Model/SHAP not loaded"}), 500

    try:
        data = request.get_json()
        
        parsed_data = {
            'Age': data.get('age', data.get('Age')),
            'Gender': data.get('gender', data.get('Gender')),
            'Systolic_BP': data.get('systolicBp', data.get('Systolic_BP', 120)),
            'Diastolic_BP': data.get('diastolicBp', data.get('Diastolic_BP', 80)),
            'Cholesterol': data.get('chol', data.get('Cholesterol', 200)),
            'Max_HR': data.get('thalach', data.get('Max_HR', 75)),
            'Glucose': data.get('glucose', data.get('Glucose', 100)),
            'HbA1c': data.get('hba1c'),
            'Creatinine': data.get('creatinine'),
            'Calcium': data.get('calcium'),
            'Magnesium': data.get('magnesium'),
            'Potassium': data.get('potassium'),
            'Sodium': data.get('sodium'),
            'BUN': data.get('bun')
        }

        input_features = map_frontend_to_model(parsed_data)
        
        # We need nsamples to be high enough for accuracy, but low enough to compute fast
        shap_vals = shap_explainer.explainer.shap_values(input_features, nsamples=100)

        shap_js = ""
        try:
            shap_js = shap.getjs()
        except Exception as e:
            print(f"DEBUG: shap.getjs() failed: {str(e)}")
            
        # Fallback: Try reading bundle.js directly
        if not shap_js or len(shap_js) < 1000:
            try:
                import os
                pkg_path = os.path.dirname(shap.__file__)
                bundle_path = os.path.join(pkg_path, "resources", "bundle.js")
                if os.path.exists(bundle_path):
                    with open(bundle_path, "r", encoding="utf-8") as f:
                        shap_js = f.read()
                    print(f"DEBUG: Loaded SHAP JS from bundle.js file, length: {len(shap_js)}")
            except Exception as e:
                print(f"DEBUG: Failed to read bundle.js fallback: {str(e)}")

        # CRITICAL: Strip <script> tags if present! shap.getjs() often includes them.
        # This prevents SyntaxError: Unexpected token '<' during variable injection.
        shap_js = shap_js.strip()
        if shap_js.startswith("<script"):
            shap_js = shap_js.split(">", 1)[1]
        if shap_js.endswith("</script>"):
            shap_js = shap_js.rsplit("<", 1)[0]
        shap_js = shap_js.strip()

        print(f"DEBUG: Final SHAP JS length: {len(shap_js)}")
        
        if not shap_js:
            print("WARNING: SHAP JS is empty! Force plots will not render.")

        # Construct HTML with Base64 injection for absolute robustness
        import base64
        encoded_js = base64.b64encode(shap_js.encode('utf-8')).decode('utf-8')
        
        html_template = """<!DOCTYPE html>
<html>
<head>
    <meta charset='utf-8'>
    <title>SHAP Reports</title>
    <script type='text/javascript'>
        (function() {
            try {
                var base64 = "[ENCODED_JS]";
                var binString = atob(base64);
                var bytes = new Uint8Array(binString.length);
                for (var i = 0; i < binString.length; i++) {
                    bytes[i] = binString.charCodeAt(i);
                }
                var bundle = new TextDecoder().decode(bytes);
                
                if (bundle) {
                    var script = document.createElement('script');
                    script.type = 'text/javascript';
                    script.text = bundle;
                    document.head.appendChild(script);
                    console.log("SHAP Bundle injected via Base64, length: " + bundle.length);
                }
            } catch (e) {
                console.error("SHAP Initialization Error:", e);
            }
        })();
    </script>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 20px; background: #ffffff; color: #333; }
        h3 { color: #005f87; margin-top: 40px; margin-bottom: 10px; font-size: 16px; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; }
        .shap-plot-container { margin-bottom: 50px; min-height: 150px; background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #efefef; }
    </style>
</head>
<body>
    <div id='header'>
        <h2 style='color: #005f87;'>Clinical SHAP Analytics Profile</h2>
        <p style='color: #666;'>Interactive breakdown of biomarker contributions to AI predictions. 
        <span style='color: #e53e3e;'>Red</span> increases risk, <span style='color: #3182ce;'>Blue</span> decreases it.</p>
    </div>
"""
        html_content = html_template.replace("[ENCODED_JS]", encoded_js)

        for i, disease in enumerate(DISEASE_LABELS):
            print(f"DEBUG: Processing disease {i}: {disease}")
            # Ensure we have the shap values for this class as a 1D array
            if isinstance(shap_vals, list):
                class_vals = shap_vals[i]
            else:
                # If it's a 3D array [samples, features, classes], index it
                if hasattr(shap_vals, 'ndim') and shap_vals.ndim == 3:
                     class_vals = shap_vals[:, :, i]
                else:
                     class_vals = shap_vals
            
            print(f"DEBUG: Processing disease {i}: {disease}")
            print(f"DEBUG: class_vals type={type(class_vals)}")
            if hasattr(class_vals, 'shape'): print(f"DEBUG: class_vals shape={class_vals.shape}")

            # For a single sample, always reduce to 1D
            if hasattr(class_vals, 'ndim') and class_vals.ndim > 1:
                sv = class_vals[0]
            else:
                sv = class_vals
            
            ev = shap_explainer.explainer.expected_value
            print(f"DEBUG: ev type={type(ev)}")
            
            if isinstance(ev, (list, np.ndarray)):
                # Handle cases where expected_value is a list/array
                try:
                    target_ev = float(ev[i]) if len(ev) > i else float(ev[0])
                except:
                    target_ev = float(np.mean(ev))
            else:
                target_ev = float(ev)
            
            print(f"DEBUG: plotting with target_ev={target_ev}, sv shape={getattr(sv, 'shape', 'N/A')}")
            
            plot = shap.force_plot(target_ev, sv, input_features[0], feature_names=MODEL_FEATURES, matplotlib=False, show=False)
            html_content += f"<div class='shap-plot-container'><h3>Force Plot for predicting: {disease}</h3>"
            html_content += plot.html()
            html_content += "</div>"

        html_content += "</body></html>"
        
        return jsonify({"html": html_content})

    except Exception as e:
        err_msg = f"SHAP Error: {str(e)}\n{traceback.format_exc()}"
        print(err_msg)
        return jsonify({"error": err_msg}), 500

if __name__ == '__main__':
    #In production, this is served via Gunicorn.
    app.run(debug=True, port=5000)
