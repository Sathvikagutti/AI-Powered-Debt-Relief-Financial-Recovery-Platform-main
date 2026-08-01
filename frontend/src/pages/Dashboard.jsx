import React, { useState } from "react";
import { api } from "../api";
import {
  Plus, Edit2, Trash2, DollarSign, Percent, AlertTriangle,
  TrendingDown, ArrowRight, X, Briefcase
} from "lucide-react";

const STAT_CARDS = (totalDebt, surplus, emiRatio, stress) => [
  {
    label: "Total Outstanding Debt",
    value: `$${totalDebt.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`,
    sub: "Across all accounts",
    iconClass: "icon-rose",
    Icon: TrendingDown,
    valColor: "var(--rose)",
  },
  {
    label: "Monthly Cash Surplus",
    value: `$${(surplus ?? 0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`,
    sub: "After expenses & EMIs",
    iconClass: "icon-teal",
    Icon: DollarSign,
    valColor: (surplus ?? 0) >= 0 ? "var(--teal)" : "var(--rose)",
  },
  {
    label: "EMI-to-Income Ratio",
    value: `${((emiRatio ?? 0) * 100).toFixed(1)}%`,
    sub: "Safe limit < 35%",
    iconClass: "icon-amber",
    Icon: Percent,
    valColor: (emiRatio ?? 0) > 0.35 ? "var(--rose)" : "var(--amber)",
  },
  {
    label: "Debt Stress Level",
    value: stress ?? "N/A",
    sub: "Based on EMI & overdue",
    iconClass: "icon-violet",
    Icon: AlertTriangle,
    isBadge: true,
  },
];

const STRESS_BADGE = {
  Low:      "badge-success",
  Moderate: "badge-warning",
  High:     "badge-danger",
  Severe:   "badge-danger",
};

