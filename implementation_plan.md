# Full-Stack Machine Learning Project (React + FastAPI + Python) Implementation Plan

This plan outlines the design and implementation of a full-stack Machine Learning application. We will use the **Breast Cancer Wisconsin** dataset from `sklearn.datasets` to build a binary classification model (Malignant vs. Benign) using a **Random Forest Classifier**.

## User Review Required

> [!IMPORTANT]
> - We will use the **Breast Cancer Wisconsin** dataset as it offers 30 continuous numerical features, making it ideal for demonstrating feature scaling, classification metrics, confusion matrices, ROC curves, and feature importance.
> - The backend will use **uv** for fast, reliable dependency management, including automatic virtual environment creation.
> - A root-level `main.py` will orchestrate the startup of both the backend and frontend dev servers concurrently using Python's `subprocess` and `multiprocessing` or `threading` mechanisms.

## Proposed Changes

We will create the project from scratch in the following structure:

---

### Backend Component (Python + FastAPI + scikit-learn)

The backend manages data loading, model training, evaluation, and exposing REST APIs.

#### [NEW] [pyproject.toml](file:///c:/Users/abdul/Learning/ml-react-project/backend/pyproject.toml)
Defines project metadata and dependencies including `fastapi`, `uvicorn`, `scikit-learn`, `pandas`, `numpy`, `matplotlib`, `seaborn`, `pydantic`.

#### [NEW] [dataset.py](file:///c:/Users/abdul/Learning/ml-react-project/backend/training/dataset.py)
Handles fetching the Breast Cancer dataset from scikit-learn and preparing pandas DataFrames.

#### [NEW] [train.py](file:///c:/Users/abdul/Learning/ml-react-project/backend/training/train.py)
Preprocesses data (using `StandardScaler`), splits into train/test, trains a `RandomForestClassifier`, and saves serialization artifacts (`model.pkl`, `scaler.pkl`).

#### [NEW] [evaluate.py](file:///c:/Users/abdul/Learning/ml-react-project/backend/training/evaluate.py)
Generates evaluation metrics (Accuracy, Precision, Recall, F1) and saves visual results (`confusion_matrix.png`, `roc_curve.png`, `feature_importance.png`, `classification_report.txt`) to the `results/` folder.

#### [NEW] [schemas/predict.py](file:///c:/Users/abdul/Learning/ml-react-project/backend/app/schemas/predict.py)
Pydantic schemas for prediction input features (matching the 30 Breast Cancer features, or a selected subset of top features to make the UI user-friendly) and response formats.
*(To make the prediction form highly usable, we will train on all features but can provide pre-filled defaults or focus on the top 10 most important features in the UI, or allow inputting all 30 with a sleek tabbed/grouped form layout).*

#### [NEW] [api/endpoints.py](file:///c:/Users/abdul/Learning/ml-react-project/backend/app/api/endpoints.py)
Implements all required API endpoints:
- `GET /`: Health check and system status.
- `POST /predict`: Serves predictions and probabilities.
- `GET /classification-report`: Serves the raw text classification report.
- `GET /confusion-matrix`: Serves the confusion matrix PNG.
- `GET /metrics`: Serves the key performance metrics in JSON format.
- `POST /retrain`: Triggers retraining, regenerates plots and files, and reloads the model.

#### [NEW] [main.py](file:///c:/Users/abdul/Learning/ml-react-project/backend/app/main.py)
FastAPI application initialization, CORS configuration (to allow React requests), and router inclusion.

---

### Frontend Component (React + Vite + Axios)

The frontend offers a responsive dashboard to check status, make predictions, and visualize model performance.

#### [NEW] [package.json](file:///c:/Users/abdul/Learning/ml-react-project/frontend/package.json)
Standard React + Vite configuration with Axios for API requests.

#### [NEW] [api.js](file:///c:/Users/abdul/Learning/ml-react-project/frontend/src/services/api.js)
Axios client configured with base URL, handling requests to `/`, `/predict`, `/metrics`, `/classification-report`, `/confusion-matrix`, and `/retrain`.

#### [NEW] [Home.jsx](file:///c:/Users/abdul/Learning/ml-react-project/frontend/src/pages/Home.jsx)
Dashboard homepage showing:
- Project overview and model details (Random Forest, Breast Cancer dataset).
- Real-time API health status.
- Quick stats cards.

#### [NEW] [Predict.jsx](file:///c:/Users/abdul/Learning/ml-react-project/frontend/src/pages/Predict.jsx)
Interactive form to input feature values with:
- Grouped input fields (e.g., Mean values, Error values, Worst values).
- Validation and quick-fill "Load Sample Patient (Malignant / Benign)" buttons for easy testing.
- Prediction result card displaying outcome (Malignant vs. Benign) and confidence percentage.

#### [NEW] [Evaluation.jsx](file:///c:/Users/abdul/Learning/ml-react-project/frontend/src/pages/Evaluation.jsx)
Performance evaluation page displaying:
- Overall metrics cards (Accuracy, Precision, F1-score, Recall).
- Confusion Matrix and ROC Curve plots served directly from the backend.
- Feature Importance chart.
- Classification Report text output in a clean preformatted block.
- "Retrain Model" trigger button with loading states.

#### [NEW] [App.jsx](file:///c:/Users/abdul/Learning/ml-react-project/frontend/src/App.jsx)
Layout shell with a modern navigation sidebar/header, responsive layout, and dark-theme aesthetics.

---

### Root Orchestrator & Documentation

#### [NEW] [main.py](file:///c:/Users/abdul/Learning/ml-react-project/main.py)
Root Python script to run the whole application:
1. Verifies/creates the backend virtual environment using `uv`.
2. Syncs/installs backend dependencies.
3. Checks frontend dependencies and installs them if missing.
4. Spawns backend (Uvicorn) and frontend (Vite) concurrently, showing clear URLs in the terminal.

#### [NEW] [README.md](file:///c:/Users/abdul/Learning/ml-react-project/README.md)
Beginner-friendly comprehensive guide explaining the architecture, setup, ML pipeline, and API communication.

---

## Verification Plan

### Automated & Manual Verification
1. **Initialize Project**: Run `python main.py` at the root and verify that `uv` sets up the environment and installs frontend packages.
2. **ML Pipeline Training**: Ensure that the training script executes and creates:
   - `backend/artifacts/model.pkl`, `backend/artifacts/scaler.pkl`
   - `backend/results/confusion_matrix.png`, `backend/results/roc_curve.png`, `backend/results/feature_importance.png`, `backend/results/classification_report.txt`
3. **API Validation**: Test endpoints using `curl` or FastAPI's Swagger UI (`http://localhost:8000/docs`):
   - Verify health check.
   - Verify prediction with valid feature vectors.
   - Verify retrieval of classification reports and images.
   - Verify retrain endpoint runs successfully.
4. **Frontend Dashboard**: Open `http://localhost:5173` in a browser subagent and verify:
   - Dashboard loads with API connection indicator.
   - Form prediction displays correct output and confidence.
   - Evaluation page displays metrics and plots.
   - Retraining triggers correctly and updates the dashboard.
