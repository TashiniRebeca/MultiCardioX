import numpy as np
import pandas as pd
import random
from sklearn.datasets import make_classification
from sklearn.neighbors import NearestNeighbors

def create_dataset(n_sample=1000):
    '''
    Generates a synthetic imbalance multi-label dataset for testing purposes.
    Simulates clinical scenarios where some diseases are much rarer than others.
    '''
    X, y = make_classification(n_classes=5, class_sep=2,
                               weights=[0.1, 0.025, 0.205, 0.008, 0.9], n_informative=3, n_redundant=1, flip_y=0,
                               n_features=10, n_clusters_per_class=1, n_samples=1000, random_state=10)
    y = pd.get_dummies(y, prefix='class')
    return pd.DataFrame(X), y

def get_tail_label(df):
    """
    Identifies labels that are in the 'tail' (minority) of the distribution.
    Uses Mean Imbalance Ratio (MIR) calculations.
    """
    columns = df.columns
    n = len(columns)
    irpl = np.zeros(n)
    for column in range(n):
        irpl[column] = df[columns[column]].value_counts()[1]
    irpl = max(irpl) / irpl
    mir = np.average(irpl)
    tail_label = []
    for i in range(n):
        if irpl[i] > mir:
            tail_label.append(columns[i])
    return tail_label

def get_index(df):
    """ Finds indices for all rows belonging to minority classes. """
    tail_labels = get_tail_label(df)
    index = set()
    for tail_label in tail_labels:
        sub_index = set(df[df[tail_label] == 1].index)
        index = index.union(sub_index)
    return list(index)

def get_minority_instace(X, y):
    """ Slices the dataset to return only the minority samples. """
    index = get_index(y)
    X_sub = X[X.index.isin(index)].reset_index(drop=True)
    y_sub = y[y.index.isin(index)].reset_index(drop=True)
    return X_sub, y_sub

def nearest_neighbour(X):
    """ Standard Euclidean K-NN implementation for synthetic generation. """
    arr = np.asarray(X, dtype=float)
    nbs = NearestNeighbors(n_neighbors=5, metric='euclidean', algorithm='kd_tree').fit(arr)
    euclidean, indices = nbs.kneighbors(arr)
    return indices

def MLSMOTE(X, y, n_sample, target_label=None):
    """
    Multi-Label Synthetic Minority Over-sampling Technique.
    Generates new samples by interpolating between existing minority instances 
    and their neighbors, adjusting the multiple labels accordingly.
    """
    X = X.reset_index(drop=True).astype(float)
    y = y.reset_index(drop=True)
    X_np = X.to_numpy(dtype=float)

    if target_label is None: return X, y
    
    y_col_idx = y.columns.get_loc(target_label)
    minority_indices = list(np.where(y.to_numpy()[:, y_col_idx] == 1)[0])
        
    if len(minority_indices) == 0: return X, y
    indices2 = nearest_neighbour(X)
    new_X = np.zeros((n_sample, X.shape[1]))
    target = np.zeros((n_sample, y.shape[1]))
    
    for i in range(n_sample):
        reference = random.choice(minority_indices)
        neighbour = int(random.choice(indices2[reference, 1:]))
        all_point = indices2[reference]
        
        nn_df = y.iloc[all_point]
        ser = nn_df.sum(axis=0, skipna=True)
        
        # Keep Natural Comorbidities which do not isolate the labels.
        target_labels = np.array([1 if val > 2 else 0 for val in ser])
        target_labels[y_col_idx] = 1 # Guarantee target disease is 1
             
        target[i] = target_labels
        
        ratio = random.random()
        gap = X_np[reference] - X_np[neighbour]
        new_X[i] = X_np[reference] + ratio * gap
        
    return pd.concat([X, pd.DataFrame(new_X, columns=X.columns)], axis=0).reset_index(drop=True), \
           pd.concat([y, pd.DataFrame(target, columns=y.columns)], axis=0).reset_index(drop=True)

def balanced_multilabel_resampling(X, y, target_count=None):
    """
    Resample a multilabel dataset to balance the class distribution using MLSMOTE technique. 
    If target_count is not specified, it defaults to the mean count of the positive samples across all labels.
    """
    if target_count is None:
        target_count = int(y.sum().mean())
        
    X_df = X.reset_index(drop=True).copy()
    y_df = y.reset_index(drop=True).copy()
    
    class_counts = y_df.sum()
    for col in y_df.columns:
        deficit = int(target_count - class_counts[col])
        if deficit <= 0: continue
        
        print(f"Generating {deficit} soft-synthetic samples for {col}...")
        X_df, y_df = MLSMOTE(X_df, y_df, n_sample=deficit, target_label=col)
        
    print("Soft MLSMOTE Applied successfully!")
    return X_df, y_df