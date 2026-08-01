import React, { useState } from "react";
import { api } from "../api";
import { DollarSign, HeartPulse, TrendingUp, AlertCircle, RefreshCw, CheckCircle } from "lucide-react";

const ADVISORY = {
  Low: {
    badgeClass: "badge-success",
    title: "Healthy Financial Position",
    desc: "Your debt load is well within control. Focus on building a 3–6 month emergency fund and making small prepayments to eliminate debt faster.",
    steps: [
      "Maintain your current payment schedule consistently.",
      "Automate monthly emergency fund deposits (aim for 10% of income).",
      "Consider snowball method: pay smallest balance first for momentum.",
    ],
  },
  Moderate: {
    badgeClass: "badge-warning",
    title: "Elevated Debt Leverage",
    desc: "A significant portion of income goes toward debt. Positive surplus exists — but discretionary spending should be audited.",
    steps: [
      "Review and cancel unused subscriptions and recurring charges.",
      "Explore refinancing options to reduce your weighted average interest.",
      "Apply the avalanche method: target highest-interest debt first.",
    ],
  },
  High: {
    badgeClass: "badge-danger",
    title: "High Risk Threshold",
    desc: "Your debt ratios have crossed critical levels. Your savings buffer is thin. Immediate mitigation is necessary.",
    steps: [
      "Contact lenders directly to request EMI restructures or deferrals.",
      "Avoid new credit inquiries, cards, or balance transfers.",
      "Prepare hardship documentation for formal settlement proposals.",
    ],
  },
  Severe: {
    badgeClass: "badge-danger",
    title: "Critical Financial Distress",
    desc: "EMIs may be exceeding income capacity or deep arrears exist. Lump-sum settlements or structured programs are required immediately.",
    steps: [
      "Prioritize essential expenses (rent, food, utilities) above unsecured debt.",
      "Draft formal hardship proposals requesting 30–50% balance reductions.",
      "Always obtain written agreements from collectors before making payments.",
    ],
  },
};

