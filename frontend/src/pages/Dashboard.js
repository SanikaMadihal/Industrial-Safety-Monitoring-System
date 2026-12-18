import SensorGauges from "../components/SensorGauges";
import HistoryChart from "../components/HistoryChart";

const PageHeader = ({ title, sub, connected }) => (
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
        Smart Factory Safety System
      </div>
      <h1 style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        fontSize: "26px",
        color: "var(--text-primary)",
        letterSpacing: "1px",
        lineHeight: 1,
      }}>
        {title}
      </h1>
      {sub && (
        <div style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "11px",
          color: "var(--text-muted)",
          marginTop: 5,
        }}>
          {sub}
        </div>
      )}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        width: 8, height: 8,
        borderRadius: "50%",
        background: connected ? "var(--ok)" : "var(--danger)",
        animation: connected ? "pulse-ring 1.4s ease-out infinite" : "none",
      }}/>
      <span style={{
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: "11px",
        color: connected ? "var(--ok)" : "var(--danger)",
      }}>
        {connected ? "LIVE — DATA STREAMING" : "OFFLINE"}
      </span>
    </div>
  </div>
);

export default function Dashboard({ sensors, alerts, history, connected }) {
  const lastUpdate = sensors?.timestamp
    ? new Date(sensors.timestamp).toLocaleTimeString()
    : "--";

  return (
    <div style={{ animation: "fade-up 0.3s ease" }}>
      <PageHeader
        title="Live Telemetry"
        sub={`LAST UPDATE: ${lastUpdate}`}
        connected={connected}
      />

      {/* Sensor Gauges — existing component, unstyled wrapper */}
      <section style={{ marginBottom: "24px" }}>
        <SensorGauges sensors={sensors} />
      </section>

      {/* History chart */}
      <section style={{ marginBottom: "24px" }}>
        <HistoryChart history={history} />
      </section>
    </div>
  );
}