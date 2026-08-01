import React, { useState, useEffect } from "react";
import { api } from "../api";
import { Scale, Sparkles, ShieldCheck, ArrowRight, CheckCircle } from "lucide-react";

const HARDSHIP_OPTIONS = [
  "Severe Medical Emergency / Illness",
  "Involuntary Job Loss / Layoff",
  "Reduction in Monthly Hours / Income",
  "Divorce / Family Split Expenses",
  "Unexpected Emergency Home Repairs",
  "Business Liquidation or Failure",
];

export default function SettlementPredictor({ loans, preselectedLoan, navigateTo }) {
  const [loanId,   setLoanId]   = useState("");
  const [hardship, setHardship] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState("");

  useEffect(() => {
    if (preselectedLoan)         setLoanId(String(preselectedLoan.LoanID));
    else if (loans.length > 0)   setLoanId(String(loans[0].LoanID));
  }, [preselectedLoan, loans]);

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!loanId)   { setError("Please select a loan account."); return; }
    if (!hardship) { setError("Please select or describe a hardship reason."); return; }
    setLoading(true); setError(""); setResult(null);
    try { setResult(await api.predictSettlement(loanId, hardship)); }
    catch (err) { setError(err.message || "Settlement prediction failed."); }
    finally { setLoading(false); }
  };

  const loan = loans.find(l => String(l.LoanID) === loanId);
  const riskColor = { Low: "var(--teal)", Medium: "var(--amber)", High: "var(--rose)" };

  const savings     = result && loan ? loan.OutstandingAmount - result.PredictedAmount : 0;
  const savingsPct  = result ? (100 - result.SuggestedSettlement).toFixed(0) : 0;
  const fillPct     = result ? result.SuggestedSettlement : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI Settlement Predictor</h1>
        <p className="page-subtitle">Forecast settlement targets and evaluate lender acceptance likelihood based on your hardship.</p>
      </div>

      <div className="split-layout">
        {/* ─── INPUT PANEL ─── */}
        <div className="split-sidebar">
          <div className="card">
            <div className="card-body-lg">
              <div className="card-header">
                <div className="card-icon icon-violet"><Scale size={18}/></div>
                <div>
                  <div className="card-title">Settlement Parameters</div>
                  <div className="card-subtitle">Configure loan & hardship details.</div>
                </div>
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <form onSubmit={handlePredict}>
                <div className="form-group">
                  <label className="form-label">Select Loan Account</label>
                  <select className="form-input" value={loanId}
                    onChange={e => { setLoanId(e.target.value); setResult(null); }}>
                    <option value="">— Choose a loan —</option>
                    {loans.map(l => (
                      <option key={l.LoanID} value={l.LoanID}>
                        {l.LenderName} · {l.LoanType} (${l.OutstandingAmount.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Hardship Category</label>
                  <select className="form-input" value={hardship}
                    onChange={e => setHardship(e.target.value)}>
                    <option value="">— Select hardship —</option>
                    {HARDSHIP_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Custom Details <span className="text-muted">(optional)</span></label>
                  <textarea className="form-input" value={hardship}
                    onChange={e => setHardship(e.target.value)}
                    placeholder="Describe your situation in detail…" style={{ minHeight: "96px" }}/>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading
                    ? <><div className="spinner spinner-sm"/>Analyzing…</>
                    : <><Sparkles size={15}/>Predict Settlement Target</>}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ─── RESULTS PANEL ─── */}
        <div className="split-main">
          {/* Empty state */}
          {!loading && !result && (
            <div className="card" style={{ height: "100%" }}>
              <div className="loading-state" style={{ minHeight: "400px" }}>
                <div className="empty-icon"><Scale size={28}/></div>
                <p className="empty-title">No prediction yet</p>
                <p className="empty-desc">Select a loan and hardship reason, then click "Predict Settlement Target" to run the AI analysis.</p>
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="card" style={{ height: "100%" }}>
              <div className="loading-state" style={{ minHeight: "400px" }}>
                <div className="spinner"/>
                <p>Gemini AI is analyzing lender write-off ratios…</p>
              </div>
            </div>
          )}

          {/* Results */}
          {!loading && result && loan && (
            <div className="card">
              <div className="card-body-lg">
                {/* Result header */}
                <div className="card-header">
                  <div className="card-icon icon-teal"><Sparkles size={18}/></div>
                  <div>
                    <div className="card-title">AI Analysis Results</div>
                    <div className="card-subtitle">Forecast for {loan.LenderName} · {loan.LoanType}</div>
                  </div>
                </div>

                {/* Balance Comparison */}
                <div style={{ background:"#f8f9fc", border:"1px solid var(--border)",
                              borderRadius:"12px", padding:"20px", marginBottom:"24px" }}>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"16px" }}>
                    <div>
                      <div style={{ fontSize:"0.72rem", fontWeight:700, textTransform:"uppercase",
                                    letterSpacing:"0.06em", color:"var(--text-500)", marginBottom:"5px" }}>
                        Original Balance
                      </div>
                      <div style={{ fontFamily:"var(--font-display)", fontSize:"1.4rem",
                                    fontWeight:700, color:"var(--rose)" }}>
                        ${loan.OutstandingAmount.toLocaleString(undefined,{minimumFractionDigits:2})}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize:"0.72rem", fontWeight:700, textTransform:"uppercase",
                                    letterSpacing:"0.06em", color:"var(--text-500)", marginBottom:"5px" }}>
                        Suggested Settlement
                      </div>
                      <div style={{ fontFamily:"var(--font-display)", fontSize:"1.4rem",
                                    fontWeight:700, color:"var(--teal)" }}>
                        ${result.PredictedAmount.toLocaleString(undefined,{minimumFractionDigits:2})}
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="progress-row">
                    <span className="progress-label">Settlement ratio</span>
                    <span className="progress-val">{fillPct}% of balance</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill fill-teal" style={{ width: `${fillPct}%` }}/>
                  </div>

                  {/* Savings tag */}
                  <div style={{ marginTop:"12px", display:"flex", alignItems:"center",
                                gap:"8px", color:"var(--teal)", fontSize:"0.875rem", fontWeight:600 }}>
                    <CheckCircle size={15}/>
                    Estimated savings: ${savings.toLocaleString(undefined,{minimumFractionDigits:2})} ({savingsPct}% off)
                  </div>
                </div>

                {/* Stat pills */}
                <div className="grid-2" style={{ gap:"16px", marginBottom:"24px" }}>
                  <div style={{ background:"#fafbfc", border:"1px solid var(--border)",
                                borderRadius:"12px", padding:"18px", textAlign:"center" }}>
                    <div style={{ fontSize:"0.72rem", fontWeight:700, textTransform:"uppercase",
                                  letterSpacing:"0.06em", color:"var(--text-500)", marginBottom:"8px" }}>
                      Target %
                    </div>
                    <div style={{ fontFamily:"var(--font-display)", fontSize:"2rem",
                                  fontWeight:700, color:"var(--teal)" }}>
                      {result.SuggestedSettlement}%
                    </div>
                    <div style={{ fontSize:"0.775rem", color:"var(--text-500)", marginTop:"4px" }}>
                      of total balance
                    </div>
                  </div>
                  <div style={{ background:"#fafbfc", border:"1px solid var(--border)",
                                borderRadius:"12px", padding:"18px", textAlign:"center" }}>
                    <div style={{ fontSize:"0.72rem", fontWeight:700, textTransform:"uppercase",
                                  letterSpacing:"0.06em", color:"var(--text-500)", marginBottom:"8px" }}>
                      Rejection Risk
                    </div>
                    <div style={{ fontFamily:"var(--font-display)", fontSize:"2rem",
                                  fontWeight:700, color: riskColor[result.RiskCategory] ?? "var(--text-900)" }}>
                      {result.RiskCategory}
                    </div>
                    <div style={{ fontSize:"0.775rem", color:"var(--text-500)", marginTop:"4px" }}>
                      lender rejection chance
                    </div>
                  </div>
                </div>

                {/* Justification */}
                <div style={{ background:"var(--violet-lt)", border:"1px solid #ddd6fe",
                              borderRadius:"12px", padding:"20px", marginBottom:"24px" }}>
                  <div style={{ display:"flex", gap:"10px", alignItems:"flex-start" }}>
                    <ShieldCheck size={18} color="var(--violet)" style={{ flexShrink:0, marginTop:"2px" }}/>
                    <div>
                      <div style={{ fontSize:"0.825rem", fontWeight:700, color:"var(--violet-dk)",
                                    marginBottom:"6px" }}>AI Justification</div>
                      <p style={{ fontSize:"0.875rem", color:"var(--text-700)", lineHeight:"1.6" }}>
                        {result.Justification}
                      </p>
                    </div>
                  </div>
                </div>

                <button className="btn btn-teal btn-block"
                  onClick={() => navigateTo("negotiator", loan)}>
                  Generate Negotiation Letter <ArrowRight size={15}/>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
