import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000/api";

function PPEBadge({ label, ok }) {
  return (
    <div style={{
      display: "flex", alignItems: "center",
      gap: "8px", padding: "8px 12px",
      background: "#0D1B2A", borderRadius: "6px",
      border: `1px solid ${ok ? "#22C55E" : "#EF4444"}33`
    }}>
      <span style={{
        width: "10px", height: "10px",
        borderRadius: "50%",
        background: ok ? "#22C55E" : "#EF4444",
        display: "inline-block"
      }}/>
      <span style={{
        fontSize: "12px",
        color: ok ? "#22C55E" : "#EF4444",
        fontWeight: "500"
      }}>
        {label}: {ok ? "✓ OK" : "✗ Missing"}
      </span>
    </div>
  );
}

export default function PPEPanel({ showRecentLogs = true }) {
  const [status, setStatus] = useState(null);
  const [logs,   setLogs]   = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sRes, lRes] = await Promise.all([
          axios.get(`${API}/ppe/status`),
          axios.get(`${API}/ppe/logs?limit=5`)
        ]);
        setStatus(sRes.data);
        setLogs(lRes.data);
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 2000);
    return () => clearInterval(interval);
  }, []);

  const violation = status?.violation;

  return (
    <div style={{
      background: "#1B2A3B",
      borderRadius: "10px",
      padding: "14px",
      width: "100%",
      boxSizing: "border-box"
    }}>
      {/* Header */}
      <div style={{
        fontSize: "12px", color: "#8EAFC1",
        marginBottom: "12px", textTransform: "uppercase",
        letterSpacing: "1px"
      }}>
        📷 PPE Compliance Monitor
      </div>

      {/* Live Camera Feed */}
      <div style={{
        width: "100%", borderRadius: "8px",
        overflow: "hidden", marginBottom: "12px",
        border: `2px solid ${violation ? "#EF4444" : "#22C55E"}`,
        background: "#0D1B2A", textAlign: "center",
        minHeight: "50vh", maxHeight: "70vh", display: "flex",
        alignItems: "center", justifyContent: "center"
      }}>
        <img
          src="http://localhost:8001/video"
          alt="PPE Camera Feed"
          style={{
            width: "100%", display: "block",
            maxHeight: "100%",
            objectFit: "cover",
            borderRadius: "6px"
          }}
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        <div style={{
          color: "#8EAFC1", fontSize: "12px",
          padding: "20px"
        }}>
          Camera offline — run ppe_detection.py
        </div>
      </div>

      {/* Status Badge */}
      {status && (
        <div style={{
          padding: "10px", borderRadius: "6px",
          background: violation ? "#EF444422" : "#22C55E22",
          border: `1px solid ${violation ? "#EF4444" : "#22C55E"}`,
          textAlign: "center", marginBottom: "12px"
        }}>
          <span style={{
            fontSize: "14px", fontWeight: "bold",
            color: violation ? "#EF4444" : "#22C55E"
          }}>
            {violation ? "⚠ PPE VIOLATION DETECTED" : "✓ All Clear — Compliant"}
          </span>
          <div style={{
            fontSize: "11px", color: "#8EAFC1", marginTop: "4px"
          }}>
            Person detected: {status.person_detected ? "Yes" : "No"}
          </div>
        </div>
      )}

      {/* PPE Badges */}
      {status && (
        <div style={{
          display: "flex", flexDirection: "column",
          gap: "6px", marginBottom: "12px"
        }}>
          <PPEBadge label="Helmet"  ok={status.helmet}  />
          <PPEBadge label="Vest"    ok={status.vest}    />
          <PPEBadge label="Gloves"  ok={status.gloves}  />
        </div>
      )}

      {showRecentLogs && (
        <>
          <div style={{
            fontSize: "11px", color: "#8EAFC1",
            marginBottom: "6px", textTransform: "uppercase"
          }}>
            Recent Logs
          </div>
          {logs.length === 0 ? (
            <div style={{ color: "#4A6275", fontSize: "12px" }}>
              No logs yet
            </div>
          ) : (
            logs.map(l => (
              <div key={l.id} style={{
                padding: "6px 10px", marginBottom: "4px",
                borderRadius: "4px", background: "#0D1B2A",
                borderLeft: `2px solid ${l.violation ? "#EF4444" : "#22C55E"}`,
                fontSize: "11px", color: "#8EAFC1"
              }}>
                {new Date(l.timestamp).toLocaleTimeString()} —{" "}
                <span style={{
                  color: l.violation ? "#EF4444" : "#22C55E",
                  fontWeight: "bold"
                }}>
                  {l.violation ? "VIOLATION" : "Compliant"}
                </span>
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}