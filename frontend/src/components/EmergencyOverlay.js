import { useState, useEffect } from "react";

export default function EmergencyOverlay({ hazard, hazardType }) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [prevHazard, setPrevHazard] = useState(false);

  useEffect(() => {
    if (hazard && !prevHazard) {
      // New hazard triggered
      setDismissed(false);
      setVisible(true);
    }
    if (!hazard) {
      setVisible(false);
      setDismissed(false);
    }
    setPrevHazard(hazard);
  }, [hazard]);

  if (!visible || dismissed) return null;

  return (
    <>
      {/* Full-page dimmed flashing overlay */}
      <div style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        pointerEvents: "none",
        animation: "emergency-flash 0.8s ease-in-out infinite",
      }}/>

      {/* Blinking top banner */}
      <div style={{
        position: "fixed",
        top: 0,
        left: "var(--nav-width)",
        right: 0,
        zIndex: 1000,
        background: "var(--danger)",
        padding: "10px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 0 30px rgba(255,59,59,0.7)",
        animation: "blink 1s infinite",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "20px" }}>⚠</span>
          <div>
            <div style={{
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 700,
              fontSize: "15px",
              letterSpacing: "2px",
              color: "#fff",
              textTransform: "uppercase",
            }}>
              EMERGENCY MODE ACTIVATED
            </div>
            <div style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: "11px",
              color: "rgba(255,255,255,0.8)",
            }}>
              {hazardType || "HAZARD DETECTED"} — IMMEDIATE ACTION REQUIRED
            </div>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          style={{
            background: "rgba(0,0,0,0.3)",
            border: "1px solid rgba(255,255,255,0.4)",
            color: "#fff",
            padding: "4px 14px",
            borderRadius: "4px",
            cursor: "pointer",
            fontFamily: "'Rajdhani', sans-serif",
            fontWeight: 600,
            fontSize: "12px",
            letterSpacing: "1px",
          }}
        >
          ACKNOWLEDGE
        </button>
      </div>

      {/* Center modal */}
      <div style={{
        position: "fixed",
        inset: 0,
        zIndex: 1001,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}>
        <div style={{
          background: "rgba(6,13,20,0.95)",
          border: "2px solid var(--danger)",
          borderRadius: "12px",
          padding: "40px 60px",
          textAlign: "center",
          boxShadow: "0 0 60px rgba(255,59,59,0.4)",
          pointerEvents: "all",
        }}>
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "11px",
            letterSpacing: "3px",
            color: "var(--danger)",
            marginBottom: "12px",
          }}>
            ⚠ CRITICAL ALERT ⚠
          </div>
          <div style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontWeight: 700,
            fontSize: "36px",
            color: "var(--danger)",
            letterSpacing: "3px",
            animation: "blink 1.2s infinite",
          }}>
            {hazardType || "HAZARD DETECTED"}
          </div>
          <div style={{
            fontFamily: "'Exo 2', sans-serif",
            fontSize: "14px",
            color: "var(--text-secondary)",
            marginTop: "12px",
            marginBottom: "24px",
          }}>
            Factory safety system has detected a critical condition.<br/>
            Evacuate affected zone immediately.
          </div>
          <button
            onClick={() => setDismissed(true)}
            style={{
              background: "var(--danger)",
              border: "none",
              color: "#fff",
              padding: "10px 32px",
              borderRadius: "6px",
              cursor: "pointer",
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 700,
              fontSize: "14px",
              letterSpacing: "2px",
            }}
          >
            ACKNOWLEDGE & DISMISS
          </button>
        </div>
      </div>
    </>
  );
}