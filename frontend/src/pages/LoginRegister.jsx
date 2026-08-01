import React, { useState } from "react";
import { api } from "../api";
import {
  Shield, Mail, Lock, User, DollarSign,
  ArrowRight, Eye, EyeOff, X, CheckCircle2, KeyRound
} from "lucide-react";

export default function LoginRegister({ onAuthSuccess }) {
  const [isLogin, setIsLogin]   = useState(true);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [showPass, setShowPass] = useState(false);

  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [income,   setIncome]   = useState("");
  const [expenses, setExpenses] = useState("");

  /* ── Forgot password modal state ── */
  const [showForgot, setShowForgot] = useState(false);
  const [fpEmail,    setFpEmail]    = useState("");
  const [fpSent,     setFpSent]     = useState(false);
  const [fpLoading,  setFpLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (isLogin) {
        await api.login(email, password);
      } else {
        await api.register(name, email, password, income, expenses);
        await api.login(email, password);
      }
      onAuthSuccess();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => { setIsLogin(v => !v); setError(""); };

  const openForgot = () => {
    setFpEmail(email); // pre-fill with whatever is in email field
    setFpSent(false);
    setShowForgot(true);
  };

  const closeForgot = () => { setShowForgot(false); setFpEmail(""); setFpSent(false); };

  /* Simulates sending a reset link (no backend endpoint exists, shows success UI) */
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!fpEmail) return;
    setFpLoading(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate network delay
    setFpSent(true);
    setFpLoading(false);
  };

  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* ── Header ── */}
        <div style={S.cardHeader}>
          <div style={S.headerTop}>
            <div style={S.logoIcon}><Shield size={18} color="#fff" strokeWidth={2.5} /></div>
            <span style={S.logoShort}>AI Debt Shield</span>
          </div>
          <h1 style={S.bigTitle}>
            <span style={S.titleLine1}>AI Powered</span>{" "}
            <span style={S.titleLine2}>Debt Relief &</span>
            <br />
            <span style={S.titleLine3}>Financial Recovery Platform</span>
          </h1>
          <div style={S.titleDivider} />
        </div>

        <h2 style={S.formHeading}>{isLogin ? "Sign in" : "Create account"}</h2>
        <p style={S.subtitle}>
          {isLogin ? "Welcome back. Enter your details below." : "Fill in your details to get started."}
        </p>

        {error && <div style={S.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={S.form}>
          {!isLogin && (
            <div style={S.field}>
              <label style={S.label}>Full Name</label>
              <div style={S.row}>
                <User size={15} style={S.ico} />
                <input type="text" required placeholder="John Doe"
                  style={S.input} value={name} onChange={e => setName(e.target.value)} />
              </div>
            </div>
          )}

          <div style={S.field}>
            <label style={S.label}>Email</label>
            <div style={S.row}>
              <Mail size={15} style={S.ico} />
              <input type="email" required placeholder="you@example.com"
                style={S.input} value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          <div style={S.field}>
            {/* Password label row with "Forgot password?" link */}
            <div style={S.labelRow}>
              <label style={S.label}>Password</label>
              {isLogin && (
                <button type="button" onClick={openForgot} style={S.forgotLink}>
                  Forgot password?
                </button>
              )}
            </div>
            <div style={S.row}>
              <Lock size={15} style={S.ico} />
              <input type={showPass ? "text" : "password"} required placeholder="••••••••"
                style={{ ...S.input, paddingRight: "42px" }}
                value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPass(v => !v)} style={S.eye}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div style={S.twoCol}>
              <div style={S.field}>
                <label style={S.label}>Monthly Income ($)</label>
                <div style={S.row}>
                  <DollarSign size={15} style={S.ico} />
                  <input type="number" min="0" required placeholder="5000"
                    style={S.input} value={income} onChange={e => setIncome(e.target.value)} />
                </div>
              </div>
              <div style={S.field}>
                <label style={S.label}>Monthly Expenses ($)</label>
                <div style={S.row}>
                  <DollarSign size={15} style={S.ico} />
                  <input type="number" min="0" required placeholder="2500"
                    style={S.input} value={expenses} onChange={e => setExpenses(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} style={S.btn}>
            {loading
              ? "Please wait…"
              : <>{isLogin ? "Sign in" : "Create account"}&nbsp;<ArrowRight size={15} /></>
            }
          </button>
        </form>

        <p style={S.foot}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={toggle} style={S.link}>
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>

      {/* ══════════════════════════════════════
          FORGOT PASSWORD MODAL
      ══════════════════════════════════════ */}
      {showForgot && (
        <div style={M.overlay} onClick={closeForgot}>
          <div style={M.box} onClick={e => e.stopPropagation()}>

            {/* Close button */}
            <button style={M.closeBtn} onClick={closeForgot}><X size={18} /></button>

            {!fpSent ? (
              /* ── Step 1: Enter email ── */
              <>
                <div style={M.iconWrap}>
                  <KeyRound size={24} color="#7c3aed" />
                </div>
                <h3 style={M.title}>Reset your password</h3>
                <p style={M.desc}>
                  Enter your registered email address and we'll send
                  you a link to reset your password.
                </p>

                <form onSubmit={handleForgotSubmit}>
                  <div style={{ marginBottom: "16px" }}>
                    <label style={S.label}>Email Address</label>
                    <div style={S.row}>
                      <Mail size={15} style={S.ico} />
                      <input
                        type="email" required
                        placeholder="you@example.com"
                        style={S.input}
                        value={fpEmail}
                        onChange={e => setFpEmail(e.target.value)}
                        autoFocus
                      />
                    </div>
                  </div>

                  <button type="submit" disabled={fpLoading} style={M.sendBtn}>
                    {fpLoading
                      ? "Sending…"
                      : <><Mail size={15} /> Send Reset Link</>
                    }
                  </button>
                </form>

                <button onClick={closeForgot} style={M.backLink}>
                  ← Back to sign in
                </button>
              </>
            ) : (
              /* ── Step 2: Success state ── */
              <>
                <div style={{ ...M.iconWrap, background: "#ecfdf5" }}>
                  <CheckCircle2 size={28} color="#10b981" />
                </div>
                <h3 style={M.title}>Check your inbox</h3>
                <p style={M.desc}>
                  We've sent a password reset link to{" "}
                  <strong style={{ color: "#0f172a" }}>{fpEmail}</strong>.
                  <br /><br />
                  Didn't receive it? Check your spam folder or{" "}
                  <button
                    onClick={() => { setFpSent(false); }}
                    style={{ background: "none", border: "none", color: "#7c3aed",
                             fontWeight: 600, cursor: "pointer", padding: 0, fontSize: "inherit" }}>
                    try again
                  </button>.
                </p>
                <button onClick={closeForgot} style={M.sendBtn}>
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────── STYLES ─────────────── */
const S = {
  page: {
    minHeight: "100vh",
    background: "#f4f6fb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px",
    fontFamily: "var(--font-body)",
  },
  card: {
    background: "#ffffff",
    borderRadius: "16px",
    border: "1px solid #e4e8f0",
    boxShadow: "0 4px 24px rgba(30,27,75,0.08)",
    padding: "36px 36px 32px",
    width: "100%",
    maxWidth: "440px",
  },
  cardHeader:  { marginBottom: "28px" },
  headerTop:   { display: "flex", alignItems: "center", gap: "9px", marginBottom: "16px" },
  logoIcon: {
    width: "30px", height: "30px", background: "#7c3aed",
    borderRadius: "8px", display: "flex", alignItems: "center",
    justifyContent: "center", flexShrink: 0,
  },
  logoShort: {
    fontFamily: "var(--font-display)", fontSize: "0.85rem",
    fontWeight: 700, color: "#94a3b8", letterSpacing: "0.02em",
  },
  bigTitle:  { fontFamily: "var(--font-display)", fontWeight: 800, lineHeight: 1.2, marginBottom: "16px" },
  titleLine1: { fontSize: "1.45rem", color: "#7c3aed" },
  titleLine2: { fontSize: "1.45rem", color: "#0f172a" },
  titleLine3: { fontSize: "1.15rem", color: "#475569", fontWeight: 600 },
  titleDivider: {
    height: "3px", width: "48px",
    background: "linear-gradient(90deg, #7c3aed, #a78bfa)",
    borderRadius: "2px", marginTop: "4px",
  },
  formHeading: {
    fontFamily: "var(--font-display)", fontSize: "1.25rem",
    fontWeight: 700, color: "#0f172a", marginBottom: "5px",
  },
  subtitle: { fontSize: "0.875rem", color: "#64748b", marginBottom: "24px" },
  error: {
    background: "#fff1f2", border: "1px solid #fecdd3",
    borderRadius: "8px", padding: "10px 14px",
    color: "#be123c", fontSize: "0.85rem", marginBottom: "16px",
  },
  form:   { display: "flex", flexDirection: "column" },
  field:  { marginBottom: "14px" },
  twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },

  /* Label row with Forgot link */
  labelRow: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between", marginBottom: "6px",
  },
  label: { display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151" },
  forgotLink: {
    background: "none", border: "none",
    color: "#7c3aed", fontSize: "0.78rem",
    fontWeight: 600, cursor: "pointer", padding: 0,
    textDecoration: "underline", textUnderlineOffset: "2px",
  },

  row: { position: "relative", display: "flex", alignItems: "center" },
  ico: { position: "absolute", left: "13px", color: "#9ca3af", pointerEvents: "none" },
  input: {
    width: "100%", padding: "11px 14px 11px 38px",
    background: "#f9fafb", border: "1.5px solid #e5e7eb",
    borderRadius: "8px", fontFamily: "var(--font-body)",
    fontSize: "0.9rem", color: "#111827",
    outline: "none", boxSizing: "border-box",
  },
  eye: {
    position: "absolute", right: "11px",
    background: "none", border: "none",
    color: "#9ca3af", cursor: "pointer",
    display: "flex", alignItems: "center", padding: "4px",
  },
  btn: {
    marginTop: "8px", padding: "12px",
    background: "#7c3aed", color: "#ffffff",
    border: "none", borderRadius: "8px",
    fontFamily: "var(--font-body)", fontSize: "0.9rem", fontWeight: 600,
    cursor: "pointer", display: "flex", alignItems: "center",
    justifyContent: "center", gap: "6px",
    boxShadow: "0 4px 12px rgba(124,58,237,0.28)",
  },
  foot: { textAlign: "center", marginTop: "20px", fontSize: "0.875rem", color: "#64748b" },
  link: {
    background: "none", border: "none",
    color: "#7c3aed", fontWeight: 600,
    cursor: "pointer", fontSize: "0.875rem", padding: 0,
  },
};

/* Modal styles */
const M = {
  overlay: {
    position: "fixed", inset: 0,
    background: "rgba(15,14,35,0.4)",
    backdropFilter: "blur(5px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 200, padding: "20px",
  },
  box: {
    background: "#ffffff",
    borderRadius: "18px",
    boxShadow: "0 20px 60px rgba(30,27,75,0.16)",
    padding: "36px 32px 32px",
    width: "100%", maxWidth: "380px",
    position: "relative",
    textAlign: "center",
  },
  closeBtn: {
    position: "absolute", top: "16px", right: "16px",
    background: "#f1f5f9", border: "none",
    borderRadius: "8px", padding: "6px",
    cursor: "pointer", color: "#64748b",
    display: "flex", alignItems: "center",
  },
  iconWrap: {
    width: "56px", height: "56px",
    background: "#ede9fe", borderRadius: "50%",
    display: "flex", alignItems: "center",
    justifyContent: "center", margin: "0 auto 18px",
  },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: "1.2rem", fontWeight: 700,
    color: "#0f172a", marginBottom: "10px",
  },
  desc: {
    fontSize: "0.875rem", color: "#64748b",
    lineHeight: "1.65", marginBottom: "24px",
  },
  sendBtn: {
    width: "100%", padding: "12px",
    background: "#7c3aed", color: "#ffffff",
    border: "none", borderRadius: "9px",
    fontFamily: "var(--font-body)",
    fontSize: "0.9rem", fontWeight: 600,
    cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center",
    gap: "8px",
    boxShadow: "0 4px 12px rgba(124,58,237,0.28)",
    marginBottom: "14px",
  },
  backLink: {
    background: "none", border: "none",
    color: "#94a3b8", fontSize: "0.85rem",
    cursor: "pointer", fontWeight: 500,
  },
};
