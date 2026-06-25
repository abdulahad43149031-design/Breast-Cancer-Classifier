import os
import json
import sys
from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, PlainTextResponse
from app.schemas.predict import PredictionInput, PredictionResponse
from app.services.prediction import prediction_service

# Setup paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
RESULTS_DIR = os.path.join(BASE_DIR, "results")
TRAINING_DIR = os.path.join(BASE_DIR, "training")

# Ensure training directory is in path so we can import train/evaluate
if TRAINING_DIR not in sys.path:
    sys.path.append(TRAINING_DIR)

router = APIRouter()

@router.get("/")
def health_check():
    """
    Checks the status of the API and verifies if the machine learning model is loaded.
    """
    # Dynamically try to load artifacts if they are missing from memory
    if prediction_service.model is None or prediction_service.scaler is None:
        prediction_service.load_artifacts()
        
    model_loaded = prediction_service.model is not None
    scaler_loaded = prediction_service.scaler is not None
    
    status = "healthy" if (model_loaded and scaler_loaded) else "degraded"
    
    return {
        "status": status,
        "model_loaded": model_loaded,
        "scaler_loaded": scaler_loaded,
        "message": "FastAPI Machine Learning Server is running." if status == "healthy" else "Server is running, but model artifacts are missing."
    }

@router.post("/predict", response_model=PredictionResponse)
def predict_endpoint(payload: PredictionInput):
    """
    Accepts tumor feature values, scales them, runs model inference,
    and returns prediction (Malignant/Benign) with probabilities and confidence.
    """
    try:
        features = payload.to_features_list()
        result = prediction_service.predict(features)
        return result
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Prediction error: {str(e)}")

@router.get("/classification-report", response_class=PlainTextResponse)
def get_classification_report():
    """
    Returns the generated classification report as plain text.
    """
    report_path = os.path.join(RESULTS_DIR, "classification_report.txt")
    if not os.path.exists(report_path):
        raise HTTPException(status_code=404, detail="Classification report not found. Model might not be trained.")
    
    with open(report_path, "r") as f:
        content = f.read()
    return content

@router.get("/confusion-matrix", response_class=FileResponse)
def get_confusion_matrix():
    """
    Returns the generated confusion matrix image.
    """
    img_path = os.path.join(RESULTS_DIR, "confusion_matrix.png")
    if not os.path.exists(img_path):
        raise HTTPException(status_code=404, detail="Confusion matrix image not found.")
    return FileResponse(img_path, media_type="image/png")

@router.get("/roc-curve", response_class=FileResponse)
def get_roc_curve():
    """
    Returns the generated ROC curve image.
    """
    img_path = os.path.join(RESULTS_DIR, "roc_curve.png")
    if not os.path.exists(img_path):
        raise HTTPException(status_code=404, detail="ROC curve image not found.")
    return FileResponse(img_path, media_type="image/png")

@router.get("/feature-importance", response_class=FileResponse)
def get_feature_importance():
    """
    Returns the generated feature importance plot image.
    """
    img_path = os.path.join(RESULTS_DIR, "feature_importance.png")
    if not os.path.exists(img_path):
        raise HTTPException(status_code=404, detail="Feature importance image not found.")
    return FileResponse(img_path, media_type="image/png")

@router.get("/metrics")
def get_metrics():
    """
    Returns high-level evaluation metrics: accuracy, precision, recall, F1-score.
    """
    metrics_path = os.path.join(RESULTS_DIR, "metrics.json")
    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="Metrics file not found. Model might not be trained.")
    
    with open(metrics_path, "r") as f:
        metrics = json.load(f)
    return metrics

@router.post("/retrain")
def retrain_model_endpoint():
    """
    Triggers model retraining, regenerates all evaluation plots and reports,
    reloads the updated artifacts in-memory, and returns the updated metrics.
    """
    try:
        # Import training and evaluation functions
        from train import train_model
        from evaluate import evaluate_model
        
        # 1. Run train pipeline
        train_model(artifacts_dir=ARTIFACTS_DIR)
        
        # 2. Run evaluation pipeline
        evaluate_model(artifacts_dir=ARTIFACTS_DIR, results_dir=RESULTS_DIR)
        
        # 3. Reload prediction service artifacts
        prediction_service.load_artifacts()
        
        # 4. Fetch new metrics
        metrics_path = os.path.join(RESULTS_DIR, "metrics.json")
        with open(metrics_path, "r") as f:
            metrics = json.load(f)
            
        return {
            "message": "Model retrained and reloaded successfully.",
            "metrics": metrics
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Retraining failed: {str(e)}")
