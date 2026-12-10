from pydantic import BaseModel, Field
from typing import Optional

class TransactionIn(BaseModel):
    upiId: str = Field(..., description="The UPI ID to scan, e.g., scammer@ybl")
    amount: float = Field(1500.0, description="Transaction amount in INR")
    networkType: str = Field("4G", description="User's network type (WiFi, 4G, 5G)")

class RiskResponse(BaseModel):
    upiId: str
    risk: str  # "LOW", "MODERATE", "HIGH"
    confidence: float
    message: str
    source: str # "Rules Engine" or "AI Model"