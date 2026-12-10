import joblib
import pandas as pd
from config import MODEL_PATH, SCALER_PATH

class ModelHandler:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelHandler, cls).__new__(cls)
            cls._instance._load_models()
        return cls._instance

    def _load_models(self):
        try:
            self.model = joblib.load(MODEL_PATH)
            self.scaler = joblib.load(SCALER_PATH)
            print("✅ ML Models loaded successfully into RAM.")
        except Exception as e:
            print(f"❌ Warning: Could not load models. Did you run train.py? Error: {e}")
            self.model = None
            self.scaler = None

    def predict_risk(self, features: pd.DataFrame) -> tuple:
        if self.model is None or self.scaler is None:
            raise Exception("Model not initialized.")
            
        # Scale the features
        scaled_features = self.scaler.transform(features)
        
        # Get probabilities (Class 0 = Safe, Class 1 = Fraud)
        probabilities = self.model.predict_proba(scaled_features)[0]
        fraud_prob = probabilities[1] * 100 
        
        return fraud_prob