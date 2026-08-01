const BASE_URL = "http://localhost:8000";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Authentication
  async register(name, email, password, income, expenses) {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Name: name,
        Email: email,
        Password: password,
        MonthlyIncome: parseFloat(income) || 0,
        MonthlyExpenses: parseFloat(expenses) || 0,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Registration failed");
    }
    return res.json();
  },

  async login(email, password) {
    // FastAPI OAuth2PasswordRequestForm expects application/x-www-form-urlencoded
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Login failed");
    }
    const data = await res.json();
    localStorage.setItem("token", data.access_token);
    return data;
  },

  logout() {
    localStorage.removeItem("token");
  },

  isLoggedIn() {
    return !!localStorage.getItem("token");
  },

  async getMe() {
    const res = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch user info");
    return res.json();
  },

  // Financial Profile
  async getProfile() {
    const res = await fetch(`${BASE_URL}/api/financials/profile`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch financial profile");
    return res.json();
  },

  async updateProfile(name, email, income, expenses) {
    const res = await fetch(`${BASE_URL}/api/financials/profile`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({
        Name: name,
        Email: email,
        MonthlyIncome: income !== "" ? parseFloat(income) : undefined,
        MonthlyExpenses: expenses !== "" ? parseFloat(expenses) : undefined,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Failed to update profile");
    }
    return res.json();
  },

  // Loans CRUD
  async getLoans() {
    const res = await fetch(`${BASE_URL}/api/loans`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch loans");
    return res.json();
  },

  async createLoan(lender, type, outstanding, rate, emi, overdue) {
    const res = await fetch(`${BASE_URL}/api/loans`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        LenderName: lender,
        LoanType: type,
        OutstandingAmount: parseFloat(outstanding) || 0,
        InterestRate: parseFloat(rate) || 0,
        EMI: parseFloat(emi) || 0,
        OverdueMonths: parseInt(overdue) || 0,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Failed to create loan");
    }
    return res.json();
  },

  async updateLoan(id, lender, type, outstanding, rate, emi, overdue) {
    const res = await fetch(`${BASE_URL}/api/loans/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({
        LenderName: lender,
        LoanType: type,
        OutstandingAmount: parseFloat(outstanding) || 0,
        InterestRate: parseFloat(rate) || 0,
        EMI: parseFloat(emi) || 0,
        OverdueMonths: parseInt(overdue) || 0,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Failed to update loan");
    }
    return res.json();
  },

  async deleteLoan(id) {
    const res = await fetch(`${BASE_URL}/api/loans/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to delete loan");
    return res.json();
  },

  // AI Actions
  async predictSettlement(loanId, hardshipReason) {
    const res = await fetch(`${BASE_URL}/api/settlement/predict/${loanId}`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ HardshipReason: hardshipReason }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Settlement prediction failed");
    }
    return res.json();
  },

  async generateNegotiation(loanId, hardshipReason) {
    const res = await fetch(`${BASE_URL}/api/negotiation/generate`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        LoanID: parseInt(loanId),
        HardshipReason: hardshipReason,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Negotiation strategy generation failed");
    }
    return res.json();
  },

  // History logs
  async getHistory() {
    const res = await fetch(`${BASE_URL}/api/history`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch query logs");
    return res.json();
  },

  async getNegotiationHistory() {
    const res = await fetch(`${BASE_URL}/api/negotiation/history`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch negotiation logs");
    return res.json();
  },
};
