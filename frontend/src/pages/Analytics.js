import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";

const API = "http://localhost:8000/api";

/* ── KPI Card ── */
function KPICard({ label, value, unit, trend, color, icon, sub }) {
  return (
    <div style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderLeft: `4px solid ${color}`,
      borderRadius: "8px",
      padding: "20px",
      flex: 1,
      minWidth: 160,
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background icon */}
      <div style={{
        position: "absolute",
        right: 12,
        top: 10,
        fontSize: "36px",
        opacity: 0.07,
        userSelect: "none",
      }}>
        {icon}
      </div>
      <div className="label-upper" style={{ marginBottom: 8 }}>
        {label}
      </div>
      <div style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        fontSize: "32px",
        color: color,
        lineHeight: 1,
        marginBottom: 4,
      }}>
        {value}
        <span style={{
          fontFamily: "'Exo 2', sans-serif",
          fontSize: "14px",
          fontWeight: 400,
          color: "var(--text-secondary)",
          marginLeft: 4,
        }}>
          {unit}
        </span>
      </div>
      {sub && (
        <div style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "10px",
          color: trend === "up" ? "var(--danger)" : "var(--ok)",
          marginTop: 4,
        }}>
          {trend === "up" ? "▲" : "▼"} {sub}
        </div>
      )}
    </div>
  );
}

/* ── Custom tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--bg-panel)",
      border: "1px solid var(--border-bright)",
      borderRadius: "6px",
      padding: "10px 14px",
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: "11px",
      color: "var(--text-primary)",
    }}>
      <div style={{ color: "var(--accent-blue)", marginBottom: 6 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [history, setHistory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [ppeLogs, setPpeLogs] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [hRes, aRes, pRes] = await Promise.all([
          axios.get(`${API}/sensors/history?limit=60`),
          axios.get(`${API}/alerts/?limit=100`),
          axios.get(`${API}/ppe/logs?limit=100`),
        ]);
        setHistory(hRes.data.reverse());
        setAlerts(aRes.data);
        setPpeLogs(pRes.data);
      } catch {}
    };
    fetch();
    const id = setInterval(fetch, 5000);
    return () => clearInterval(id);
  }, []);

  /* derived KPIs */
  const totalAlerts    = alerts.length;
  const criticalAlerts = alerts.filter(a => a.severity === "CRITICAL").length;
  const avgTemp        = history.length
    ? (history.reduce((s, r) => s + (r.temperature || 0), 0) / history.length).toFixed(1)
    : "--";
  const maxGas = history.length
    ? Math.max(...history.map(r => r.gas_level || 0))
    : 0;
  const ppeViolations  = ppeLogs.filter(l => l.violation).length;
  const ppeCompliance  = ppeLogs.length
    ? Math.round((1 - ppeViolations / ppeLogs.length) * 100)
    : 100;

  /* alert type breakdown */
  const alertTypes = {};
  alerts.forEach(a => {
    alertTypes[a.alert_type] = (alertTypes[a.alert_type] || 0) + 1;
  });
  const barData = Object.entries(alertTypes).map(([name, count]) => ({ name, count }));

  return (
    <div style={{ animation: "fade-up 0.3s ease" }}>
      {/* Header */}
      <div style={{
        marginBottom: "24px",
        paddingBottom: "16px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div className="label-upper" style={{ marginBottom: 6 }}>
          Data Intelligence
        </div>
        <h1 style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontWeight: 700,
          fontSize: "26px",
          color: "var(--text-primary)",
          letterSpacing: "1px",
        }}>
          Analytics & Zone View
        </h1>
        <div style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "11px",
          color: "var(--text-muted)",
          marginTop: 5,
        }}>
          LAST {history.length} SENSOR READINGS — {alerts.length} TOTAL ALERTS
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: "flex",
        gap: "16px",
        marginBottom: "24px",
        flexWrap: "wrap",
      }}>
        <KPICard label="Avg Temperature"  value={avgTemp}        unit="°C" color="var(--accent-orange)" icon="🌡" />
        <KPICard label="Peak Gas Level"   value={maxGas}         unit="ppm" color="var(--warn)"         icon="💨"
          trend={maxGas > 200 ? "up" : "down"}
          sub={maxGas > 200 ? "Above threshold" : "Within limit"}
        />
        <KPICard label="Total Alerts"     value={totalAlerts}    unit=""   color="var(--danger)"        icon="🚨"
          trend={criticalAlerts > 0 ? "up" : "down"}
          sub={`${criticalAlerts} critical`}
        />
        <KPICard label="PPE Compliance"   value={`${ppeCompliance}`} unit="%"  color="var(--ok)"       icon="🦺"
          trend={ppeCompliance < 80 ? "up" : "down"}
          sub={`${ppeViolations} violations`}
        />
      </div>

      {/* Charts row */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: "20px",
        marginBottom: "24px",
      }}>
        {/* Alert type bar */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          padding: "20px",
        }}>
          <div className="label-upper" style={{ marginBottom: 16 }}>
            Alert Breakdown
          </div>
          {barData.length === 0 ? (
            <div style={{
              height: 220,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "11px",
            }}>
              No alerts recorded
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} layout="vertical">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fill: "var(--text-muted)", fontSize: 9 }} />
                <YAxis dataKey="name" type="category" tick={{ fill: "var(--text-secondary)", fontSize: 9 }} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Count" fill="var(--danger)" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

    </div>
  );
}