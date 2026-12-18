import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";

export default function HistoryChart({ history }) {
  const data = history.map(r => ({
    time:      new Date(r.timestamp).toLocaleTimeString(),
    gas:       r.gas_level,
    water:     r.water_level,
    humidity:  r.humidity
  }));

  return (
    <div style={{
      background: "#1B2A3B", borderRadius: "10px", padding: "16px"
    }}>
      <div style={{
        fontSize: "12px", color: "#8EAFC1", marginBottom: "12px",
        textTransform: "uppercase", letterSpacing: "1px"
      }}>
        📈 Sensor History (last 30 readings)
      </div>
      {data.length === 0 ? (
        <div style={{ color: "#8EAFC1", textAlign: "center", padding: "20px" }}>
          Loading chart data...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A3F55" />
            <XAxis
              dataKey="time"
              tick={{ fill: "#8EAFC1", fontSize: 10 }}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fill: "#8EAFC1", fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                background: "#0D1B2A", border: "1px solid #2A3F55",
                borderRadius: "6px", color: "#fff"
              }}
            />
            <Legend
              wrapperStyle={{ color: "#8EAFC1", fontSize: "12px" }}
            />
            <Line
              type="monotone" dataKey="gas"
              stroke="#F5A623" dot={false}
              strokeWidth={2} name="Gas Level"
            />
            <Line
              type="monotone" dataKey="water"
              stroke="#00B4D8" dot={false}
              strokeWidth={2} name="Water Level"
            />
            <Line
              type="monotone" dataKey="humidity"
              stroke="#22C55E" dot={false}
              strokeWidth={2} name="Humidity"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}