# Full-Stack Machine Learning tumor Diagnostics Application (React + FastAPI + Python)

Welcome to the **Full-Stack Machine Learning Diagnostics Application**! This project is designed as an educational, production-inspired full-stack application that demonstrates how to build, train, evaluate, and serve a machine learning model using a **React** frontend and a **Python FastAPI** backend.

The application uses the classic **Breast Cancer Wisconsin (Diagnostic)** dataset from `scikit-learn` to classify tumor clinical measurements as either **Malignant** (malignant, class 0) or **Benign** (benign, class 1) using an ensemble **Random Forest Classifier**.

---

## 📸 Application Dashboard

The application features a sleek, responsive dark-themed dashboard.
* **Dashboard Overview**: A clean introduction explaining the dataset, model, and system status.
* **Interactive Diagnostic Form**: A multi-tab form dividing the 30 continuous clinical features into *Mean Features*, *Standard Errors*, and *Worst Values*, complete with quick-load buttons for sample patients.
* **Performance Analytics**: Real-time evaluation metrics (Accuracy, Precision, Recall, F1) along with live plots (Confusion Matrix, ROC Curve, Feature Importance) and an option to trigger model retraining directly from the UI.

---

## 🏗️ Project Architecture & Communication Flow

```mermaid
graph TD
    subgraph Frontend [React Client - Port 5173]
        UI[Dashboard / Form UI]
        Axios[Axios API Client]
        UI -->|User Inputs / Actions| Axios
    end

    subgraph Backend [FastAPI Server - Port 8000]
        API[API Endpoints Router]
        Pydantic[Pydantic Validation]
        PredService[Prediction Service]
        Model[(Random Forest Model)]
        Scaler[(Standard Scaler)]
        TrainScript[Training Pipeline]

        API -->|Validates JSON| Pydantic
        Pydantic -->|Inputs| PredService
        PredService -->|1. Scaling| Scaler
        Scaler -->|2. Inference| Model
        Model -->|3. Output JSON| API
        API -->|Retrain Trigger| TrainScript
        TrainScript -->|Saves| Model
        TrainScript -->|Saves| Scaler
    end

    Axios -->|POST /predict| API
    Axios -->|GET /metrics| API
    Axios -->|GET /confusion-matrix| API
    Axios -->|POST /retrain| API
    API -->|JSON / Image / Text Responses| Axios
```

### How React Communicates with FastAPI
1. **Axios HTTP Client**: All requests are centralized in `frontend/src/services/api.js`.
2. **CORS Configuration**: The FastAPI backend contains CORS middleware to allow cross-origin requests from the Vite frontend host (`http://localhost:5173`).
3. **Data Exchange**: Inputs are sent as standard JSON payloads matching the FastAPI Pydantic schema, and the server replies with structured JSON (prediction, probabilities, and confidence score) or media responses (plots as PNG files, reports as plain text).

---

## 📁 Folder Structure

