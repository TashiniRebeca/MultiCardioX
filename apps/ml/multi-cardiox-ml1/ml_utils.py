import numpy as np
import torch
import joblib

import torch.nn as nn

# Use GPU if available (for the MLP part of the ensemble), else fallback to CPU.
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class MultiLabelNN(nn.Module):
    """
    Core Neural Network architecture used as a base model in the ensemble.
    Matches the Phase 3 'BCEWithLogitsLoss' design.
    """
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
            nn.Linear(hidden // 2, n_labels)
        )
    def forward(self, x):
        return self.net(x)

class HeartEnsemble:
    """
    Custom Stacking Ensemble that integrates XGBoost, TabNet, and an MLP.
    It takes raw features, scales them, executes base models, and uses a 
    meta-learner for the final multi-label risk prediction.
    """
    def __init__(self, xgb, tabnet, mlp, meta, scaler, thresholds=None):
        self.xgb = xgb
        self.tabnet = tabnet
        self.mlp = mlp
        self.meta = meta
        self.scaler = scaler 
        self.thresholds = thresholds
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        
    def _get_meta_features(self, X):
        # 1. XGBoost
        xg_raw = self.xgb.predict_proba(X)
        p1 = np.column_stack([est[:, 1] for est in xg_raw]) if isinstance(xg_raw, list) else xg_raw
            
        # 2. TabNet
        tb_raw = self.tabnet.predict_proba(X)
        if isinstance(tb_raw, list):
            p2 = np.column_stack([est[:, 1] for est in tb_raw])
        elif hasattr(tb_raw, "ndim") and tb_raw.ndim == 3:
            p2 = tb_raw[:, :, 1]
        else:
            p2 = tb_raw
            
        # 3. Custom MLP (Must use sigmoid for probability stacking!)
        self.mlp.eval()
        with torch.no_grad():
            inputs = torch.tensor(X.astype('float32')).to(self.device)
            p3 = torch.sigmoid(self.mlp(inputs)).cpu().numpy()
            
        return np.hstack([p1, p2, p3])

    def predict(self, X):
        probs = self.predict_proba(X)
        if self.thresholds is not None:
            return (probs > np.array(self.thresholds)).astype(int)
        return (probs > 0.5).astype(int)
        
    def predict_proba(self, X):
        """ Returns clinical risk probabilities rather than binary labels. """
        if hasattr(self, 'scaler') and self.scaler:
            X = self.scaler.transform(X)
            
        meta_features = self._get_meta_features(X)
        
        # The meta-learner (Logistic Regression) handles the final weight distribution.
        meta_probs = self.meta.predict_proba(meta_features)
        
        if isinstance(meta_probs, list):
            return np.column_stack([p[:, 1] for p in meta_probs])
        return meta_probs
