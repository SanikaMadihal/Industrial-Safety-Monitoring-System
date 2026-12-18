import { useEffect, useState } from "react";

const alarm = new Audio("/alarm.mp3");

export default function StatusBar({ connected, sensors }) {

  // ✅ Live clock update
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // ✅ Sound alert when hazard detected
  useEffect(() => {
    if (sensors?.hazard) {
      alarm.play().catch(() => {}); // prevent crash if autoplay blocked
    }
  }, [sensors?.hazard]);

  return (
    <div style={{
      background: "#1B2A3B",
      padding: "12px 20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: "1px solid #2A3F55"
    }}>

      {/* LEFT TITLE */}
      <div style={{
        color: "#00E5FF",
        fontWeight: "bold",
        fontSize: "14px"
      }}>
        EIOT Smart Factory Safety System
      </div>

      {/* RIGHT SIDE */}
      <div style={{
        display: "flex",
        gap: "20px",
        alignItems: "center"
      }}>

        {/* ⏰ LIVE TIME */}
        <span style={{
          fontSize: "12px",
          color: "#8EAFC1"
        }}>
          {time.toLocaleTimeString()}
        </span>

        {/* 🔗 CONNECTION STATUS */}
        <span style={{
          fontSize: "12px",
          padding: "4px 12px",
          borderRadius: "20px",
          fontWeight: "bold",
          background: connected ? "#22C55E22" : "#EF444422",
          color: connected ? "#22C55E" : "#EF4444",
          border: `1px solid ${connected ? "#22C55E" : "#EF4444"}`
        }}>
          {connected ? "● LIVE" : "○ OFFLINE"}
        </span>

        <span style={{
          fontSize: "12px",
          padding: "4px 12px",
          borderRadius: "20px",
          fontWeight: "bold",
          background: sensors?.hazard ? "#EF444422" : "#22C55E22",
          color: sensors?.hazard ? "#EF4444" : "#22C55E",
          border: `1px solid ${sensors?.hazard ? "#EF4444" : "#22C55E"}`
        }}>
          {sensors?.hazard ? "HAZARD ACTIVE" : "SYSTEM SAFE"}
        </span>

        {sensors?.hazard && (
          <span style={{
            fontSize: "12px",
            padding: "4px 12px",
            borderRadius: "20px",
            fontWeight: "bold",
            background: "#EF444422",
            color: "#EF4444",
            border: "1px solid #EF4444",
            animation: "blink 1s infinite"
          }}>
            ⚠ {sensors.hazard_type}
          </span>
        )}

      </div>
    </div>
  );
}