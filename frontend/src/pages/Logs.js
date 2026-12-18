import { useState, useEffect } from "react";
import axios from "axios";
import AlertPanel from "../components/AlertPanel";

const API = "http://localhost:8000/api";

export default function Logs({ alerts = [] }) {
  const [ppeLogs, setPpeLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get(`${API}/ppe/logs?limit=100`);
        setPpeLogs(res.data);
      } catch {}
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ animation: "fade-up 0.3s ease" }}>
      <div style={{
        marginBottom: "24px",
        paddingBottom: "16px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div className="label-upper" style={{ marginBottom: 6 }}>
          Alert Center
        </div>
        <h1 style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontWeight: 700,
          fontSize: "26px",
          color: "var(--text-primary)",
          letterSpacing: "1px",
        }}>
          Logs & Event History
        </h1>
        <div style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "11px",
          color: "var(--text-muted)",
          marginTop: 5,
        }}>
          Combined alert log and PPE event history for centralized review.
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "20px",
      }}>
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          padding: "20px",
        }}>
          <div className="label-upper" style={{ marginBottom: 16 }}>
            Alert Logs
          </div>
          <AlertPanel alerts={alerts} />
        </div>

        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          padding: "20px",
        }}>
          <div className="label-upper" style={{ marginBottom: 16 }}>
            Event History
          </div>
          <div style={{ overflowY: "auto", maxHeight: 520 }}>
            {ppeLogs.length === 0 ? (
              <div style={{
                color: "var(--text-muted)",
                textAlign: "center",
                padding: "40px 20px",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: "12px",
              }}>
                No PPE events yet – start ppe_detection.py
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["Time", "Helmet", "Vest", "Gloves", "Status"].map(h => (
                      <th key={h} style={{
                        padding: "6px 10px",
                        fontFamily: "'Rajdhani', sans-serif",
                        fontWeight: 600,
                        fontSize: "11px",
                        letterSpacing: "1px",
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        textAlign: "left",
                        borderBottom: "1px solid var(--border)",
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ppeLogs.map((l, i) => (
                    <tr key={l.id} style={{
                      background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)",
                      borderBottom: "1px solid rgba(26,58,82,0.5)",
                    }}>
                      <td style={{
                        padding: "7px 10px",
                        fontFamily: "'Share Tech Mono', monospace",
                        fontSize: "10px",
                        color: "var(--text-muted)",
                      }}>
                        {new Date(l.timestamp).toLocaleTimeString()}
                      </td>
                      {[l.helmet_detected, l.vest_detected, l.gloves_detected].map((v, idx) => (
                        <td key={idx} style={{
                          padding: "7px 10px",
                          fontFamily: "'Share Tech Mono', monospace",
                          fontSize: "11px",
                          color: v ? "var(--ok)" : "var(--danger)",
                        }}>
                          {v ? "✓" : "✗"}
                        </td>
                      ))}
                      <td style={{ padding: "7px 10px" }}>
                        <span style={{
                          fontFamily: "'Rajdhani', sans-serif",
                          fontWeight: 600,
                          fontSize: "11px",
                          letterSpacing: "0.8px",
                          color: l.violation ? "var(--danger)" : "var(--ok)",
                          background: l.violation
                            ? "rgba(255,59,59,0.1)"
                            : "rgba(0,230,118,0.1)",
                          padding: "2px 8px",
                          borderRadius: "3px",
                        }}>
                          {l.violation ? "VIOLATION" : "OK"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
