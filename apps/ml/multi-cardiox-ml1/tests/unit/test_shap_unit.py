import numpy as np
import pandas as pd
from explainers.shap_explainer import TabularSHAPExplainer

# Mock Model
class MockModel:
    def predict_proba(self, data):
        # Return random probabilities for 6 classes
        return np.random.rand(data.shape[0], 6)

def test_shap_explainer():
    """Test the SHAP explainer generates explanations with correct JSON keys."""
    print("Testing SHAP Explainer...")
    
    feature_names = ['HbA1c', 'Glucose', 'Total_Cholesterol', 'Systolic_BP']
    class_names = ['Disease1', 'Disease2']
    
    # Mock background data (10 samples, 4 features)
    background_data = np.random.rand(10, 4)
    
    model = MockModel()
    explainer = TabularSHAPExplainer(model, background_data, feature_names, class_names)
    
    # Test Data 
    data = np.random.rand(1, 4)
    
    try:
        explanation = explainer.explain(data)
        print("Explanation generated successfully!")
        print("Feature Importances:", explanation['feature_importances'][:2])
        print("Actionable Advice:", explanation['actionable_advice'])
        
        # Check if advice is generated for 'high' shap values
        # We can't strictly control shap values here without a real model, but we can check if the structure is correct.
        assert 'feature_importances' in explanation
        assert 'actionable_advice' in explanation
        
        if len(explanation['feature_importances']) > 0:
            first = explanation['feature_importances'][0]
            assert 'impact' in first, "Key Mismatch: Expected 'impact', found something else."
            assert 'advice' in first, "Key Mismatch: Expected 'advice', found something else."
            print("JSON Keys ('impact', 'advice') are CORRECT!")

    except Exception as e:
        print(f"Error during explanation: {e}")
        raise e

if __name__ == "__main__":
    test_shap_explainer()
