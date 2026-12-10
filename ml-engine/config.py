import os
from pathlib import Path

# Base Paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

# Model Paths
MODEL_PATH = MODEL_DIR / "random_forest_v1.pkl"
SCALER_PATH = MODEL_DIR / "scaler.pkl"

# Risk Thresholds
HIGH_RISK_THRESHOLD = 0.75
MODERATE_RISK_THRESHOLD = 0.40

# Server Config
HOST = "0.0.0.0"
PORT = 8000