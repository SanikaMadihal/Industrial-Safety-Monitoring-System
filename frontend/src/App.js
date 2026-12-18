import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import axios from "axios";

import Navbar from "./components/Navbar";

// 👇 Your ORIGINAL dashboard (moved here)
import Dashboard from "./pages/Dashboard";

// 👇 New pages (safe additions)
import Analytics from "./pages/Analytics";
import PPEMonitor from "./pages/PPEMonitor";
import Vision from "./pages/Vision";
import Zones from "./pages/Zones";
import Logs from "./pages/Logs";

const API = "http://localhost:8000/api";

export default function App() {
  const [sensors, setSensors] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sRes, aRes, hRes] = await Promise.all([
          axios.get(`${API}/sensors/latest`),
          axios.get(`${API}/alerts/?limit=10`),
          axios.get(`${API}/sensors/history?limit=30`),
        ]);
        setSensors(sRes.data);
        setAlerts(aRes.data);
        setHistory(hRes.data.reverse());
        setConnected(true);
      } catch {
        setConnected(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const sidebarWidth = sidebarOpen ? 220 : 72;

  return (
    <Router>
      <Navbar
        collapsed={!sidebarOpen}
        toggleSidebar={() => setSidebarOpen((open) => !open)}
        hazard={sensors?.hazard}
        hazardType={sensors?.hazard_type}
      />

      <main style={{
        marginLeft: sidebarWidth,
        transition: "margin-left 0.25s ease",
        minHeight: "100vh",
        padding: "24px 28px 40px",
        background: "var(--bg-base)",
      }}>
        {/* 🔁 Routing system */}
        <Routes>
        {/* 🏠 Your existing UI (UNCHANGED, just moved) */}
        <Route
          path="/"
          element={
            <Dashboard
              sensors={sensors}
              alerts={alerts}
              history={history}
              connected={connected}
            />
          }
        />

        {/* 📊 New pages */}
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/ppe" element={<PPEMonitor />} />
        <Route path="/vision" element={<Vision />} />
        <Route path="/zones" element={<Zones />} />
        <Route path="/alerts" element={<Logs alerts={alerts} />} />
      </Routes>
      </main>
    </Router>
  );
}