export default function Dashboard({ loans, profile, user, refreshData, navigateTo }) {
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [error,     setError]     = useState("");
  const [loading,   setLoading]   = useState(false);

  const [lender,      setLender]      = useState("");
  const [type,        setType]        = useState("Credit Card");
  const [outstanding, setOutstanding] = useState("");
  const [rate,        setRate]        = useState("");
  const [emi,         setEmi]         = useState("");
  const [overdue,     setOverdue]     = useState("0");

  const reset = () => {
    setLender(""); setType("Credit Card"); setOutstanding("");
    setRate(""); setEmi(""); setOverdue("0"); setError(""); setEditing(null);
  };

  const openAdd = () => { reset(); setShowModal(true); };

  const openEdit = (loan) => {
    setEditing(loan);
    setLender(loan.LenderName);      setType(loan.LoanType);
    setOutstanding(String(loan.OutstandingAmount));
    setRate(String(loan.InterestRate));
    setEmi(String(loan.EMI));        setOverdue(String(loan.OverdueMonths));
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this loan record?")) return;
    try { await api.deleteLoan(id); refreshData(); }
    catch (e) { alert(e.message); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      if (editing) await api.updateLoan(editing.LoanID, lender, type, outstanding, rate, emi, overdue);
      else         await api.createLoan(lender, type, outstanding, rate, emi, overdue);
      reset(); setShowModal(false); refreshData();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const totalDebt = loans.reduce((a, l) => a + l.OutstandingAmount, 0);
  const statCards = STAT_CARDS(totalDebt, profile?.MonthlySurplus, profile?.EMI_Ratio, profile?.StressLevel);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">
              Good day, <span className="text-gradient">{user?.Name?.split(" ")[0]}</span> 👋
            </h1>
            <p className="page-subtitle">Here's your financial recovery overview for today.</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add Loan Account
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid-4 mb-24">
        {statCards.map(({ label, value, sub, iconClass, Icon, valColor, isBadge }) => (
          <div className="stat-card" key={label}>
            <div className="stat-card-top">
              <span className="stat-label">{label}</span>
              <div className={`card-icon ${iconClass}`}>
                <Icon size={18} />
              </div>
            </div>
            {isBadge
              ? <div style={{ marginTop: "4px" }}>
                  <span className={`badge ${STRESS_BADGE[value] ?? "badge-violet"}`}
                    style={{ fontSize: "0.875rem", padding: "6px 14px" }}>
                    {value}
                  </span>
                </div>
              : <div className="stat-value" style={{ color: valColor ?? "var(--text-900)" }}>{value}</div>
            }
            <div className="stat-footer">{sub}</div>
          </div>
        ))}
      </div>

      {/* Loans Table */}
      <div className="card">
        <div className="card-body-lg">
          <div className="flex items-center justify-between mb-16">
            <div>
              <h2 className="card-title">Active Loan Accounts</h2>
              <p className="card-subtitle">{loans.length} loan{loans.length !== 1 ? "s" : ""} tracked</p>
            </div>
          </div>

          {loans.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Briefcase size={28}/></div>
              <p className="empty-title">No loan accounts added yet</p>
              <p className="empty-desc">Add your first loan to start calculating personalized settlement values and AI recommendations.</p>
              <button className="btn btn-primary" onClick={openAdd}>
                <Plus size={16}/> Add Your First Loan
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Lender Name</th>
                    <th>Loan Type</th>
                    <th>Outstanding</th>
                    <th>Interest Rate</th>
                    <th>Monthly EMI</th>
                    <th>Overdue</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map(loan => (
                    <tr key={loan.LoanID}>
                      <td className="td-bold">{loan.LenderName}</td>
                      <td>
                        <span className="badge badge-violet">{loan.LoanType}</span>
                      </td>
                      <td className="td-bold">${loan.OutstandingAmount.toLocaleString(undefined,{minimumFractionDigits:2})}</td>
                      <td>{loan.InterestRate}%</td>
                      <td>${loan.EMI.toLocaleString()}</td>
                      <td>
                        <span className={`badge ${loan.OverdueMonths > 0 ? "badge-danger" : "badge-success"}`}>
                          {loan.OverdueMonths > 0 ? `${loan.OverdueMonths} mo overdue` : "Current"}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-8">
                          <button className="btn btn-ghost btn-icon btn-sm" title="Edit"
                            onClick={() => openEdit(loan)}>
                            <Edit2 size={15}/>
                          </button>
                          <button className="btn btn-danger-ghost btn-icon btn-sm" title="Delete"
                            onClick={() => handleDelete(loan.LoanID)}>
                            <Trash2 size={15}/>
                          </button>
                          <button className="btn btn-primary btn-sm"
                            onClick={() => navigateTo("predictor", loan)}>
                            Settle <ArrowRight size={13}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box">
            <div className="modal-header">
              <h3 className="modal-title">{editing ? "Edit Loan Record" : "Add Loan Account"}</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => { setShowModal(false); reset(); }}>
                <X size={18}/>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}

                <div className="grid-2" style={{ gap: "16px" }}>
                  <div className="form-group">
                    <label className="form-label">Lender / Bank Name</label>
                    <input type="text" required placeholder="e.g. Chase Bank"
                      className="form-input" value={lender} onChange={e => setLender(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Loan Type</label>
                    <select className="form-input" value={type} onChange={e => setType(e.target.value)}>
                      <option>Credit Card</option>
                      <option>Personal Loan</option>
                      <option>Student Loan</option>
                      <option>Medical Debt</option>
                      <option>Auto Loan</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Outstanding Amount ($)</label>
                    <input type="number" step="0.01" min="0" required placeholder="10000"
                      className="form-input" value={outstanding} onChange={e => setOutstanding(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Interest Rate (%)</label>
                    <input type="number" step="0.01" min="0" required placeholder="18.99"
                      className="form-input" value={rate} onChange={e => setRate(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Monthly EMI ($)</label>
                    <input type="number" step="0.01" min="0" required placeholder="350"
                      className="form-input" value={emi} onChange={e => setEmi(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Overdue Months</label>
                    <input type="number" min="0" required placeholder="0"
                      className="form-input" value={overdue} onChange={e => setOverdue(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline"
                  onClick={() => { setShowModal(false); reset(); }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><div className="spinner spinner-sm"/>Saving…</> : editing ? "Update Loan" : "Add Loan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
