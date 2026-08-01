from sqlalchemy.orm import Session
from . import models

def calculate_stress_level(emi_ratio: float, surplus: float, income: float, max_overdue: int) -> str:
    """
    Categorizes the debt stress level based on:
    - EMI Ratio (EMI / Income)
    - Monthly Surplus (Income - Expenses - EMIs)
    - Maximum loan overdue duration in months
    """
    if income <= 0:
        return "Severe"
        
    # Severe conditions
    if emi_ratio > 0.50 or surplus < 0 or max_overdue >= 6:
        return "Severe"
    # High conditions
    elif emi_ratio > 0.35 or surplus < (income * 0.10) or max_overdue >= 3:
        return "High"
    # Moderate conditions
    elif emi_ratio > 0.20 or max_overdue >= 1:
        return "Moderate"
    # Low conditions
    else:
        return "Low"

def recalculate_financial_profile(user_id: int, db: Session) -> models.FinancialProfile:
    """
    Queries the user and their loans, computes financial ratios, and updates or creates
    the User's FinancialProfile.
    """
    user = db.query(models.User).filter(models.User.UserID == user_id).first()
    if not user:
        raise ValueError("User not found")

    # Get loans
    loans = db.query(models.Loan).filter(models.Loan.UserID == user_id).all()

    total_emi = sum(loan.EMI for loan in loans)
    total_outstanding = sum(loan.OutstandingAmount for loan in loans)
    max_overdue = max((loan.OverdueMonths for loan in loans), default=0)

    income = user.MonthlyIncome
    expenses = user.MonthlyExpenses

    # Calculate ratios
    emi_ratio = (total_emi / income) if income > 0 else 0.0
    dti_ratio = (total_outstanding / (income * 12)) if income > 0 else 0.0
    surplus = income - expenses - total_emi
    stress_level = calculate_stress_level(emi_ratio, surplus, income, max_overdue)

    # Check if profile already exists
    profile = db.query(models.FinancialProfile).filter(models.FinancialProfile.UserID == user_id).first()
    
    if profile:
        profile.EMI_Ratio = round(emi_ratio, 4)
        profile.DTI_Ratio = round(dti_ratio, 4)
        profile.MonthlySurplus = round(surplus, 2)
        profile.StressLevel = stress_level
    else:
        profile = models.FinancialProfile(
            UserID=user_id,
            EMI_Ratio=round(emi_ratio, 4),
            DTI_Ratio=round(dti_ratio, 4),
            MonthlySurplus=round(surplus, 2),
            StressLevel=stress_level
        )
        db.add(profile)
        
    db.commit()
    db.refresh(profile)
    return profile
