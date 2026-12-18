import { useState, useEffect } from "react";
import axios from "axios";
import PPEPanel from "../components/PPEPanel";

const API = "http://localhost:8000/api";

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{
      background: "var(--bg-card)",
      border: `1px solid ${color}33`,
      borderTop: `3px solid ${color}`,
      borderRadius: "8px",
      padding: "16px 20px",
      flex: 1,
      minWidth: 120,
    }}>
      <div className="label-upper" style={{ marginBottom: 8 }}>
        {icon} {label}
      </div>
      <div style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        fontSize: "28px",
        color: color,
      }}>
        {value}
      </div>
    </div>
  );
}

export default function PPEMonitor() {
  const [logs, setLogs]     = useState([]);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [lRes, sRes] = await Promise.all([
          axios.get(`${API}/ppe/logs?limit=50`),
          axios.get(`${API}/ppe/status`),
        ]);
        setLogs(lRes.data);
        setStatus(sRes.data);
      } catch {}
    };
    fetch();
    const id = setInterval(fetch, 3000);
    return () => clearInterval(id);
  }, []);

  const violations  = logs.filter(l => l.violation).length;
  const compliant   = logs.filter(l => !l.violation).length;
  const compliance  = logs.length
    ? Math.round((compliant / logs.length) * 100)
    : 100;

  return (
    <div style={{ animation: "fade-up 0.3s ease" }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        marginBottom: "24px",
        paddingBottom: "16px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div>
          <div className="label-upper" style={{ marginBottom: 6 }}>
            AI-Powered Detection
          </div>
          <h1 style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontWeight: 700,
            fontSize: "26px",
            color: "var(--text-primary)",
            letterSpacing: "1px",
          }}>
            PPE Monitor
          </h1>
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "11px",
            color: "var(--text-muted)",
            marginTop: 5,
          }}>
            YOLOv8 REAL-TIME DETECTION — STREAM: localhost:8001/video
          </div>
        </div>
        <div style={{
          background: status?.violation ? "var(--danger-glow)" : "rgba(0,230,118,0.1)",
          border: `1px solid ${status?.violation ? "var(--danger)" : "var(--ok)"}`,
          borderRadius: "6px",
          padding: "8px 16px",
          fontFamily: "'Rajdhani', sans-serif",
          fontWeight: 700,
          fontSize: "13px",
          letterSpacing: "1px",
          color: status?.violation ? "var(--danger)" : "var(--ok)",
          animation: status?.violation ? "blink 1s infinite" : "none",
        }}>
          {status?.violation ? "⚠ VIOLATION" : "✓ COMPLIANT"}
        </div>
      </div>

      {/* KPI row */}
      <div style={{
        display: "flex",
        gap: "16px",
        marginBottom: "24px",
        flexWrap: "wrap",
      }}>
        <StatCard
          label="Compliance Rate"
          value={`${compliance}%`}
          color={compliance >= 80 ? "var(--ok)" : "var(--danger)"}
          icon="◈"
        />
        <StatCard
          label="Violations"
          value={violations}
          color={violations > 0 ? "var(--danger)" : "var(--ok)"}
          icon="⚠"
        />
        <StatCard
          label="Compliant Events"
          value={compliant}
          color="var(--ok)"
          icon="✓"
        />
        <StatCard
          label="Total Events"
          value={logs.length}
          color="var(--accent-blue)"
          icon="◉"
        />
      </div>

      <div style={{
        width: "100%",
        marginBottom: "24px"
      }}>
        <PPEPanel showRecentLogs={false} />
      </div>
    </div>
  );
}