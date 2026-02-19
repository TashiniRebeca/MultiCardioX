import shap
import numpy as np
import pandas as pd
from .base_explainer import BaseExplainer

class TabularSHAPExplainer(BaseExplainer):
    def __init__(self, model, background_data, feature_names, class_names):
        """
        Shap explainer for tabular data.
        """
        super().__init__(model, feature_names, class_names)
        self.background_data = background_data
        
        # Initialize KernelExplainer with the model's predict_proba function and background data
        # We use a summary of the background data to speed up computation if it's large
        self.explainer = shap.KernelExplainer(self.model.predict_proba, self.background_data)

    def generate_advice(self, feature_name, value, shap_value):
        """
        Generates actionable advice based on the feature and its contribution to risk.
        Only generates advice if the feature increases risk (positive shap value).
        """
        if shap_value <= 0:
            return None

        advice_map = {
            'HbA1c': "Your HbA1c levels are contributing to higher risk. Consider reducing sugar intake and monitoring blood sugar levels.",
            'Glucose': "Elevated glucose levels are a risk factor. A low-glycemic diet and regular exercise can help.",
            'Total_Cholesterol': "Cholesterol levels are high. Limit saturated fats and increase fiber intake.",
            'Systolic_BP': "Systolic blood pressure is contributing to risk. Reduce sodium intake and manage stress.",
            'Diastolic_BP': "Diastolic blood pressure is a factor. Regular cardiovascular exercise is recommended.",
            'Heart_Rate': "Resting heart rate usage indicates risk. Consult a doctor about cardiovascular fitness.",
            'BUN': "BUN levels suggest check-up on kidney function and hydration.",
            'Creatinine': "Creatinine levels are a factor. Ensure potential kidney health monitoring.",
            'Sodium': "Sodium levels contribute to risk. Monitor salt intake."
        }
        
        return advice_map.get(feature_name, f"The feature '{feature_name}' is contributing to the risk. Consult a healthcare provider.")

    def explain(self, data):
        """
        Generates SHAP explanation for a single instance.
        """
        # Calculate SHAP values
        # Calculate SHAP values with reduced samples (nsamples=100) to prevent OOM/Timeouts
        shap_values = self.explainer.shap_values(data, nsamples=100)
        
        # Handle different return types from shap_values (list of arrays for multiclass, or single array)
        if isinstance(shap_values, list):
            # For multi-class, we might get a list of arrays. 
            # We need to decide which class to explain. 
            # For now, let's explain the predicted class or the 'highest risk' class.
            # Assuming the model returns probabilities, we can find the max prob index.
            probs = self.model.predict_proba(data)
            predicted_class_idx = np.argmax(probs, axis=1)[0]
            shap_values_for_class = shap_values[predicted_class_idx]
        else:
            shap_values_for_class = shap_values

        # It returns (n_samples, n_features), we want the first sample
        instance_shap_values = shap_values_for_class[0]
        expected_value = self.explainer.expected_value
        
        # Handle expected_value being a list/array or scalar
        if hasattr(expected_value, '__iter__') or (isinstance(expected_value, np.ndarray) and expected_value.ndim > 0):
            try:
                if len(expected_value) > predicted_class_idx:
                    expected_value = expected_value[predicted_class_idx]
                else:
                    expected_value = expected_value[0]
            except:
                pass # Keep as is if indexing fails



        # Create explanation data structure
        feature_importance = []
        actionable_advice = []

        for i, feature_name in enumerate(self.feature_names):
            try:
                shap_val = float(instance_shap_values[i])
            except (TypeError, ValueError):
                # If it's an array with multiple elements (unexpected), take mean or first
                val = instance_shap_values[i]
                shap_val = float(val[0]) if hasattr(val, '__getitem__') and len(val) > 0 else 0.0

            feature_val = data[0][i] # Assuming data is (1, n_features)
            
            # Advice

            advice = self.generate_advice(feature_name, feature_val, shap_val)
            if advice:
                actionable_advice.append(advice)

            feature_importance.append({
                "feature": feature_name,
                "value": float(feature_val),
                "impact": float(shap_val), # MATCHES Java 'impact'
                "advice": advice if advice else "Contributes to lower risk" if shap_val < 0 else "Neutral" # MATCHES Java 'advice'
            })

        # Sort by absolute shap value magnitude (importance)
        feature_importance.sort(key=lambda x: abs(x['impact']), reverse=True)

        # safe float conversion
        try:
            base_val = float(expected_value)
        except (TypeError, ValueError):
             if hasattr(expected_value, 'item') and (getattr(expected_value, 'ndim', 1) == 0 or getattr(expected_value, 'size', 1) == 1):
                 base_val = expected_value.item()
             elif hasattr(expected_value, 'mean'):
                 base_val = float(expected_value.mean())
             else:
                 base_val = 0.0

        return {
            "shap_values": instance_shap_values.tolist(),
            "base_value": base_val,
            "feature_importances": feature_importance,
            "actionable_advice": list(set(actionable_advice)) # Deduplicate
        }
