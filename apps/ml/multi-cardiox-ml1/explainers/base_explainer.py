import numpy as np
import torch

class BaseExplainer:
    def __init__(self, model, feature_names=None, class_names=None):
        """
        Base class for explainers.
        """
        self.model = model
        self.feature_names = feature_names
        self.class_names = class_names
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    def prepare_inputs(self, data):
        """
        Prepares inputs for the model. For tabular data, this might just check dimensions.
        """
        return data
