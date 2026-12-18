function Gauge({ label, value, unit, danger, warning, icon, note }) {
  const color = danger ? "#EF4444" : warning ? "#F5A623" : "#22C55E";
  return (
    <div style={{
      background: "#1B2A3B", borderRadius: "10px",
      padding: "16px", minWidth: "140px", flex: 1,
      border: `1px solid ${color}33`,
      borderTop: `3px solid ${color}`
    }}>
      <div style={{ fontSize: "11px", color: "#8EAFC1", marginBottom: "6px" }}>
        {icon} {label}
      </div>
      <div style={{
        fontSize: "28px", fontWeight: "bold", color: color
      }}>
        {value ?? "--"}
        <span style={{ fontSize: "13px", marginLeft: "4px", color: "#8EAFC1" }}>
          {unit}
        </span>
      </div>
      {note && (
        <div style={{
          marginTop: "8px",
          fontSize: "12px",
          color: "#8EAFC1"
        }}>
          {note}
        </div>
      )}
      <div style={{
        marginTop: "10px", fontSize: "11px", fontWeight: "bold",
        color: danger ? "#EF4444" : warning ? "#F5A623" : "#22C55E"
      }}>
        {danger ? "⚠ ALERT" : warning ? "⚡ WARNING" : "✓ Normal"}
      </div>
    </div>
  );
}

export default function SensorGauges({ sensors }) {
  if (!sensors || sensors.message) {
    return (
      <div style={{
        background: "#1B2A3B", borderRadius: "10px",
        padding: "20px", color: "#8EAFC1", textAlign: "center"
      }}>
        Waiting for sensor data...
      </div>
    );
  }

  const motionActive = Boolean(
    sensors.motion === true ||
    sensors.motion === 1 ||
    sensors.motion === "true" ||
    sensors.motion === "1" ||
    sensors.hazard_type?.toUpperCase().includes("RESTRICTED AREA")
  );

  return (
    <div>
      <div style={{
        fontSize: "12px", color: "#8EAFC1",
        marginBottom: "10px", textTransform: "uppercase",
        letterSpacing: "1px"
      }}>
        Live Sensor Readings
      </div>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <Gauge
          label="Gas" icon="💨"
          value={sensors.gas_level ?? "--"}
          unit="ppm"
          note={`Flame: ${sensors.flame ? "YES" : "NO"}`}
          warning={sensors.gas_level > 150}
          danger={sensors.gas_alert}
        />
        <Gauge
          label="Flame" icon="🔥"
          value={sensors.flame ? "YES" : "CLEAR"}
          unit=""
          warning={false}
          danger={false}
        />
        <Gauge
          label="Water" icon="🌊"
          value={sensors.water_level ?? "--"}
          unit="lvl"
          warning={false}
          danger={sensors.water_alert}
        />
        <Gauge
          label="Humidity" icon="💧"
          value={typeof sensors.humidity === "number" ? sensors.humidity.toFixed(1) : "--"}
          unit="%"
          warning={false}
          danger={sensors.water_alert}
        />
        <Gauge
          label="Restricted Area" icon="🚷"
          value={motionActive ? "MOTION DETECTED" : "CLEAR"}
          unit=""
          warning={false}
          danger={motionActive}
        />
      </div>
    </div>
  );
}