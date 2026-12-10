# UPI Fraud Shield

A prototype that checks a UPI ID for fraud risk before you pay. Scan a UPI QR code or type the ID, and the app shows **LOW**, **MODERATE** or **HIGH** risk. Users can also report suspicious IDs.

> This is a learning project. The model is trained on randomly generated data, so its scores must not be used for real payment decisions.

## How it works

```
Mobile app (React Native / Expo)
        |
        v
Backend gateway (Node.js / Express) <--> MongoDB (reports, scan logs)
        |
        v
ML service (Python / FastAPI): rules engine, then Random Forest
```

1. The backend first checks whether the UPI ID has been reported. If it has, it returns HIGH risk.
2. Otherwise it calls the ML service, which applies fixed rules and then a Random Forest model on 14 features.
3. If the ML service is unreachable, the backend returns MODERATE risk with a warning.

## Tech stack

| Part | Technologies |
|---|---|
| `mobile-app` | React Native, Expo, expo-camera, Axios |
| `backend-server` | Node.js, Express, MongoDB, Mongoose |
| `ml-engine` | Python, FastAPI, scikit-learn, pandas |

## Run it locally

You need Node.js, Python 3 and MongoDB (local or Atlas).

### 1. ML service

```bash
cd ml-engine
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python train.py              # creates the model files in models/
uvicorn api.main:app --port 8000
```

### 2. Backend

Create `backend-server/.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/upi_fraud_shield
ML_ENGINE_URL=http://localhost:8000/api/v1
```

Then, in a new terminal:

```bash
cd backend-server
npm install
npm run dev
```

### 3. Mobile app

In `mobile-app/src/utils/constants.js`, set `API_BASE_URL` to your computer's IP address, for example `http://192.168.1.5:5000/api/v1`. The phone and computer must be on the same network.

```bash
cd mobile-app
npm install
npx expo start
```

## API

| Method | Endpoint | Body |
|---|---|---|
| POST | `/api/v1/scan` | `{ "upiId": "name@bank", "amount": 500, "networkType": "WiFi" }` |
| POST | `/api/v1/report` | `{ "upiId": "name@bank", "reason": "Fake merchant" }` |

## Limitations

- Training data is synthetic and largely random, and model accuracy has not been evaluated.
- `domain_risk_score`, `user_history_score`, `geo_velocity`, `device_trust`, `is_new_device` and `failed_attempts_24h` are fixed placeholder values at prediction time.
- A single report marks an ID as HIGH risk; there is no moderation.
- There is no user authentication.

## About

Designed by Hemant Bedre. AI tools wrote much of the code, which I tested and fixed.
