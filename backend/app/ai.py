import os
import json
import re
import google.generativeai as genai
from datetime import datetime
from sqlalchemy.orm import Session
from . import models

# Configure Gemini API if key is available
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

def generate_settlement_prediction_fallback(loan: models.Loan, profile: models.FinancialProfile, hardship: str) -> dict:
    """
    Fallback rule-based engine to predict settlement targets.
    """
    overdue = loan.OverdueMonths
    outstanding = loan.OutstandingAmount

    # Suggested percent: longer overdue = deeper discount (lower suggested percent)
    if overdue >= 12:
        suggested_percent = 30.0
        risk_category = "Low"
    elif overdue >= 6:
        suggested_percent = 40.0
        risk_category = "Low"
    elif overdue >= 3:
        suggested_percent = 50.0
        risk_category = "Medium"
    elif overdue >= 1:
        suggested_percent = 65.0
        risk_category = "High"
    else:
        suggested_percent = 80.0
        risk_category = "High"

    # Adjust based on hardship and surplus
    if profile.MonthlySurplus < 0:
        suggested_percent -= 5.0  # Offer slightly lower if in negative surplus
    
    # Cap between 25% and 90%
    suggested_percent = max(25.0, min(90.0, suggested_percent))
    predicted_amount = round((outstanding * suggested_percent) / 100.0, 2)

    justification = (
        f"Lenders are highly sensitive to overdue duration. Since your loan is {overdue} months overdue "
        f"and your monthly financial surplus is {profile.MonthlySurplus:,.2f}, our analysis suggests "
        f"offering a settlement of {suggested_percent}%. For {risk_category} risk, "
        f"the lender may negotiate, especially when citing hardship related to: '{hardship}'."
    )

    return {
        "suggested_percent": suggested_percent,
        "risk_category": risk_category,
        "predicted_amount": predicted_amount,
        "justification": justification
    }

def get_settlement_prediction(loan: models.Loan, profile: models.FinancialProfile, hardship: str) -> dict:
    """
    Main prediction router: tries Gemini first, falls back to rule-based engine.
    """
    if not GEMINI_API_KEY:
        return generate_settlement_prediction_fallback(loan, profile, hardship)

    try:
        # Prompt Gemini
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = (
            f"You are a debt settlement analyzer. Analyze this borrower loan and profile:\n"
            f"- Loan Type: {loan.LoanType}\n"
            f"- Lender: {loan.LenderName}\n"
            f"- Outstanding Balance: ${loan.OutstandingAmount:,.2f}\n"
            f"- Interest Rate: {loan.InterestRate}%\n"
            f"- EMI: ${loan.EMI:,.2f}\n"
            f"- Overdue Duration: {loan.OverdueMonths} months\n"
            f"- Borrower Monthly Income: ${profile.user.MonthlyIncome:,.2f}\n"
            f"- Borrower Monthly Expenses: ${profile.user.MonthlyExpenses:,.2f}\n"
            f"- Borrower Monthly Surplus: ${profile.MonthlySurplus:,.2f}\n"
            f"- Debt Stress Level: {profile.StressLevel}\n"
            f"- Hardship Cause: {hardship}\n\n"
            f"Generate a debt settlement recommendation. Lenders accept settlements between 25% to 85% of outstanding amount depending on delinquency. Longer delinquency = lower percentage. Negative surplus = higher justification for write-off.\n"
            f"Provide:\n"
            f"1. Suggested settlement percentage (float between 25.0 and 90.0)\n"
            f"2. Risk of rejection by lender (Low, Medium, High)\n"
            f"3. A concise 3-4 sentence professional justification.\n\n"
            f"Respond ONLY with a valid JSON object matching this structure (do not include markdown syntax, backticks, or any explanation outside JSON):\n"
            f"{{\n"
            f"  \"suggested_percent\": 45.0,\n"
            f"  \"risk_category\": \"Medium\",\n"
            f"  \"justification\": \"...\"\n"
            f"}}"
        )

        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean JSON markdown if model outputs it
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        data = json.loads(text)
        suggested_percent = float(data.get("suggested_percent", 50.0))
        predicted_amount = round((loan.OutstandingAmount * suggested_percent) / 100.0, 2)

        return {
            "suggested_percent": suggested_percent,
            "risk_category": data.get("risk_category", "Medium"),
            "predicted_amount": predicted_amount,
            "justification": data.get("justification", "Unable to generate justification.")
        }
    except Exception as e:
        print(f"Gemini Prediction error: {e}. Falling back to rule-based engine.")
        return generate_settlement_prediction_fallback(loan, profile, hardship)