```
ml-fullstack-app/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── endpoints.py        # All FastAPI endpoint definitions
│   │   ├── schemas/
│   │   │   └── predict.py          # Pydantic schemas for request/response validation
│   │   ├── services/
│   │   │   └── prediction.py       # Predictor service loading model & scaler in-memory
│   │   └── main.py                 # FastAPI initialization and CORS setup
│   │
│   ├── training/
│   │   ├── dataset.py              # Breast cancer dataset loader
│   │   ├── train.py                # Training script (preprocessing + model fit)
│   │   └── evaluate.py             # Evaluation script (plots + metrics + reports)
│   │
│   ├── artifacts/
│   │   ├── model.pkl               # Serialized Random Forest model
│   │   └── scaler.pkl              # Serialized StandardScaler
│   │
│   ├── results/
│   │   ├── classification_report.txt  # Text report of metrics
│   │   ├── metrics.json               # JSON representation of metrics
│   │   ├── confusion_matrix.png       # Confusion matrix plot
│   │   ├── roc_curve.png              # ROC/AUC curve plot
│   │   └── feature_importance.png     # Feature importance plot
│   │
│   ├── pyproject.toml              # Backend dependencies managed by uv
│   └── uv.lock                     # Lockfile for reproducible python env
│
├── frontend/
│   ├── src/
│   │   ├── components/             # Reusable UI elements
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Project overview page
│   │   │   ├── Predict.jsx         # Diagnostic form page
│   │   │   └── Evaluation.jsx      # Performance plots & retraining page
│   │   ├── services/
│   │   │   └── api.js              # Axios client pointing to http://localhost:8000
│   │   ├── App.jsx                 # Dashboard shell with sidebar navigation
│   │   ├── index.css               # Premium CSS styling system (dark-mode, glassmorphism)
│   │   └── main.jsx                # React mount script
│   │
│   ├── package.json                # Frontend packages (Vite, React, Axios)
│   └── README.md
│
├── main.py                         # Single-command root orchestrator
└── README.md                       # This document
```

---

## ⚡ Tech Stack

* **Backend**: Python 3.12, FastAPI, Uvicorn, scikit-learn, Pandas, NumPy, Matplotlib, Seaborn, joblib.
* **Frontend**: React (Vite), Axios, Vanilla CSS (Custom styling system with glassmorphism).
* **Dependency Management**: `uv` (ultra-fast Python package resolver and workspace manager).

---

## 🚀 Quick Start & Setup

Follow these steps to clone, install dependencies, and run the application.

### 1. Clone the Repository
Clone the project repository to your local machine:
```bash
git clone <YOUR_GIT_REPOSITORY_URL>
cd Breast-Cancer-Classification
```

### 2. Install Prerequisites
Ensure you have the following installed on your system:
* **Python 3.12+**
* **Node.js (v18+)** and npm
* **uv** (an ultra-fast Python package resolver). Install it via:
  ```bash
  # Windows (PowerShell)
  irm https://astral.sh/uv/install.ps1 | iex

  # macOS/Linux
  curl -LsSf https://astral.sh/uv/install.sh | sh
  ```

### 3. Run the Application (Automated Setup)
The project includes a root-level orchestrator (`main.py`) that automatically manages backend virtual environments, installs Python dependencies using `uv`, installs frontend Node dependencies, and starts both servers.

From the repository root, run:
```bash
python main.py
```

Once executed:
1. A Python virtual environment is created at `backend/.venv` (if not already present).
2. All backend packages specified in `pyproject.toml` are installed.
3. Frontend dependencies are installed using `npm install` (if `node_modules` is missing).
4. The **FastAPI backend** starts on `http://localhost:8000`.
5. The **React frontend** starts on `http://localhost:5173`.
6. Press `Ctrl+C` in the terminal to cleanly terminate both servers.

---

### 🛠️ Manual Setup (Alternative)
If you prefer to set up and run the backend and frontend components separately, follow these steps:

#### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment, then install dependencies:
   * **Using `uv` (Recommended)**:
     ```bash
     uv venv
     # Windows activation
     .venv\Scripts\activate
     # macOS/Linux activation
     source .venv/bin/activate
     
     uv pip install -r pyproject.toml
     ```
   * **Using standard `pip`**:
     ```bash
     python -m venv .venv
     # Windows activation
     .venv\Scripts\activate
     # macOS/Linux activation
     source .venv/bin/activate
     
     pip install -e .
     ```
3. Train the initial model and generate results:
   ```bash
   python training/train.py
   ```
4. Start the FastAPI server:
   ```bash
   python app/main.py
   ```
   The backend API will be running at `http://localhost:8000`.

#### Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the required Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend application will be running at `http://localhost:5173`.

---

## 🔌 API Endpoints Documentation

The FastAPI backend exposes the following REST endpoints:

