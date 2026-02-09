import numpy as np
import torch
import joblib

# Check for GPU
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class HeartEnsemble:
    def __init__(self, xgb, tabnet, mlp, meta, scaler):
        self.xgb = xgb
        self.tabnet = tabnet
        self.mlp = mlp
        self.meta = meta
        self.scaler = scaler # CRITICAL: Save the scaler!
        
    def predict(self, X):
        # 1. Scale input if scaler exists
        if hasattr(self, 'scaler') and self.scaler:
            X = self.scaler.transform(X)
            
        # 2. Get base probs
        # XGBoost (Handle list output if MultiOutput)
        xg_raw = self.xgb.predict_proba(X)
        if isinstance(xg_raw, list):
            p1 = np.column_stack([est[:, 1] for est in xg_raw])
        else:
            p1 = xg_raw
            
        # TabNet
        tb_raw = self.tabnet.predict_proba(X)
        if isinstance(tb_raw, list):
            p2 = np.column_stack([est[:, 1] for est in tb_raw])
        elif hasattr(tb_raw, "ndim") and tb_raw.ndim == 3:
            p2 = tb_raw[:, :, 1]
        else:
            p2 = tb_raw
            
        # MLP
        self.mlp.eval()
        with torch.no_grad():
            p3 = self.mlp(torch.tensor(X.astype('float32')).to(device)).cpu().numpy()
        # 3. Stack meta-features
        meta_features = np.hstack([p1, p2, p3])
        
        # 4. Meta-Learner Prediction
        return self.meta.predict(meta_features)
        
    def predict_proba(self, X):
        # 1. Scale input
        if hasattr(self, 'scaler') and self.scaler:
            X = self.scaler.transform(X)
            
        # 2. Get base probs (Copy logic from predict)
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
            p3 = self.mlp(torch.tensor(X.astype('float32')).to(device)).cpu().numpy()
        # 3. Stack
        meta_features = np.hstack([p1, p2, p3])
        
        # 4. Meta-Learner PROBABILITIES
        meta_probs = self.meta.predict_proba(meta_features)
        
        # Handle list output from Meta
        if isinstance(meta_probs, list):
            return np.column_stack([p[:, 1] for p in meta_probs])
        return meta_probs
