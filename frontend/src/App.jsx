import React, { useState, useEffect } from "react";
import { api } from "./api";
import LoginRegister from "./pages/LoginRegister";
import Dashboard from "./pages/Dashboard";
import FinancialHealthTracker from "./pages/FinancialHealthTracker";
import SettlementPredictor from "./pages/SettlementPredictor";
import NegotiationLetterGenerator from "./pages/NegotiationLetterGenerator";
import AIHistory from "./pages/AIHistory";
import {
  Shield, LayoutDashboard, HeartPulse, Scale, FileText,
  Clock, LogOut, Menu, X, AlertCircle
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard",  label: "Dashboard",           icon: LayoutDashboard },
  { id: "health",     label: "Financial Health",     icon: HeartPulse },
  { id: "predictor",  label: "Settlement Predictor", icon: Scale },
  { id: "negotiator", label: "Negotiation Letters",  icon: FileText },
  { id: "history",    label: "AI History",           icon: Clock },
];

export default function App() {
  const [user, setUser]               = useState(null);
  const [loans, setLoans]             = useState([]);
  const [profile, setProfile]         = useState(null);
  const [preselectedLoan, setPreselect] = useState(null);
  const [page, setPage]               = useState("dashboard");
  const [loading, setLoading]         = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogout, setShowLogout]   = useState(false);   // ← logout confirm

  useEffect(() => {
    if (api.isLoggedIn()) fetchData();
    else setLoading(false);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [u, l, p] = await Promise.all([api.getMe(), api.getLoans(), api.getProfile()]);
      setUser(u); setLoans(l); setProfile(p);
    } catch {
      api.logout(); setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    try {
      const [u, l, p] = await Promise.all([api.getMe(), api.getLoans(), api.getProfile()]);
      setUser(u); setLoans(l); setProfile(p);
    } catch (e) { console.error(e); }
  };

  const navigate = (target, loan = null) => {
    setPreselect(loan);
    setPage(target);
    setSidebarOpen(false);
  };

  /* Opens the confirmation modal */
  const requestLogout = () => setShowLogout(true);

  /* Actually logs out after confirmation */
  const confirmLogout = () => {
    api.logout();
    setUser(null); setLoans([]); setProfile(null);
    setPage("dashboard"); setShowLogout(false);
  };

  /* ── LOADING ── */
  if (loading) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
                  justifyContent:"center", minHeight:"100vh", gap:"16px", background:"var(--canvas)" }}>
      <div className="spinner" />
      <p className="text-muted" style={{ fontSize:"0.875rem" }}>Authenticating session…</p>
    </div>
  );

  /* ── AUTH ── */
  if (!user) return <LoginRegister onAuthSuccess={fetchData} />;

  /* ── MAIN APP ── */
  return (
    <div className="app-shell">

      {/* Mobile topbar */}
      <div className="mobile-topbar">
        <span className="mobile-logo">💜 AI Debt Shield</span>
        <button className="mobile-menu-btn" onClick={() => setSidebarOpen(o => !o)}>
          {sidebarOpen ? <X size={22}/> : <Menu size={22}/>}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
            <div className="sidebar-logo-icon">
              <Shield size={20} color="#fff" />
            </div>
            <div className="sidebar-logo-text" style={{ fontSize: "1.05rem" }}>AI Debt Shield</div>
          </div>
          <div style={{
            fontSize: "0.68rem",
            fontWeight: 500,
            color: "#6d6a9e",
            lineHeight: "1.45",
            paddingLeft: "2px",
            letterSpacing: "0.01em",
          }}>
            AI Powered Debt Relief &<br />Financial Recovery Platform
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Navigation</div>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <div key={id}
              className={`nav-item ${page === id ? "active" : ""}`}
              onClick={() => navigate(id)}>
              <Icon size={17} />
              <span>{label}</span>
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.Name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.Name}</div>
            <div className="sidebar-user-email">{user?.Email}</div>
          </div>
          <button className="sidebar-logout" onClick={requestLogout} title="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)}
          style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.3)", zIndex:40 }} />
      )}

      {/* ── LOGOUT CONFIRMATION MODAL ── */}
      {showLogout && (
        <div style={M.overlay} onClick={() => setShowLogout(false)}>
          <div style={M.box} onClick={e => e.stopPropagation()}>

            <div style={M.iconWrap}>
              <AlertCircle size={26} color="#7c3aed" />
            </div>

            <h3 style={M.title}>Sign out of AI Debt Shield?</h3>
            <p style={M.desc}>
              You'll be returned to the login screen.
              Your data is saved and will be here when you come back.
            </p>

            <div style={M.btnRow}>
              <button style={M.cancelBtn} onClick={() => setShowLogout(false)}>
                Cancel
              </button>
              <button style={M.signOutBtn} onClick={confirmLogout}>
                <LogOut size={15} /> Yes, sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="main-content">
        {page === "dashboard"  && <Dashboard loans={loans} profile={profile} user={user} refreshData={refresh} navigateTo={navigate} />}
        {page === "health"     && <FinancialHealthTracker user={user} profile={profile} refreshData={refresh} />}
        {page === "predictor"  && <SettlementPredictor loans={loans} preselectedLoan={preselectedLoan} navigateTo={navigate} />}
        {page === "negotiator" && <NegotiationLetterGenerator loans={loans} preselectedLoan={preselectedLoan} refreshData={refresh} />}
        {page === "history"    && <AIHistory />}
      </main>
    </div>
  );
}

/* Modal styles */
const M = {
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(15, 14, 35, 0.45)",
    backdropFilter: "blur(4px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 300, padding: "20px",
  },
  box: {
    background: "#ffffff",
    borderRadius: "18px",
    boxShadow: "0 20px 60px rgba(30,27,75,0.18)",
    padding: "36px 32px 28px",
    width: "100%", maxWidth: "360px",
    textAlign: "center",
    animation: "fadeUp 0.2s ease",
  },
  iconWrap: {
    width: "56px", height: "56px",
    background: "#ede9fe",
    borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    margin: "0 auto 20px",
  },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: "1.15rem", fontWeight: 700,
    color: "#0f172a", marginBottom: "10px",
  },
  desc: {
    fontSize: "0.875rem", color: "#64748b",
    lineHeight: "1.6", marginBottom: "28px",
  },
  btnRow: {
    display: "flex", gap: "10px",
  },
  cancelBtn: {
    flex: 1, padding: "12px",
    background: "#f1f5f9",
    border: "1.5px solid #e2e8f0",
    borderRadius: "9px",
    fontFamily: "var(--font-body)",
    fontSize: "0.9rem", fontWeight: 600,
    color: "#374151", cursor: "pointer",
  },
  signOutBtn: {
    flex: 1, padding: "12px",
    background: "#7c3aed",
    border: "none",
    borderRadius: "9px",
    fontFamily: "var(--font-body)",
    fontSize: "0.9rem", fontWeight: 600,
    color: "#ffffff", cursor: "pointer",
    display: "flex", alignItems: "center",
    justifyContent: "center", gap: "7px",
    boxShadow: "0 4px 12px rgba(124,58,237,0.3)",
  },
};