### 1. Health Check
* **Method**: `GET`
* **Path**: `/`
* **Description**: Verifies API status and confirms if the model/scaler artifacts are loaded in memory.
* **Response Example**:
  ```json
  {
    "status": "healthy",
    "model_loaded": true,
    "scaler_loaded": true,
    "message": "FastAPI Machine Learning Server is running."
  }
  ```

### 2. Tumor Prediction
* **Method**: `POST`
* **Path**: `/predict`
* **Request Body**: A JSON object containing the 30 continuous clinical feature values (e.g., `mean_radius`, `mean_texture`, etc.).
* **Response Example**:
  ```json
  {
    "prediction": 1,
    "class_name": "Benign",
    "probabilities": {
      "Malignant": 0.04,
      "Benign": 0.96
    },
    "confidence": 0.96
  }
  ```

### 3. High-Level Metrics
* **Method**: `GET`
* **Path**: `/metrics`
* **Description**: Returns Accuracy, Precision, Recall, and F1-score evaluated on the validation split.
* **Response Example**:
  ```json
  {
    "accuracy": 0.9649,
    "precision": 0.9594,
    "recall": 0.9861,
    "f1_score": 0.9726
  }
  ```

### 4. Classification Report
* **Method**: `GET`
* **Path**: `/classification-report`
* **Description**: Serves the raw text classification report.
* **Response**: Plain text (`text/plain`).

### 5. Visual Artifacts
* **Method**: `GET`
* **Paths**:
  - `/confusion-matrix`: Returns the confusion matrix plot (PNG).
  - `/roc-curve`: Returns the ROC curve plot (PNG).
  - `/feature-importance`: Returns the top 10 feature importances chart (PNG).
* **Response**: Binary image data (`image/png`).

### 6. Trigger Retraining
* **Method**: `POST`
* **Path**: `/retrain`
* **Description**: Programmatically runs the ML pipeline, updates the serialized artifacts on disk, and reloads the model in the running server.
* **Response**: JSON including success status and updated evaluation metrics.

---

## 🧠 The Machine Learning Pipeline

### 1. Data Prep & Scaling (`backend/training/dataset.py` & `train.py`)
- **Dataset**: Breast Cancer Wisconsin contains 569 samples (212 Malignant, 357 Benign).
- **Split**: 80% Train, 20% Test, stratified to preserve the class balance.
- **Scaling**: Neural characteristics vary in magnitude (e.g. area is 100-2500, smoothness is 0.05-0.2). We fit a `StandardScaler` on the training partition and scale the feature matrix.

### 2. Training (`backend/training/train.py`)
- We fit a `RandomForestClassifier` with 100 decision trees. It reduces overfitting through bagging, resulting in high generalization.

### 3. Evaluation (`backend/training/evaluate.py`)
- Generates accuracy, precision, recall, and F1-score.
- Draws a **Confusion Matrix** to show True Positives, True Negatives, False Positives, and False Negatives.
- Plots an **ROC Curve** and computes the **Area Under the Curve (AUC)** to measure the classifier's discriminative ability.
- Computes **Gini Feature Importance** to identify which features (like `worst area` or `worst concave points`) are most predictive of malignancy.

---

## 🛠️ Troubleshooting

### 1. The ports are already in use
If port `8000` (FastAPI) or `5173` (Vite) is occupied, the orchestrator might fail to bind.
- You can stop processes occupying those ports.
- Alternatively, modify the port arguments in `backend/app/main.py` and `main.py` respectively.

### 2. Images fail to load on the frontend
If the plots show "Plot loading or unavailable", it means the backend is not running, or the initial model training was not completed. Run `python main.py` to automatically train the model and start the backend.

### 3. React doesn't pick up model changes after retraining
Our React implementation uses **cache-busting query parameters** (`?t=timestamp`) when requesting images from `/confusion-matrix`, `/roc-curve`, and `/feature-importance`. When you click **Retrain**, the app automatically updates this timestamp, forcing the browser to fetch the fresh plots instantly.
