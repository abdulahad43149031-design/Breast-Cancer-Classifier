import os
import json
import joblib
import numpy as np
import pandas as pd
import matplotlib
# Use non-interactive Agg backend to avoid GUI window popups in headless environments
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_curve,
    auc,
    accuracy_score,
    precision_recall_fscore_support
)
from dataset import load_breast_cancer_data

# Calculate robust absolute paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(SCRIPT_DIR)
DEFAULT_ARTIFACTS_DIR = os.path.join(BACKEND_DIR, "artifacts")
DEFAULT_RESULTS_DIR = os.path.join(BACKEND_DIR, "results")

def evaluate_model(
    artifacts_dir: str = DEFAULT_ARTIFACTS_DIR,
    results_dir: str = DEFAULT_RESULTS_DIR
) -> None:
    """
    Loads model and scaler, evaluates on the test set, and saves
    classification report, confusion matrix, ROC curve, and feature importances.
    """
    print("Starting model evaluation...")
    
    # Ensure results directory exists
    os.makedirs(results_dir, exist_ok=True)
    
    # Load dataset
    X, y, feature_names = load_breast_cancer_data()
    
    # Split using the exact same random_state as training to get the same test set
    from sklearn.model_selection import train_test_split
    _, X_test, _, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # Load model and scaler
    model_path = os.path.join(artifacts_dir, "model.pkl")
    scaler_path = os.path.join(artifacts_dir, "scaler.pkl")
    
    if not os.path.exists(model_path) or not os.path.exists(scaler_path):
        raise FileNotFoundError("Model or scaler artifact not found. Train the model first.")
        
    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    
    # Preprocess
    X_test_scaled = scaler.transform(X_test)
    
    # Predict
    y_pred = model.predict(X_test_scaled)
    y_prob = model.predict_proba(X_test_scaled)[:, 1]
    
    # 1. Classification Report (Text)
    report = classification_report(y_test, y_pred, target_names=["Malignant", "Benign"])
    report_path = os.path.join(results_dir, "classification_report.txt")
    with open(report_path, "w") as f:
        f.write(report)
    print(f"Saved classification report to: {report_path}")
    
    # 2. JSON Metrics
    acc = accuracy_score(y_test, y_pred)
    precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average="binary")
    
    metrics = {
        "accuracy": float(acc),
        "precision": float(precision),
        "recall": float(recall),
        "f1_score": float(f1)
    }
    
    metrics_path = os.path.join(results_dir, "metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=4)
    print(f"Saved metrics JSON to: {metrics_path}")
    
    # Style configuration for plots
    sns.set_theme(style="darkgrid")
    plt.rcParams.update({
        "figure.facecolor": "#1e1e24",
        "axes.facecolor": "#15151a",
        "text.color": "#ffffff",
        "axes.labelcolor": "#ffffff",
        "xtick.color": "#a0a0a5",
        "ytick.color": "#a0a0a5",
        "font.size": 11
    })
    
    # 3. Confusion Matrix Plot
    plt.figure(figsize=(6, 5))
    cm = confusion_matrix(y_test, y_pred)
    sns.heatmap(
        cm, 
        annot=True, 
        fmt="d", 
        cmap="Blues", 
        xticklabels=["Malignant", "Benign"],
        yticklabels=["Malignant", "Benign"],
        cbar=False,
        annot_kws={"size": 14, "weight": "bold"}
    )
    plt.title("Confusion Matrix", fontsize=14, pad=15, color="#ffffff")
    plt.ylabel("Actual Category", fontsize=12, color="#ffffff")
    plt.xlabel("Predicted Category", fontsize=12, color="#ffffff")
    plt.tight_layout()
    cm_path = os.path.join(results_dir, "confusion_matrix.png")
    plt.savefig(cm_path, dpi=300, facecolor="#1e1e24")
    plt.close()
    print(f"Saved confusion matrix plot to: {cm_path}")
    
    # 4. ROC Curve Plot
    fpr, tpr, _ = roc_curve(y_test, y_prob)
    roc_auc = auc(fpr, tpr)
    
    plt.figure(figsize=(6, 5))
    plt.plot(fpr, tpr, color="#3b82f6", lw=3, label=f"ROC Curve (AUC = {roc_auc:.4f})")
    plt.plot([0, 1], [0, 1], color="#ef4444", lw=2, linestyle="--", label="Random Guess")
    plt.xlim([-0.02, 1.02])
    plt.ylim([-0.02, 1.02])
    plt.xlabel("False Positive Rate", fontsize=12, color="#ffffff")
    plt.ylabel("True Positive Rate", fontsize=12, color="#ffffff")
    plt.title("Receiver Operating Characteristic (ROC) Curve", fontsize=13, pad=15, color="#ffffff")
    plt.legend(loc="lower right", facecolor="#15151a", edgecolor="none")
    plt.tight_layout()
    roc_path = os.path.join(results_dir, "roc_curve.png")
    plt.savefig(roc_path, dpi=300, facecolor="#1e1e24")
    plt.close()
    print(f"Saved ROC curve plot to: {roc_path}")
    
    # 5. Feature Importance Plot
    importances = model.feature_importances_
    indices = np.argsort(importances)[::-1]
    
    # Take top 10 features for clean visualization
    top_n = 10
    top_indices = indices[:top_n]
    top_importances = importances[top_indices]
    top_names = [feature_names[i] for i in top_indices]
    
    plt.figure(figsize=(8, 5))
    colors = sns.color_palette("viridis", n_colors=top_n)
    sns.barplot(x=top_importances, y=top_names, palette=colors, hue=top_names, legend=False)
    plt.title(f"Top {top_n} Feature Importances", fontsize=14, pad=15, color="#ffffff")
    plt.xlabel("Relative Importance", fontsize=12, color="#ffffff")
    plt.ylabel("Feature Name", fontsize=12, color="#ffffff")
    plt.tight_layout()
    fi_path = os.path.join(results_dir, "feature_importance.png")
    plt.savefig(fi_path, dpi=300, facecolor="#1e1e24")
    plt.close()
    print(f"Saved feature importance plot to: {fi_path}")

if __name__ == "__main__":
    # Fix import paths when running directly
    import sys
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    evaluate_model()
