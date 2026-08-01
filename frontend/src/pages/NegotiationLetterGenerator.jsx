import React, { useState, useEffect } from "react";
import { api } from "../api";
import { FileText, Copy, Download, CheckCircle, Sparkles, MessageSquare } from "lucide-react";

const HARDSHIP_OPTIONS = [
  "Severe Medical Emergency / Illness",
  "Involuntary Job Loss / Layoff",
  "Reduction in Monthly Hours / Income",
  "Divorce / Family Split Expenses",
  "Unexpected Emergency Home Repairs",
  "Business Liquidation or Failure",
];

export default function NegotiationLetterGenerator({ loans, preselectedLoan, refreshData }) {
  const [loanId,   setLoanId]   = useState("");
  const [hardship, setHardship] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState(null);
  const [error,    setError]    = useState("");
  const [copied,   setCopied]   = useState(false);

  useEffect(() => {
    if (preselectedLoan)       setLoanId(String(preselectedLoan.LoanID));
    else if (loans.length > 0) setLoanId(String(loans[0].LoanID));
  }, [preselectedLoan, loans]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!loanId)   { setError("Please select a loan account."); return; }
    if (!hardship) { setError("Please describe or select a hardship reason."); return; }
    setLoading(true); setError(""); setResult(null); setCopied(false);
    try {
      const data = await api.generateNegotiation(loanId, hardship);
      setResult(data);
      if (refreshData) refreshData();
    } catch (err) { setError(err.message || "Letter generation failed."); }
    finally { setLoading(false); }
  };

  const handleCopy = () => {
    if (!result?.NegotiationLetter) return;
    navigator.clipboard.writeText(result.NegotiationLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    if (!result?.NegotiationLetter) return;
    const loan = loans.find(l => String(l.LoanID) === loanId);
    const name = `${loan?.LenderName?.replace(/\s+/g,"_") ?? "Lender"}_Settlement_Letter.txt`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([result.NegotiationLetter],{type:"text/plain"}));
    a.download = name;
    a.click();
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI Negotiation Letters</h1>
        <p className="page-subtitle">Generate bank-specific hardship letters and negotiation playbooks powered by Gemini AI.</p>
      </div>

      <div className="split-layout" style={{ alignItems:"flex-start" }}>
        {/* ─── INPUT PANEL ─── */}
        <div className="split-sidebar">
          <div className="card">
            <div className="card-body-lg">
              <div className="card-header">
                <div className="card-icon icon-violet"><FileText size={18}/></div>
                <div>
                  <div className="card-title">Letter Parameters</div>
                  <div className="card-subtitle">Configure the AI generation context.</div>
                </div>
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <form onSubmit={handleGenerate}>
                <div className="form-group">
                  <label className="form-label">Target Loan Account</label>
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
                  <label className="form-label">Custom Hardship Details <span className="text-muted">(recommended)</span></label>
                  <textarea className="form-input" value={hardship}
                    onChange={e => setHardship(e.target.value)}
                    placeholder="Describe your situation in detail. Include dates, amounts, and any supporting context…"
                    style={{ minHeight:"140px" }}/>
                  <div className="form-hint">More detail = more persuasive letter.</div>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading
                    ? <><div className="spinner spinner-sm"/>Drafting Letter…</>
                    : <><Sparkles size={15}/>Generate Hardship Letter</>}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ─── RESULTS ─── */}
        <div className="split-main">
          {!loading && !result && (
            <div className="card">
              <div className="loading-state" style={{ minHeight:"420px" }}>
                <div className="empty-icon"><FileText size={28}/></div>
                <p className="empty-title">No letter generated yet</p>
                <p className="empty-desc">Configure the parameters on the left and click "Generate Hardship Letter" to draft your AI-powered documents.</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="card">
              <div className="loading-state" style={{ minHeight:"420px" }}>
                <div className="spinner"/>
                <p>Gemini AI is drafting your hardship letter…</p>
              </div>
            </div>
          )}

          {!loading && result && (
            <div style={{ display:"flex", flexDirection:"column", gap:"20px" }}>
              {/* Strategy card */}
              <div className="card">
                <div className="card-body-lg">
                  <div className="card-header">
                    <div className="card-icon icon-amber"><MessageSquare size={18}/></div>
                    <div>
                      <div className="card-title">Negotiation Strategy Guide</div>
                      <div className="card-subtitle">AI-generated tactical approach for your lender.</div>
                    </div>
                  </div>
                  <div style={{ fontSize:"0.875rem", color:"var(--text-700)",
                                lineHeight:"1.7", maxHeight:"260px",
                                overflowY:"auto", paddingRight:"4px" }}>
                    {result.NegotiationStrategy.split("\n").map((line, i) => {
                      const trimmed = line.trim();
                      if (!trimmed) return null;
                      if (trimmed.startsWith("###")) return (
                        <h4 key={i} style={{ fontFamily:"var(--font-display)", fontSize:"0.95rem",
                                             fontWeight:700, color:"var(--violet)",
                                             marginTop:"16px", marginBottom:"6px" }}>
                          {trimmed.replace(/^###\s*/,"")}
                        </h4>
                      );
                      if (/^\d+\./.test(trimmed)) return (
                        <div key={i} style={{ display:"flex", gap:"10px",
                                              marginBottom:"10px", paddingLeft:"4px" }}>
                          <div style={{ width:"4px", background:"var(--violet)",
                                        borderRadius:"2px", flexShrink:0, alignSelf:"stretch" }}/>
                          <span>{trimmed}</span>
                        </div>
                      );
                      return <p key={i} style={{ marginBottom:"8px", color:"var(--text-500)" }}>{trimmed}</p>;
                    })}
                  </div>
                </div>
              </div>

              {/* Letter card */}
              <div className="card">
                <div className="card-body-lg">
                  <div style={{ display:"flex", alignItems:"center",
                                justifyContent:"space-between", marginBottom:"20px",
                                paddingBottom:"16px", borderBottom:"1px solid var(--border)",
                                gap:"12px", flexWrap:"wrap" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                      <div className="card-icon icon-teal" style={{ width:"36px", height:"36px" }}>
                        <Sparkles size={16}/>
                      </div>
                      <div>
                        <div className="card-title">Hardship Proposal Letter</div>
                        <div className="card-subtitle">Ready to send to your lender.</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:"8px" }}>
                      <button className="btn btn-outline btn-sm" onClick={handleCopy}>
                        {copied
                          ? <><CheckCircle size={14} color="var(--teal)"/>Copied!</>
                          : <><Copy size={14}/>Copy</>}
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={handleDownload}>
                        <Download size={14}/>Save .txt
                      </button>
                    </div>
                  </div>
                  <textarea
                    readOnly
                    value={result.NegotiationLetter}
                    style={{ width:"100%", minHeight:"360px",
                             fontFamily:"'Courier New', Courier, monospace",
                             fontSize:"0.8rem", lineHeight:"1.65",
                             color:"var(--text-700)", background:"#f8f9fc",
                             border:"1.5px solid var(--border)", borderRadius:"10px",
                             padding:"18px", resize:"vertical", outline:"none" }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
