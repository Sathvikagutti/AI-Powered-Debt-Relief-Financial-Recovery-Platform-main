import React, { useState, useEffect } from "react";
import { api } from "../api";
import { Clock, Scale, Sparkles, Calendar, RefreshCw } from "lucide-react";

const fmt = (d) => {
  try {
    return new Date(d).toLocaleString(undefined, {
      year:"numeric", month:"short", day:"numeric",
      hour:"2-digit", minute:"2-digit",
    });
  } catch { return d; }
};

export default function AIHistory() {
  const [history, setHistory]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error,   setError]     = useState("");

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true); setError("");
    try { setHistory(await api.getHistory()); }
    catch (e) { setError(e.message || "Failed to load history."); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">AI Request History</h1>
            <p className="page-subtitle">Audit log of all AI-powered settlement forecasts and negotiation letters.</p>
          </div>
          <button className="btn btn-outline" onClick={load}>
            <RefreshCw size={15}/> Refresh
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-body-lg">
          <div className="card-header">
            <div className="card-icon icon-violet"><Clock size={18}/></div>
            <div>
              <div className="card-title">Historical Audit Trail</div>
              <div className="card-subtitle">Chronological log of all platform AI interactions.</div>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {loading && (
            <div className="loading-state">
              <div className="spinner"/>
              <p>Retrieving records from database…</p>
            </div>
          )}

          {!loading && history.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon"><Clock size={28}/></div>
              <p className="empty-title">No history yet</p>
              <p className="empty-desc">
                When you run AI predictions or generate letters, those interactions will appear here as an audit trail.
              </p>
            </div>
          )}

          {!loading && history.length > 0 && (
            <div className="timeline">
              {history.map((item, idx) => {
                const isSettlement = item.QueryType === "settlement";
                return (
                  <div className="timeline-item" key={item.HistoryID}>
                    <div className="timeline-track">
                      <div className="timeline-dot"
                        style={{ borderColor: isSettlement ? "var(--teal)" : "var(--violet)" }}>
                        {isSettlement
                          ? <Scale size={14} color="var(--teal)"/>
                          : <Sparkles size={14} color="var(--violet)"/>}
                      </div>
                      {idx < history.length - 1 && <div className="timeline-line"/>}
                    </div>

                    <div className="timeline-card">
                      <div className="timeline-card-header">
                        <span className={`badge ${isSettlement ? "badge-success" : "badge-violet"}`}>
                          {isSettlement ? "Settlement Prediction" : "Negotiation Letter"}
                        </span>
                        <span className="timeline-ts">
                          <Calendar size={12}/>{fmt(item.Timestamp)}
                        </span>
                      </div>
                      <p style={{ fontSize:"0.875rem", color:"var(--text-700)", lineHeight:"1.65" }}>
                        {item.GeneratedContent}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
