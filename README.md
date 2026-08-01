# AI Powered Debt Relief & Financial Recovery Platform

> An intelligent AI-powered web application built to simplify and automate the debt management and financial recovery process for borrowers.

---

## 📌 Project Overview

The **AI Powered Debt Relief & Financial Recovery Platform** enables users to manage loan details, analyze financial health, generate AI-powered negotiation strategies, and receive adaptive settlement recommendations through a secure and modern digital environment.

Built using **React.js**, **FastAPI**, **Python**, **SQLite**, **SQLAlchemy ORM**, and **Google Gemini API**, the system provides a responsive, scalable, and borrower-friendly interface with intelligent financial processing capabilities and real-time AI-assisted decision support.

---

## 🎯 Problem Statement

Borrowers facing financial hardship often lack the knowledge, tools, or access to negotiate debt settlements effectively. Traditional debt management is complex, expensive, and time-consuming. This platform bridges that gap using AI to provide:

- Automated debt stress analysis
- AI-generated settlement targets
- Professional negotiation letters
- Real-time financial health tracking

---

## 🚀 Features

### Scenario 1 — AI-Powered Settlement Recommendation
A borrower adds loan details (outstanding amount, EMI, overdue duration, monthly income). The system analyzes the financial profile and generates **personalized settlement recommendations** along with debt stress analysis and financial health insights.

### Scenario 2 — Intelligent Negotiation Letter Generation
Based on loan details and declared hardship reasons, the Gemini AI generates a **professional hardship letter** and **negotiation strategy playbook** tailored to the specific lender and loan type.

### Scenario 3 — Financial Health Monitoring
The platform tracks key financial ratios (EMI-to-Income, DTI), calculates monthly surplus, and classifies debt stress levels (Low / Moderate / High / Severe) with adaptive recovery guidance.

### Scenario 4 — AI History & Audit Logs
All AI interactions — settlement predictions and negotiation letter generations — are stored chronologically for user reference and transparency.

---

## 🛠️ Tech Stack

| Layer       | Technology                              |
|-------------|------------------------------------------|
| Frontend    | React.js (Vite), Lucide Icons, CSS       |
| Backend     | FastAPI, Python 3.10+                    |
| Database    | SQLite + SQLAlchemy ORM                  |
| AI Engine   | Google Gemini API (`gemini-2.5-flash`)   |
| Auth        | JWT (JSON Web Tokens) via `python-jose`  |
| Styling     | Custom CSS Design System (Inter + Space Grotesk fonts) |

---

## 📁 Project Structure

```
SMART_BRIDGE/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── models.py        # SQLAlchemy ORM models
│   │   ├── database.py      # DB connection setup
│   │   ├── auth.py          # JWT authentication
│   │   ├── ai.py            # Gemini AI integration
│   │   └── routers/         # API route handlers
│   │       ├── auth.py
│   │       ├── loans.py
│   │       ├── financials.py
│   │       ├── settlement.py
│   │       ├── negotiation.py
│   │       └── history.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Root app + sidebar + routing
│   │   ├── api.js           # API client (fetch wrappers)
│   │   ├── index.css        # Design system (tokens, layout, components)
│   │   └── pages/
│   │       ├── LoginRegister.jsx
│   │       ├── Dashboard.jsx
│   │       ├── FinancialHealthTracker.jsx
│   │       ├── SettlementPredictor.jsx
│   │       ├── NegotiationLetterGenerator.jsx
│   │       └── AIHistory.jsx
│   ├── index.html
│   └── package.json
│
├── .env.example             # Environment variable template
├── .gitignore
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- A Google Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))

---

### 1. Clone the Repository

```bash
git clone https://github.com/Sathvikagutti/AI-Powered-Debt-Relief-Financial-Recovery-Platform
.git
cd AI-Powered-Debt-Relief-Financial-Recovery-Platform

```

---

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Configure Environment Variables

```bash
# Go back to project root
cd ..

# Copy the example env file
copy .env.example .env       # Windows
cp .env.example .env         # macOS / Linux
```

#### Start the Backend Server

```bash
# From project root
backend\venv\Scripts\python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

The API will be available at: `http://127.0.0.1:8000`  
API Docs (Swagger UI): `http://127.0.0.1:8000/docs`

---

### 3. Frontend Setup

```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at: `http://localhost:5173`


## 📊 Database Models

| Table                  | Purpose                                |
|------------------------|----------------------------------------|
| `users`                | Registered borrower accounts           |
| `financial_profile`    | Income, expenses, EMI ratio, DTI       |
| `loans`                | Individual loan/debt records           |
| `settlement_prediction`| AI-generated settlement results        |
| `ai_negotiation`       | Generated negotiation strategies       |
| `ai_history`           | Audit log of all AI interactions       |

---

## 🧪 Running Tests

A backend integration test script is included:

```bash
# From project root (with backend running)
backend\venv\Scripts\python -m pytest
```

Or run the manual verification script:

```bash
backend\venv\Scripts\python verify_recovery_platform.py
```

---

## 👤 Author

**Sathvika Gutti**  
APSCHE Short-Term Virtual Internship Program  
AI Powered Debt Relief & Financial Recovery Platform  

---

## 📄 License

This project is submitted as part of the **APSCHE Short-Term Virtual Internship Program**.  
All rights reserved © 2026.