export default function FinancialHealthTracker({ user, profile, refreshData }) {
  const [income,   setIncome]   = useState(String(user?.MonthlyIncome ?? ""));
  const [expenses, setExpenses] = useState(String(user?.MonthlyExpenses ?? ""));
  const [loading,  setLoading]  = useState(false);
  const [message,  setMessage]  = useState("");
  const [error,    setError]    = useState("");

  const handleUpdate = async (e) => {
    e.preventDefault(); setLoading(true); setMessage(""); setError("");
    try {
      await api.updateProfile(user.Name, user.Email, income, expenses);
      setMessage("Financial profile updated successfully!");
      refreshData();
    } catch (err) { setError(err.message || "Update failed."); }
    finally { setLoading(false); }
  };

  const adv = ADVISORY[profile?.StressLevel] ?? ADVISORY["Low"];
  const emiPct  = ((profile?.EMI_Ratio  ?? 0) * 100).toFixed(1);
  const dtiPct  = ((profile?.DTI_Ratio  ?? 0) * 100).toFixed(1);
  const surplus = (profile?.MonthlySurplus ?? 0);
  const surplusPositive = surplus >= 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Financial Health Tracker</h1>
        <p className="page-subtitle">Analyze debt ratios, forecast cash flow, and get AI-powered recommendations.</p>
      </div>

      {/* Top Row */}
      <div className="grid-2 mb-24" style={{ alignItems: "start" }}>

        {/* Budget Update Card */}
        <div className="card">
          <div className="card-body-lg">
            <div className="card-header">
              <div className="card-icon icon-violet"><DollarSign size={18}/></div>
              <div>
                <div className="card-title">Adjust Monthly Budget</div>
                <div className="card-subtitle">Recalculate stress index with updated figures.</div>
              </div>
            </div>

            {message && <div className="alert alert-success"><CheckCircle size={16}/>{message}</div>}
            {error   && <div className="alert alert-error"><AlertCircle size={16}/>{error}</div>}

            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label">Monthly Gross Income ($)</label>
                <div className="input-wrap">
                  <DollarSign size={16} className="input-icon"/>
                  <input type="number" min="0" required placeholder="5000"
                    className="form-input with-icon" value={income}
                    onChange={e => setIncome(e.target.value)}/>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Essential Monthly Expenses ($)</label>
                <div className="input-wrap">
                  <DollarSign size={16} className="input-icon"/>
                  <input type="number" min="0" required placeholder="2500"
                    className="form-input with-icon" value={expenses}
                    onChange={e => setExpenses(e.target.value)}/>
                </div>
                <div className="form-hint">Include rent, groceries, insurance & utilities — excluding EMIs.</div>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? <><div className="spinner spinner-sm"/>&nbsp;Updating…</> : <><RefreshCw size={15}/>&nbsp;Recalculate Ratios</>}
              </button>
            </form>
          </div>
        </div>

        {/* Ratios Card */}
        <div className="card">
          <div className="card-body-lg">
            <div className="card-header">
              <div className="card-icon icon-teal"><TrendingUp size={18}/></div>
              <div>
                <div className="card-title">Core Debt Ratios</div>
                <div className="card-subtitle">Key parameters lenders use to evaluate your risk.</div>
              </div>
            </div>

            {/* EMI Ratio */}
            <div className="progress-block mb-16">
              <div className="progress-row">
                <span className="progress-label">EMI-to-Income Ratio</span>
                <span className="progress-val"
                  style={{ color: parseFloat(emiPct) > 35 ? "var(--rose)" : "var(--teal)" }}>
                  {emiPct}%
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill fill-violet"
                  style={{ width: `${Math.min(parseFloat(emiPct), 100)}%` }}/>
              </div>
              <div className="form-hint" style={{ marginTop: "6px" }}>Safe threshold: &lt; 35%</div>
            </div>

            {/* DTI Ratio */}
            <div className="progress-block mb-16">
              <div className="progress-row">
                <span className="progress-label">Debt-to-Income (DTI) Ratio</span>
                <span className="progress-val"
                  style={{ color: parseFloat(dtiPct) > 40 ? "var(--rose)" : "var(--amber)" }}>
                  {dtiPct}%
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill fill-amber"
                  style={{ width: `${Math.min(parseFloat(dtiPct), 100)}%` }}/>
              </div>
              <div className="form-hint" style={{ marginTop: "6px" }}>Safe threshold: &lt; 40%</div>
            </div>

            <div className="metric-row">
              <div className="metric-info">
                <div className="metric-name">Net Monthly Surplus</div>
                <div className="metric-desc">Cash remaining after all expenses and EMIs.</div>
              </div>
              <div className="metric-pill"
                style={{ color: surplusPositive ? "var(--teal)" : "var(--rose)",
                         borderColor: surplusPositive ? "#99f6e4" : "#fecdd3",
                         background: surplusPositive ? "var(--teal-lt)" : "var(--rose-lt)" }}>
                ${surplus.toLocaleString(undefined,{minimumFractionDigits:2})}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advisory Card */}
      <div className="card">
        <div className="card-body-lg">
          <div className="card-header" style={{ marginBottom: "24px" }}>
            <div className="card-icon icon-amber"><HeartPulse size={18}/></div>
            <div style={{ flex: 1 }}>
              <div className="card-title">Adaptive Advisory Program</div>
              <div className="card-subtitle">Personalized recovery guidance based on your current stress level.</div>
            </div>
            <span className={`badge ${adv.badgeClass}`}
              style={{ fontSize: "0.78rem", padding: "5px 14px" }}>
              {profile?.StressLevel ?? "—"} Stress
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "32px" }}>
            <div>
              <h3 style={{ fontFamily:"var(--font-display)", fontSize:"1.05rem", fontWeight:700,
                           color:"var(--text-900)", marginBottom:"10px" }}>
                {adv.title}
              </h3>
              <p style={{ fontSize:"0.9rem", color:"var(--text-500)", lineHeight:"1.65" }}>
                {adv.desc}
              </p>
            </div>

            <div style={{ background:"#f8f9fc", border:"1px solid var(--border)",
                          borderRadius:"12px", padding:"20px" }}>
              <div style={{ fontSize:"0.72rem", fontWeight:700, textTransform:"uppercase",
                            letterSpacing:"0.07em", color:"var(--text-500)", marginBottom:"14px" }}>
                Recommended Action Steps
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                {adv.steps.map((step, i) => (
                  <div key={i} style={{ display:"flex", gap:"10px", alignItems:"flex-start" }}>
                    <div style={{ width:"22px", height:"22px", borderRadius:"50%",
                                  background:"var(--violet-lt)", color:"var(--violet)",
                                  display:"flex", alignItems:"center", justifyContent:"center",
                                  fontSize:"0.72rem", fontWeight:700, flexShrink:0 }}>
                      {i + 1}
                    </div>
                    <span style={{ fontSize:"0.85rem", color:"var(--text-700)", lineHeight:"1.55" }}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
