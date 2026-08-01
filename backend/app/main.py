from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from dotenv import load_dotenv

# Load local environment variables from .env file
load_dotenv()

from .database import engine, get_db
from . import models, schemas, auth, financials, ai

# Initialize DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Powered Debt Relief & Financial Recovery Platform API",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development purposes. Can narrow down in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- AUTH ROUTERS ---

@app.post("/api/auth/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    existing = db.query(models.User).filter(models.User.Email == user_in.Email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address already registered"
        )
    
    # Hash password and create user
    hashed_pwd = auth.get_password_hash(user_in.Password)
    db_user = models.User(
        Name=user_in.Name,
        Email=user_in.Email,
        Password=hashed_pwd,
        MonthlyIncome=user_in.MonthlyIncome,
        MonthlyExpenses=user_in.MonthlyExpenses
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    # Initialize default financial profile
    financials.recalculate_financial_profile(db_user.UserID, db)

    return db_user

@app.post("/api/auth/login", response_model=schemas.Token)
def login_user(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.Email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.Password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": user.Email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.User = Depends(auth.get_current_user)):
    return current_user


# --- FINANCIALS PROFILE ROUTERS ---

@app.get("/api/financials/profile", response_model=schemas.FinancialProfileResponse)
def get_financial_profile(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    profile = financials.recalculate_financial_profile(current_user.UserID, db)
    return profile

@app.put("/api/financials/profile", response_model=schemas.FinancialProfileResponse)
def update_financial_income_expenses(
    user_update: schemas.UserUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.UserID == current_user.UserID).first()
    
    if user_update.MonthlyIncome is not None:
        user.MonthlyIncome = user_update.MonthlyIncome
    if user_update.MonthlyExpenses is not None:
        user.MonthlyExpenses = user_update.MonthlyExpenses
    if user_update.Name is not None:
        user.Name = user_update.Name
    if user_update.Email is not None:
        # Check if email is already taken
        if user_update.Email != user.Email:
            existing = db.query(models.User).filter(models.User.Email == user_update.Email).first()
            if existing:
                raise HTTPException(status_code=400, detail="Email already taken")
            user.Email = user_update.Email

    db.commit()
    db.refresh(user)

    # Recalculate profile metrics
    profile = financials.recalculate_financial_profile(user.UserID, db)
    return profile


# --- LOAN ROUTERS ---

@app.get("/api/loans", response_model=List[schemas.LoanResponse])
def get_loans(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    loans = db.query(models.Loan).filter(models.Loan.UserID == current_user.UserID).all()
    return loans

@app.post("/api/loans", response_model=schemas.LoanResponse, status_code=status.HTTP_201_CREATED)
def create_loan(
    loan_in: schemas.LoanCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    db_loan = models.Loan(
        UserID=current_user.UserID,
        LenderName=loan_in.LenderName,
        LoanType=loan_in.LoanType,
        OutstandingAmount=loan_in.OutstandingAmount,
        InterestRate=loan_in.InterestRate,
        EMI=loan_in.EMI,
        OverdueMonths=loan_in.OverdueMonths
    )
    db.add(db_loan)
    db.commit()
    db.refresh(db_loan)

    # Trigger financial recalculation
    financials.recalculate_financial_profile(current_user.UserID, db)
    return db_loan

@app.put("/api/loans/{loan_id}", response_model=schemas.LoanResponse)
def update_loan(
    loan_id: int,
    loan_in: schemas.LoanCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    loan = db.query(models.Loan).filter(
        models.Loan.LoanID == loan_id,
        models.Loan.UserID == current_user.UserID
    ).first()

    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found or unauthorized")

    loan.LenderName = loan_in.LenderName
    loan.LoanType = loan_in.LoanType
    loan.OutstandingAmount = loan_in.OutstandingAmount
    loan.InterestRate = loan_in.InterestRate
    loan.EMI = loan_in.EMI
    loan.OverdueMonths = loan_in.OverdueMonths

    db.commit()
    db.refresh(loan)

    # Recalculate financial profile
    financials.recalculate_financial_profile(current_user.UserID, db)
    return loan

@app.delete("/api/loans/{loan_id}")
def delete_loan(
    loan_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    loan = db.query(models.Loan).filter(
        models.Loan.LoanID == loan_id,
        models.Loan.UserID == current_user.UserID
    ).first()

    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found or unauthorized")

    db.delete(loan)
    db.commit()

    # Recalculate financial profile
    financials.recalculate_financial_profile(current_user.UserID, db)
    return {"detail": "Loan deleted successfully"}


# --- AI SETTLEMENT PREDICTION ROUTER ---

@app.post("/api/settlement/predict/{loan_id}", response_model=schemas.SettlementResponse)
def predict_settlement(
    loan_id: int,
    req: schemas.SettlementRequest,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    loan = db.query(models.Loan).filter(
        models.Loan.LoanID == loan_id,
        models.Loan.UserID == current_user.UserID
    ).first()

    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found or unauthorized")

    profile = db.query(models.FinancialProfile).filter(
        models.FinancialProfile.UserID == current_user.UserID
    ).first()

    # Predict via AI or fallback
    prediction = ai.get_settlement_prediction(loan, profile, req.HardshipReason)

    # Save settlement prediction in DB
    db_pred = models.SettlementPrediction(
        LoanID=loan.LoanID,
        SuggestedSettlement=prediction["suggested_percent"],
        RiskCategory=prediction["risk_category"],
        PredictedAmount=prediction["predicted_amount"]
    )
    db.add(db_pred)

    # Log in AI History
    history_content = (
        f"Loan: {loan.LenderName} ({loan.LoanType}) | "
        f"Outstanding: ${loan.OutstandingAmount:,.2f} | "
        f"Hardship: {req.HardshipReason} | "
        f"Suggested Settlement: {prediction['suggested_percent']}% (${prediction['predicted_amount']:,.2f}) | "
        f"Risk: {prediction['risk_category']}"
    )
    db_history = models.AIHistory(
        UserID=current_user.UserID,
        GeneratedContent=history_content,
        QueryType="settlement"
    )
    db.add(db_history)
    db.commit()
    db.refresh(db_pred)

    return db_pred


# --- AI NEGOTIATION ROUTER ---

@app.post("/api/negotiation/generate", response_model=schemas.NegotiationResponse)
def generate_negotiation_strategy(
    req: schemas.NegotiationRequest,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    loan = db.query(models.Loan).filter(
        models.Loan.LoanID == req.LoanID,
        models.Loan.UserID == current_user.UserID
    ).first()

    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found or unauthorized")

    profile = db.query(models.FinancialProfile).filter(
        models.FinancialProfile.UserID == current_user.UserID
    ).first()

    # Generate via AI or fallback
    package = ai.get_negotiation_package(loan, current_user, profile, req.HardshipReason)

    # Save negotiation record in DB
    db_negotiation = models.AINegotiation(
        LoanID=loan.LoanID,
        UserID=current_user.UserID,
        NegotiationStrategy=package["strategy"],
        NegotiationLetter=package["letter"],
        GeneratedDate=datetime.utcnow()
    )
    db.add(db_negotiation)

    # Log in AI History
    history_content = (
        f"Generated Hardship Negotiation Letter & Strategy for {loan.LenderName} ({loan.LoanType}). "
        f"Reason: {req.HardshipReason}"
    )
    db_history = models.AIHistory(
        UserID=current_user.UserID,
        GeneratedContent=history_content,
        QueryType="negotiation"
    )
    db.add(db_history)
    db.commit()
    db.refresh(db_negotiation)

    return db_negotiation


# --- HISTORY ROUTERS ---

@app.get("/api/history", response_model=List[schemas.AIHistoryResponse])
def get_ai_history(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    history = db.query(models.AIHistory).filter(
        models.AIHistory.UserID == current_user.UserID
    ).order_by(models.AIHistory.Timestamp.desc()).all()
    return history

@app.get("/api/negotiation/history", response_model=List[schemas.NegotiationResponse])
def get_negotiation_history(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    negotiations = db.query(models.AINegotiation).filter(
        models.AINegotiation.UserID == current_user.UserID
    ).order_by(models.AINegotiation.GeneratedDate.desc()).all()
    return negotiations
