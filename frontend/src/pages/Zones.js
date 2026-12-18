import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000/api";

function Zone({ label, level, maxLevel, sublabel }) {
  const ratio     = Math.min(level / maxLevel, 1);
  const color     = ratio > 0.8 ? "#ff3b3b"
                  : ratio > 0.5 ? "#ffab00"
                  : "#00e676";
  const intensity = Math.round(ratio * 100);

  return (
    <div style={{
      background: `rgba(${ratio > 0.8 ? "255,59,59" : ratio > 0.5 ? "255,171,0" : "0,230,118"},${0.06 + ratio * 0.18})`,
      border: `1px solid ${color}44`,
      borderRadius: "8px",
      padding: "16px",
      position: "relative",
      overflow: "hidden",
      cursor: "default",
      transition: "all 0.3s",
    }}>
      <div style={{
        position: "absolute",
        bottom: 0, left: 0,
        height: "3px",
        width: `${intensity}%`,
        background: color,
        transition: "width 0.5s ease",
      }}/>
      <div style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        fontSize: "13px",
        color: "var(--text-primary)",
        marginBottom: 4,
      }}>
        {label}
      </div>
      <div style={{
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: "10px",
        color: "var(--text-muted)",
        marginBottom: 8,
      }}>
        {sublabel}
      </div>
      <div style={{
        fontFamily: "'Rajdhani', sans-serif",
        fontWeight: 700,
        fontSize: "24px",
        color: color,
      }}>
        {intensity}%
      </div>
      <div style={{
        fontSize: "10px",
        fontFamily: "'Rajdhani', sans-serif",
        color: color,
        letterSpacing: "0.5px",
        fontWeight: 600,
      }}>
        {ratio > 0.8 ? "⚠ HIGH RISK"
          : ratio > 0.5 ? "⚡ MODERATE"
          : "✓ NORMAL"}
      </div>
    </div>
  );
}

export default function Zones() {
  const [sensors, setSensors] = useState(null);
  const [ppeLogs, setPpeLogs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sRes, pRes] = await Promise.all([
          axios.get(`${API}/sensors/latest`),
          axios.get(`${API}/ppe/logs?limit=100`),
        ]);
        setSensors(sRes.data);
        setPpeLogs(pRes.data);
      } catch {}
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const gasLevel   = sensors?.gas_level   || 0;
  const temp       = sensors?.temperature || 0;
  const waterLevel = sensors?.water_level || 0;
  const motion     = sensors?.motion      ? 100 : 0;
  const ppeViolations = ppeLogs.filter(l => l.violation).length;
  const ppeCompliance = ppeLogs.length
    ? Math.round((1 - ppeViolations / ppeLogs.length) * 100)
    : 100;

  return (
    <div style={{ animation: "fade-up 0.3s ease" }}>
      <div style={{
        marginBottom: "24px",
        paddingBottom: "16px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div className="label-upper" style={{ marginBottom: 6 }}>
          Zone Monitoring
        </div>
        <h1 style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontWeight: 700,
          fontSize: "26px",
          color: "var(--text-primary)",
          letterSpacing: "1px",
        }}>
          Factory Zone Risk Map — Real-Time
        </h1>
        <div style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: "11px",
          color: "var(--text-muted)",
          marginTop: 5,
        }}>
          Live zone risk overview based on latest sensor and PPE compliance data.
        </div>
      </div>

      <div style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "10px",
        padding: "20px",
      }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: "12px",
        }}>
          <Zone label="Zone A — Gas / Fire Risk"   sublabel="MQ-2 readings"         level={gasLevel}   maxLevel={400} />
          <Zone label="Zone B — Thermal"          sublabel="DHT11 temperature"      level={temp}       maxLevel={60}  />
          <Zone label="Zone C — Water / Humidity" sublabel="Water level sensor"      level={waterLevel} maxLevel={100} />
          <Zone label="Zone D — Restricted Area"  sublabel="Motion detector"         level={motion}     maxLevel={100} />
          <Zone
            label="Zone E — PPE Compliance"
            sublabel="YOLOv8 detection"
            level={100 - ppeCompliance}
            maxLevel={100}
          />
          <Zone
            label="Zone F — Overall Safety"
            sublabel="Composite risk score"
            level={
              (gasLevel / 400 * 25)
              + (temp / 60 * 25)
              + (waterLevel / 100 * 25)
              + (motion > 0 ? 25 : 0)
            }
            maxLevel={100}
          />
        </div>

        <div style={{
          display: "flex",
          gap: "20px",
          marginTop: "16px",
          paddingTop: "12px",
          borderTop: "1px solid var(--border)",
        }}>
          {[
            ["✓ Normal", "var(--ok)"],
            ["⚡ Moderate", "var(--warn)"],
            ["⚠ High Risk", "var(--danger)"]
          ].map(([label, color]) => (
            <div key={label} style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 600,
              fontSize: "11px",
              color,
            }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: color }}/>
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
