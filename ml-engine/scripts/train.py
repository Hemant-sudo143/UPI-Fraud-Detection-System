import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib
from pathlib import Path

# Setup paths
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"
os.makedirs(MODEL_DIR, exist_ok=True)

print("🚀 Generating synthetic UPI transaction data for training...")
# Generate 1000 rows of synthetic data mirroring our 14 features
np.random.seed(42)
n_samples = 1000

data = {
    'vpa_length': np.random.randint(8, 30, n_samples),
    'vpa_entropy': np.random.uniform(1.5, 4.5, n_samples),
    'has_numbers': np.random.randint(0, 2, n_samples),
    'log_amount': np.random.uniform(2.0, 10.0, n_samples),
    'hour_of_day': np.random.randint(0, 24, n_samples),
    'is_night': np.random.randint(0, 2, n_samples),
    'is_wifi': np.random.randint(0, 2, n_samples),
    'is_4g': np.random.randint(0, 2, n_samples),
    'domain_risk_score': np.random.uniform(0, 1, n_samples),
    'user_history_score': np.random.uniform(0, 1, n_samples),
    'geo_velocity': np.random.uniform(0, 1, n_samples),
    'device_trust': np.random.uniform(0, 1, n_samples),
    'is_new_device': np.random.randint(0, 2, n_samples),
    'failed_attempts_24h': np.random.randint(0, 5, n_samples)
}

df = pd.DataFrame(data)

# Create a logical target variable (1 = Fraud, 0 = Safe)
# High entropy + Night time + High Amount usually = Fraud
df['target'] = np.where(
    (df['vpa_entropy'] > 3.5) & (df['is_night'] == 1) & (df['log_amount'] > 7), 
    1, 
    np.random.choice([0, 1], size=n_samples, p=[0.8, 0.2]) # 20% random noise
)

X = df.drop('target', axis=1)
y = df['target']

print("⚙️ Scaling features...")
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

print("🧠 Training Random Forest Classifier...")
clf = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
clf.fit(X_scaled, y)

print(f"💾 Saving model artifacts to {MODEL_DIR}...")
joblib.dump(clf, MODEL_DIR / 'random_forest_v1.pkl')
joblib.dump(scaler, MODEL_DIR / 'scaler.pkl')

print("✅ Training complete. The ML Engine is ready to boot!")