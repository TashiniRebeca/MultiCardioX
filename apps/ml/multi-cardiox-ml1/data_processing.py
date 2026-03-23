import pandas as pd
import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
import torch

def get_target_itemids():
    """
    Returns the list of MIMIC-IV itemIDs for the model.
    Includes Kidney, Diabetes, Electrolytes, Cardiac, Lipids, and Vitals.
    """
    return [
        # Kidney (CKD)
        50912, 51006, # Creatinine, BUN
        
        # Diabetes
        50811, 50931, # Hemoglobin, Glucose
        50852,        # HbA1c (Long-term control)
        
        # Electrolytes (HTN / Heart Failure)
        50971, 50983, # Potassium, Sodium
        50960, 50893, # Magnesium, Calcium (Total)
        51007,        # Uric Acid
        
        # Cardiac Biomarkers (Heart Failure / CAD)
        50963, 50999, # BNP, NT-proBNP (Fluid Overload / HF)
        51002, 51003, # Troponin I, Troponin T (Cardiac Injury)
        50889,        # CRP (Inflammation)
        
        # Lipids (Hyperlipidemia / CAD)
        50907, 50904, # Cholesterol (Total), HDL
        50905, 51000, # LDL (Calculated), Triglycerides
        
        # Vitals (For Frontend Alignment)
        220045,       # Heart Rate
        220181, 220050, 220051 # BP (Mean, Sys, Dias)
    ]

def get_vital_itemids():
    """
    Returns just the Vital Signs ItemIDs for chartevents filtering.
    """
    return [
        220045, # Heart Rate
        220181, # Mean BP
        220050, # Sys BP
        220051  # Dias BP
    ]

def pivot_labs(extracted_labs_list):
    """
    Concatenates and pivots the extracted lab chunks.
    Returns a Wide-Format DataFrame (one row per hadm_id).
    """
    if not extracted_labs_list:
        print("Error: No labs extracted!")
        return pd.DataFrame()
    
    print("Concatenating labs...")
    final_labs = pd.concat(extracted_labs_list, ignore_index=True)
    
    print("Pivoting data to create Patient-Feature Matrix...")
    # This converts Long Format (Item-Value) to Wide Format (Columns=ItemIDs)
    final_labs_wide = final_labs.pivot_table(
        index='hadm_id', 
        columns='itemid', 
        values='valuenum', 
        aggfunc='mean' # Average if multiple measurements exist
    ).reset_index()
    
    # Fill missing columns for features we WANT but might be missing (like Heart Rate). This ensures the model structure is consistent even if data is missing
    targets = get_target_itemids()
    for req_id in targets:
        if req_id not in final_labs_wide.columns:
            final_labs_wide[req_id] = np.nan # Will be imputed later
            
    print(f"Success! Pivoted shape: {final_labs_wide.shape}")
    return final_labs_wide

class HeartEnsemble:
    """
    A class that represents an ensemble model for heart disease prediction and 
    has methods for getting meta features, predicting probabilities, and making predictions.
    """
    def __init__(self, xgb, tabnet, mlp, meta, scaler, thresholds=None):
        self.xgb = xgb
        self.tabnet = tabnet
        self.mlp = mlp
        self.meta = meta
        self.scaler = scaler      
        self.thresholds = thresholds 
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

    def _get_meta_features(self, X):
        if hasattr(self, 'scaler') and self.scaler:
            X = self.scaler.transform(X)
            
        xg_raw = self.xgb.predict_proba(X)
        if isinstance(xg_raw, list):
            p1 = np.column_stack([est[:, 1] for est in xg_raw])
        else:
            p1 = xg_raw
            
        tb_raw = self.tabnet.predict_proba(X)
        if isinstance(tb_raw, list):
            p2 = np.column_stack([est[:, 1] for est in tb_raw])
        elif hasattr(tb_raw, "ndim") and tb_raw.ndim == 3:
            p2 = tb_raw[:, :, 1]
        else:
            p2 = tb_raw
            
        self.mlp.eval()
        with torch.no_grad():
            inputs = torch.tensor(X.astype('float32')).to(self.device)
            p3 = torch.sigmoid(self.mlp(inputs)).cpu().numpy()
            
        return np.hstack([p1, p2, p3])

    def predict_proba(self, X):
        meta_features = self._get_meta_features(X)
        meta_probs = self.meta.predict_proba(meta_features)
        
        if isinstance(meta_probs, list):
            return np.column_stack([p[:, 1] for p in meta_probs])
        return meta_probs

    def predict(self, X):
        probs = self.predict_proba(X)
        
        if self.thresholds is not None:
             preds = (probs > np.array(self.thresholds)).astype(int)
        else:
             preds = (probs > 0.5).astype(int)
             
        return preds