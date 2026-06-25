import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from dataset import load_breast_cancer_data

# Calculate robust absolute path to backend/artifacts
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(SCRIPT_DIR)
DEFAULT_ARTIFACTS_DIR = os.path.join(BACKEND_DIR, "artifacts")

def train_model(artifacts_dir: str = DEFAULT_ARTIFACTS_DIR) -> None:
    """
    Trains a Random Forest Classifier on the Breast Cancer dataset,
    scales the features, and saves both the model and scaler to the artifacts directory.
    """
    print("Starting model training pipeline...")
    
    # Ensure artifacts directory exists
    os.makedirs(artifacts_dir, exist_ok=True)
    
    # Load dataset
    X, y, _ = load_breast_cancer_data()
    print(f"Dataset loaded successfully. Shape: {X.shape}")
    
    # Split into train and test sets (stratified to ensure balance)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"Train set: {X_train.shape}, Test set: {X_test.shape}")
    
    # Initialize and fit StandardScaler
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train Random Forest Classifier
    # We use random_state for reproducibility
    model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    print("Fitting Random Forest Classifier...")
    model.fit(X_train_scaled, y_train)
    
    # Save the model and scaler artifacts
    model_path = os.path.join(artifacts_dir, "model.pkl")
    scaler_path = os.path.join(artifacts_dir, "scaler.pkl")
    
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"Saved model to: {model_path}")
    print(f"Saved scaler to: {scaler_path}")
    
    # Also save the split datasets temporarily or pass them to evaluate
    return X_train, X_test, y_train, y_test, model, scaler

if __name__ == "__main__":
    # Fix import paths when running directly
    import sys
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    train_model()
