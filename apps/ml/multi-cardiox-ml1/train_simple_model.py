"""
Sample Data Loader for Heart Disease Dataset
This will download and prepare data for training the 6-feature model
"""
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.multioutput import MultiOutputClassifier
import joblib
import os

def download_sample_data():
    """
    Download UCI Heart Disease dataset as example
    """
    # UCI Heart Disease Dataset URL
    url = "https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data"
    
    # Column names for the dataset
    columns = [
        'age', 'sex', 'cp', 'trestbps', 'chol', 'fbs', 'restecg',
        'thalach', 'exang', 'oldpeak', 'slope', 'ca', 'thal', 'target'
    ]
    
    try:
        # Load data
        df = pd.read_csv(url, names=columns, na_values='?')
        
        # Drop rows with missing values
        df = df.dropna()
        
        print(f"✅ Loaded {len(df)} samples from UCI Heart Disease Dataset")
        return df
    except Exception as e:
        print(f"❌ Could not download data: {e}")
        print("💡 Using synthetic data instead...")
        return create_synthetic_data()


def create_synthetic_data(n_samples=1000):
    """
    Create synthetic heart disease data for demonstration
    """
    np.random.seed(42)
    
    # Generate features
    age = np.random.randint(30, 80, n_samples)
    sex = np.random.randint(0, 2, n_samples)
    trestbps = np.random.randint(90, 200, n_samples)
    chol = np.random.randint(120, 400, n_samples)
    thalach = np.random.randint(70, 200, n_samples)
    fbs = np.random.randint(0, 2, n_samples)
    
    # Create DataFrame
    df = pd.DataFrame({
        'age': age,
        'sex': sex,
        'trestbps': trestbps,
        'chol': chol,
        'thalach': thalach,
        'fbs': fbs
    })
    
    # Generate synthetic disease labels based on risk factors
    # (This is simplified - real data would have actual diagnoses)
    df['Hypertension'] = ((df['trestbps'] > 140) | (df['age'] > 60)).astype(int)
    df['Diabetes'] = ((df['fbs'] == 1) | (df['chol'] > 240)).astype(int)
    df['CAD'] = ((df['age'] > 55) & (df['chol'] > 200) & (df['thalach'] < 120)).astype(int)
    df['Heart_Failure'] = ((df['age'] > 65) & (df['trestbps'] > 150)).astype(int)
    df['CKD'] = ((df['age'] > 60) & (df['trestbps'] > 140)).astype(int)
    df['Hyperlipidemia'] = (df['chol'] > 240).astype(int)
    
    print(f"✅ Generated {len(df)} synthetic samples")
    return df


def train_simple_model_with_data():
    """
    Complete training pipeline with real/synthetic data
    """
    print("="*70)
    print("TRAINING SIMPLE 6-FEATURE MODEL")
    print("="*70)
    
    # Create models directory if it doesn't exist
    os.makedirs('models', exist_ok=True)
    
    # Load data
    print("\n📊 Loading data...")
    df = download_sample_data()
    
    # Define features and labels
    FEATURE_COLUMNS = ['age', 'sex', 'trestbps', 'chol', 'thalach', 'fbs']
    DISEASE_LABELS = ['Hypertension', 'Diabetes', 'CAD', 'Heart_Failure', 'CKD', 'Hyperlipidemia']
    
    # Prepare features
    X = df[FEATURE_COLUMNS]
    
    # Create disease labels if not exist
    for disease in DISEASE_LABELS:
        if disease not in df.columns:
            # If using UCI data, derive labels from 'target' column
            if 'target' in df.columns:
                # 0 = no disease, 1-4 = disease severity
                df[disease] = (df['target'] > 0).astype(int)
            else:
                df[disease] = 0  # Default
    
    y = df[DISEASE_LABELS]
    
    print(f"\n📈 Dataset Summary:")
    print(f"   Total samples: {len(df)}")
    print(f"   Features: {FEATURE_COLUMNS}")
    print(f"\n   Disease prevalence:")
    for disease in DISEASE_LABELS:
        prevalence = y[disease].mean() * 100
        print(f"     {disease}: {prevalence:.1f}%")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y.iloc[:, 0]
    )
    
    print(f"\n✂️  Split data:")
    print(f"   Training: {len(X_train)} samples")
    print(f"   Testing: {len(X_test)} samples")
    
    # Scale features
    print("\n🔧 Scaling features...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train model
    print("\n🚀 Training Random Forest model...")
    base_model = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=5,
        random_state=42,
        n_jobs=-1,
        verbose=0
    )
    
    model = MultiOutputClassifier(base_model, n_jobs=-1)
    model.fit(X_train_scaled, y_train)
    
    # Evaluate
    print("\n📊 Model Performance:")
    y_pred = model.predict(X_test_scaled)
    
    from sklearn.metrics import accuracy_score, f1_score
    
    for i, disease in enumerate(DISEASE_LABELS):
        acc = accuracy_score(y_test.iloc[:, i], y_pred[:, i])
        f1 = f1_score(y_test.iloc[:, i], y_pred[:, i], zero_division=0)
        print(f"   {disease:20s} - Accuracy: {acc:.3f}, F1: {f1:.3f}")
    
    # Save everything
    print("\n💾 Saving model files...")
    joblib.dump(model, 'models/simple_6feature_model.pkl')
    joblib.dump(scaler, 'models/simple_6feature_scaler.pkl')
    
    metadata = {
        'feature_names': FEATURE_COLUMNS,
        'disease_labels': DISEASE_LABELS,
        'model_type': 'RandomForest MultiOutput',
        'n_features': len(FEATURE_COLUMNS),
        'training_samples': len(X_train),
        'test_samples': len(X_test)
    }
    joblib.dump(metadata, 'models/simple_6feature_metadata.pkl')
    
    print("\n✅ Training complete!")
    print("\n📁 Saved files:")
    print("   ✓ models/simple_6feature_model.pkl")
    print("   ✓ models/simple_6feature_scaler.pkl")
    print("   ✓ models/simple_6feature_metadata.pkl")
    
    print("\n🎯 Next steps:")
    print("   1. Run: python app_fixed.py")
    print("   2. Test with Postman: POST http://localhost:5000/predict_simple")
    
    return True


if __name__ == "__main__":
    train_simple_model_with_data()
