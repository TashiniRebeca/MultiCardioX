import shap
import numpy as np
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
            # Core lab markers
            'HbA1c': "Your HbA1c levels are contributing to higher risk. Consider reducing sugar intake and monitoring blood sugar levels regularly.",
            'Glucose': "Elevated glucose levels are a risk factor. A low-glycemic diet and regular exercise can help manage blood sugar.",
            'Total_Cholesterol': "Cholesterol levels are high. Limit saturated fats, increase fiber intake, and consider a lipid panel follow-up.",
            'Creatinine': "Creatinine levels are elevated, suggesting reduced kidney function. Ensure adequate hydration and monitor kidney health.",
            'BUN': "Elevated BUN levels suggest impaired kidney function or dehydration. Increase water intake and consult a nephrologist.",
            'Sodium': "Abnormal sodium levels contribute to cardiovascular risk. Monitor salt intake and maintain proper hydration.",
            'Calcium': "Abnormal calcium levels can affect heart rhythm and bone health. Consult a doctor to assess parathyroid and vitamin D status.",
            'Magnesium': "Low magnesium is associated with arrhythmias and hypertension. Consider magnesium-rich foods like nuts, seeds, and leafy greens.",
            'Potassium': "Abnormal potassium levels can disrupt heart rhythm. Avoid excessive potassium supplements or depletion from diuretics without medical guidance.",
            # Vitals
            'Systolic_BP': "Systolic blood pressure is elevated. Reduce sodium intake, manage stress, and consider antihypertensive therapy if persistent.",
            'Diastolic_BP': "Elevated diastolic blood pressure is a factor. Regular cardiovascular exercise and stress reduction are recommended.",
            'Mean_BP': "Mean arterial pressure is elevated, indicating sustained cardiovascular strain. A comprehensive BP management plan is advised.",
            'Heart_Rate': "Resting heart rate indicates cardiovascular stress. Consult a doctor about heart rate management and cardiovascular fitness.",
            # Demographics
            'anchor_age': "Age is a non-modifiable risk factor. Focus on managing controllable risk factors such as diet, exercise, and blood pressure.",
            'gender': "Biological sex influences cardiovascular risk profiles. Ensure gender-specific screening guidelines are followed.",
            # Derived interaction features
            'BUN_Creatinine_Ratio': "An elevated BUN-to-Creatinine ratio suggests dehydration or pre-renal kidney stress. Increase fluid intake and monitor kidney function.",
            'Age_Glucose_Load': "The combined effect of age and glucose levels is increasing your risk. Prioritize blood sugar control, especially as you age.",
            'Cardiac_Workload': "High cardiac workload (heart rate × systolic BP) puts strain on the heart. Managing both blood pressure and heart rate is critical."
        }
        
        return advice_map.get(feature_name, f"The feature '{feature_name}' is contributing to the risk. Consult a healthcare provider.")

    def explain(self, data):
        """
        Generates SHAP explanation for a single instance.
        """
        # Calculate SHAP values with reduced samples (nsamples=100) to prevent OOM/Timeouts
        shap_values = self.explainer.shap_values(data, nsamples=100)
        
        # Handle different return types from shap_values
        # 1. List of arrays (one per class, shape: [samples, features])
        # 2. 3D array (shape: [samples, features, classes])
        
        probs = self.model.predict_proba(data)
        # HeartEnsemble.predict_proba returns (n_samples, n_classes)
        predicted_class_idx = np.argmax(probs, axis=1)[0]
        
        if isinstance(shap_values, list):
            shap_values_for_class = shap_values[predicted_class_idx]
        elif hasattr(shap_values, 'ndim') and shap_values.ndim == 3:
            # Shift from [samples, features, classes] to [samples, features]
            shap_values_for_class = shap_values[:, :, predicted_class_idx]
        else:
            shap_values_for_class = shap_values

        # It returns (n_samples, n_features), we want the first sample
        if hasattr(shap_values_for_class, 'ndim') and shap_values_for_class.ndim > 1:
            instance_shap_values = shap_values_for_class[0]
        else:
            instance_shap_values = shap_values_for_class
            
        expected_value = self.explainer.expected_value
        
        # Handle expected_value being a list/array or scalar
        if isinstance(expected_value, (list, np.ndarray)):
            try:
                if len(expected_value) > predicted_class_idx:
                    expected_value = expected_value[predicted_class_idx]
                else:
                    expected_value = expected_value[0]
            except:
                pass 

        # Create explanation data structure
        feature_importance = []
        actionable_advice = []

        for i, feature_name in enumerate(self.feature_names):
            try:
                # Ensure we get a scalar
                val = instance_shap_values[i]
                shap_val = float(val) if not hasattr(val, '__len__') else float(val[0])
            except (TypeError, ValueError):
                shap_val = 0.0

            feature_val = data[0][i] # Assuming data is (1, n_features)
            
            advice = self.generate_advice(feature_name, feature_val, shap_val)
            if advice:
                actionable_advice.append(advice)

            feature_importance.append({
                "feature": feature_name,
                "value": float(feature_val),
                "impact": float(shap_val),
                "advice": advice if advice else "Contributes to lower risk" if shap_val < 0 else "Neutral"
            })

        # Sort by absolute shap value magnitude (importance)
        feature_importance.sort(key=lambda x: abs(x['impact']), reverse=True)

        # safe float conversion for base_val
        try:
            if isinstance(expected_value, (list, np.ndarray)):
                 base_val = float(expected_value[0]) if len(expected_value) > 0 else 0.0
            else:
                 base_val = float(expected_value)
        except:
            base_val = 0.0

        return {
            "shap_values": instance_shap_values.tolist() if hasattr(instance_shap_values, 'tolist') else list(instance_shap_values),
            "base_value": base_val,
            "feature_importances": feature_importance,
            "actionable_advice": list(set(actionable_advice)) # Deduplicate
        }
