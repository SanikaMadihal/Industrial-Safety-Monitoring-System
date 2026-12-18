export default function AlertPanel({ alerts = [] }) {
  const severityColor = (s) =>
    s === "CRITICAL" ? "#EF4444" : s === "HIGH" ? "#F5A623" : "#22C55E";

  const hasAlert = alerts.length > 0; // ✅ NEW

  return (
    <div style={{
      background: "#1B2A3B",
      borderRadius: "10px",
      padding: "16px",
      border: hasAlert ? "1px solid #EF4444" : "1px solid #00e5ff", // ✅ NEW
      boxShadow: hasAlert ? "0 0 15px #EF444455" : "0 0 10px #00e5ff33" // ✅ NEW
    }}>
      
      {/* 🔴 HEADER WITH BLINK */}
      <div className={hasAlert ? "alert-blink" : ""} style={{
        fontSize: "12px",
        color: hasAlert ? "#EF4444" : "#8EAFC1", // ✅ dynamic color
        marginBottom: "12px",
        textTransform: "uppercase",
        letterSpacing: "1px",
        fontWeight: "bold"
      }}>
        🚨 Alert Log
      </div>

      {alerts.length === 0 ? (
        <div style={{
          color: "#22C55E",
          textAlign: "center",
          padding: "20px",
          fontSize: "13px"
        }}>
          ✓ No active alerts
        </div>
      ) : (
        <div style={{ maxHeight: "300px", overflowY: "auto" }}>
          {alerts.map(a => (
            <div key={a.id} style={{
              padding: "10px",
              marginBottom: "8px",
              borderRadius: "6px",
              background: "#0D1B2A",
              borderLeft: `3px solid ${severityColor(a.severity)}`,
              boxShadow: "0 0 8px rgba(0,0,0,0.3)" // ✅ subtle depth
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "4px"
              }}>
                <span style={{
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: severityColor(a.severity)
                }}>
                  {a.hazard_type || a.alert_type || "UNKNOWN ALERT"}
                </span>
                <span style={{
                  fontSize: "10px",
                  color: "#8EAFC1",
                  padding: "2px 6px",
                  borderRadius: "10px",
                  background: `${severityColor(a.severity)}22`
                }}>
                  {a.severity}
                </span>
              </div>

              <div style={{ fontSize: "11px", color: "#8EAFC1" }}>
                {a.message}
              </div>

              <div style={{
                fontSize: "10px",
                color: "#4A6275",
                marginTop: "4px"
              }}>
                {new Date(a.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}