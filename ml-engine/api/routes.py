from fastapi import APIRouter, HTTPException
from api.schemas import TransactionIn, RiskResponse
from core.rules_engine import check_heuristic_rules
from core.feature_extractor import extract_features
from core.model_handler import ModelHandler
from config import HIGH_RISK_THRESHOLD, MODERATE_RISK_THRESHOLD

router = APIRouter()
ml_handler = ModelHandler() # Instantiates the model

@router.post("/predict", response_model=RiskResponse)
async def predict_fraud(transaction: TransactionIn):
    try:
        # 1. Pass through Rule Engine first
        rule_result = check_heuristic_rules(transaction.upiId, transaction.amount)
        if rule_result:
            return RiskResponse(upiId=transaction.upiId, **rule_result)
            
        # 2. Extract Features
        features_df = extract_features(transaction.upiId, transaction.amount, transaction.networkType)
        
        # 3. Predict using Random Forest
        fraud_confidence = ml_handler.predict_risk(features_df)
        
        # 4. Classify based on thresholds
        if fraud_confidence >= (HIGH_RISK_THRESHOLD * 100):
            risk_level = "HIGH"
            msg = "High probability of fraud detected based on behavioral patterns."
        elif fraud_confidence >= (MODERATE_RISK_THRESHOLD * 100):
            risk_level = "MODERATE"
            msg = "Unusual transaction environment. Proceed with caution."
        else:
            risk_level = "LOW"
            msg = "Transaction environment appears safe."
            
        return RiskResponse(
            upiId=transaction.upiId,
            risk=risk_level,
            confidence=round(fraud_confidence, 2),
            message=msg,
            source="AI ML Engine"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))