def generate_negotiation_fallback(loan: models.Loan, user: models.User, profile: models.FinancialProfile, hardship: str) -> dict:
    """
    Fallback rule-based negotiation strategy and letter.
    """
    target_data = generate_settlement_prediction_fallback(loan, profile, hardship)
    percent = target_data["suggested_percent"]
    target_amt = target_data["predicted_amount"]

    strategy = (
        f"### Negotiation Strategy for {loan.LenderName} ({loan.LoanType} Loan)\n\n"
        f"1. **Hardship Documentation**: Gather official proof of '{hardship}' (e.g., medical logs, employment changes, monthly bank accounts).\n"
        f"2. **Initial Phone Pitch**: Call {loan.LenderName}'s Loss Mitigation/Hardship division. State clearly that you are unable to sustain the current EMI of ${loan.EMI:,.2f} due to financial distress. Inform them you are seeking a one-time settlement.\n"
        f"3. **Opening Offer**: Propose a settlement offer of ${target_amt:,.2f} ({percent}% of balance). Explain that this is funded by family assistance or a one-time resource, and that you have no other funds.\n"
        f"4. **Stand Firm**: Emphasize your monthly cash surplus is ${profile.MonthlySurplus:,.2f}, leaving you with no additional capacity. If they request a structured payment, aim for a 3-month installment settlement.\n"
        f"5. **Written Agreement**: NEVER pay a single cent until you receive a formal 'Settlement Agreement Letter' stating the account is 'Settled in Full' upon receipt of the target amount."
    )

    letter = (
        f"Date: {datetime.now().strftime('%B %d, %Y')}\n"
        f"From:\n"
        f"  {user.Name}\n"
        f"  Email: {user.Email}\n\n"
        f"To:\n"
        f"  {loan.LenderName}\n"
        f"  Hardship & Loss Mitigation Department\n\n"
        f"Subject: Settlement Proposal & Hardship Statement - Account ID: Loan #{loan.LoanID}\n\n"
        f"Dear Loss Mitigation Team,\n\n"
        f"I am writing this letter to request a formal hardship debt settlement for my outstanding {loan.LoanType} account. "
        f"Currently, my outstanding balance stands at ${loan.OutstandingAmount:,.2f}. Due to severe financial hardship caused directly by "
        f"\"{hardship}\", I am no longer able to service my regular monthly payment obligations of ${loan.EMI:,.2f}.\n\n"
        f"To provide visibility into my situation, my current monthly income is ${user.MonthlyIncome:,.2f}, while my essential expenses total ${user.MonthlyExpenses:,.2f}. "
        f"After accounting for my necessary monthly liabilities, I am left with a surplus of ${profile.MonthlySurplus:,.2f}, which makes my ongoing payments impossible. My account has already fallen {loan.OverdueMonths} month(s) into arrears.\n\n"
        f"I am fully committed to resolving this liability in good faith. I have managed to secure a one-time, lump-sum fund of ${target_amt:,.2f} with assistance from my family. "
        f"I request that you accept this amount, which represents {percent}% of my outstanding balance, as full and final settlement of this debt.\n\n"
        f"Upon acceptance, I request a written agreement confirming that upon receipt of this payment, my account will be closed and reported to credit bureaus as 'settled in full' or 'paid in full' with a zero balance.\n\n"
        f"Thank you for your understanding and cooperation. I look forward to your response.\n\n"
        f"Sincerely,\n\n"
        f"{user.Name}"
    )

    return {
        "strategy": strategy,
        "letter": letter
    }

def get_negotiation_package(loan: models.Loan, user: models.User, profile: models.FinancialProfile, hardship: str) -> dict:
    """
    Generates negotiation strategy and letter via Gemini or fallback rule-based engine.
    """
    if not GEMINI_API_KEY:
        return generate_negotiation_fallback(loan, user, profile, hardship)

    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = (
            f"You are a debt negotiation specialist. Analyze this borrower profile:\n"
            f"- Borrower Name: {user.Name}\n"
            f"- Email: {user.Email}\n"
            f"- Lender: {loan.LenderName}\n"
            f"- Loan Type: {loan.LoanType}\n"
            f"- Outstanding Balance: ${loan.OutstandingAmount:,.2f}\n"
            f"- Monthly EMI: ${loan.EMI:,.2f}\n"
            f"- Interest Rate: {loan.InterestRate}%\n"
            f"- Overdue Duration: {loan.OverdueMonths} months\n"
            f"- Monthly Income: ${user.MonthlyIncome:,.2f}\n"
            f"- Monthly Expenses: ${user.MonthlyExpenses:,.2f}\n"
            f"- Monthly Surplus: ${profile.MonthlySurplus:,.2f}\n"
            f"- Hardship: {hardship}\n\n"
            f"Generate a customized negotiation package. The package must contain:\n"
            f"1. A step-by-step negotiation strategy (in markdown format, specifying exact speaking points and tactics for this lender/loan)\n"
            f"2. A professional hardship settlement proposal letter (written in full, formal business format, addressed to the lender, using the borrower's figures and referencing the hardship)\n\n"
            f"Provide your response ONLY as a JSON object matching this schema (do not include markdown block ticks around the JSON or explanations outside of it):\n"
            f"{{\n"
            f"  \"strategy\": \"# Markdown of Strategy...\",\n"
            f"  \"letter\": \"Dear Loss Mitigation Team...\"\n"
            f"}}"
        )

        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Clean JSON format if model wraps it
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()

        data = json.loads(text)
        return {
            "strategy": data.get("strategy", ""),
            "letter": data.get("letter", "")
        }
    except Exception as e:
        print(f"Gemini Negotiation error: {e}. Falling back to rule-based engine.")
        return generate_negotiation_fallback(loan, user, profile, hardship)
