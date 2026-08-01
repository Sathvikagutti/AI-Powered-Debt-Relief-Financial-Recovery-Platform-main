from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    Name: str
    Email: EmailStr
    MonthlyIncome: float = Field(default=0.0, ge=0.0)
    MonthlyExpenses: float = Field(default=0.0, ge=0.0)

class UserCreate(UserBase):
    Password: str

class UserUpdate(BaseModel):
    Name: Optional[str] = None
    Email: Optional[EmailStr] = None
    MonthlyIncome: Optional[float] = None
    MonthlyExpenses: Optional[float] = None

class UserResponse(UserBase):
    UserID: int

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    Email: EmailStr
    Password: str

# Financial Profile Schemas
class FinancialProfileResponse(BaseModel):
    ProfileID: int
    UserID: int
    EMI_Ratio: float
    DTI_Ratio: float
    MonthlySurplus: float
    StressLevel: str

    class Config:
        from_attributes = True

# Loan Schemas
class LoanBase(BaseModel):
    LenderName: str
    LoanType: str
    OutstandingAmount: float = Field(ge=0.0)
    InterestRate: float = Field(ge=0.0)
    EMI: float = Field(ge=0.0)
    OverdueMonths: int = Field(ge=0)

class LoanCreate(LoanBase):
    pass

class LoanResponse(LoanBase):
    LoanID: int
    UserID: int

    class Config:
        from_attributes = True

# Settlement Prediction Schemas
class SettlementResponse(BaseModel):
    SettlementID: int
    LoanID: int
    SuggestedSettlement: float  # Percentage, e.g. 40.0
    RiskCategory: str
    PredictedAmount: float

    class Config:
        from_attributes = True

class SettlementRequest(BaseModel):
    HardshipReason: str

# AI Negotiation Schemas
class NegotiationRequest(BaseModel):
    LoanID: int
    HardshipReason: str

class NegotiationResponse(BaseModel):
    AI_ID: int
    LoanID: int
    UserID: int
    NegotiationStrategy: str
    NegotiationLetter: str
    GeneratedDate: datetime

    class Config:
        from_attributes = True

# AI History Schemas
class AIHistoryResponse(BaseModel):
    HistoryID: int
    UserID: int
    GeneratedContent: str
    QueryType: str
    Timestamp: datetime

    class Config:
        from_attributes = True
