import os
import joblib
import numpy as np
from typing import Tuple, Dict, Any, Optional

class PredictionService:
    def __init__(self, artifacts_dir: str = "artifacts"):
        self.artifacts_dir = artifacts_dir
        self.model: Optional[Any] = None
        self.scaler: Optional[Any] = None
        self.load_artifacts()

    def load_artifacts(self) -> None:
        """
        Loads the model and scaler from the artifacts directory.
        """
        model_path = os.path.join(self.artifacts_dir, "model.pkl")
        scaler_path = os.path.join(self.artifacts_dir, "scaler.pkl")

        if os.path.exists(model_path) and os.path.exists(scaler_path):
            try:
                self.model = joblib.load(model_path)
                self.scaler = joblib.load(scaler_path)
                print("Model and scaler loaded successfully.")
            except Exception as e:
                print(f"Error loading model or scaler artifacts: {e}")
                self.model = None
                self.scaler = None
        else:
            print(f"Artifacts not found at {model_path} or {scaler_path}.")
            self.model = None
            self.scaler = None

    def predict(self, features: list) -> Dict[str, Any]:
        """
        Runs the prediction pipeline: Scaling -> Model Inference -> Probability Extraction.
        """
        if self.model is None or self.scaler is None:
            # Try to load again in case they were generated recently
            self.load_artifacts()
            if self.model is None or self.scaler is None:
                raise RuntimeError("Model or scaler not loaded. Please train the model.")

        # Convert to numpy array and reshape for single prediction
        features_arr = np.array(features).reshape(1, -1)
        
        # Scale features
        features_scaled = self.scaler.transform(features_arr)
        
        # Run prediction
        prediction = int(self.model.predict(features_scaled)[0])
        
        # Extract probabilities if available
        probabilities = {
            "Malignant": 0.0,
            "Benign": 0.0
        }
        confidence = 1.0

        if hasattr(self.model, "predict_proba"):
            probs = self.model.predict_proba(features_scaled)[0]
            # Breast cancer dataset targets: 0 = malignant, 1 = benign
            probabilities = {
                "Malignant": float(probs[0]),
                "Benign": float(probs[1])
            }
            confidence = float(probs[prediction])

        class_name = "Benign" if prediction == 1 else "Malignant"

        return {
            "prediction": prediction,
            "class_name": class_name,
            "probabilities": probabilities,
            "confidence": confidence
        }

# Instantiate a global prediction service
# The path is relative to the backend workspace root since the FastAPI app runs from there
prediction_service = PredictionService(artifacts_dir=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "artifacts"))
