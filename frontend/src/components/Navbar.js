import { NavLink } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/",          icon: "⬡", label: "Live Telemetry",  sub: "Dashboard" },
  { to: "/ppe",       icon: "◉", label: "PPE Monitor",     sub: "AI Camera" },
  { to: "/analytics", icon: "◈", label: "Analytics",       sub: "KPI & Zones" },
  { to: "/zones",     icon: "◎", label: "Zones",           sub: "Safety Map" },
  { to: "/alerts",    icon: "◆", label: "Alert Centre",    sub: "Event Log" },
];

export default function Navbar({ hazard, hazardType, collapsed, toggleSidebar }) {
  return (
    <nav style={{
      width: collapsed ? 72 : "var(--nav-width)",
      minHeight: "100vh",
      background: "var(--bg-panel)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      position: "fixed",
      left: 0,
      top: 0,
      bottom: 0,
      zIndex: 100,
      overflow: "hidden",
      transition: "width 0.25s ease",
    }}>
      {/* Brand */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "space-between",
        padding: "18px 14px",
        borderBottom: "1px solid var(--border)",
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: collapsed ? 0 : 10,
          justifyContent: "center",
        }}>
          <div style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: "var(--accent-blue)",
            color: "#060d14",
            display: "grid",
            placeItems: "center",
            fontWeight: 800,
          }}>
            E
          </div>
          {!collapsed && (
            <div>
              <div style={{
                fontFamily: "'Rajdhani', sans-serif",
                fontSize: "11px",
                letterSpacing: "2px",
                color: "var(--accent-blue)",
                textTransform: "uppercase",
                marginBottom: 4,
              }}>
                EIOT System
              </div>
              <div style={{
                fontFamily: "'Exo 2', sans-serif",
                fontWeight: 800,
                fontSize: "15px",
                color: "var(--text-primary)",
                lineHeight: 1.2,
              }}>
                Smart Factory<br />
                <span style={{ color: "var(--accent-cyan)", fontWeight: 600 }}>
                  Safety Monitor
                </span>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={toggleSidebar}
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            border: "none",
            background: "rgba(255,255,255,0.08)",
            color: "var(--text-primary)",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "▶" : "◀"}
        </button>
      </div>

      {/* Status */}
      {!collapsed && (
        <div style={{
          padding: "18px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}>
          <div style={{ position: "relative", width: 10, height: 10 }}>
            <div style={{
              width: 10, height: 10,
              borderRadius: "50%",
              background: hazard ? "var(--danger)" : "var(--ok)",
              position: "relative",
              zIndex: 1,
            }}/>
            <div style={{
              position: "absolute",
              top: 0, left: 0,
              width: 10, height: 10,
              borderRadius: "50%",
              background: hazard ? "var(--danger)" : "var(--ok)",
              animation: "pulse-ring 1.4s ease-out infinite",
            }}/>
          </div>
          <span style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: "11px",
            color: hazard ? "var(--danger)" : "var(--ok)",
          }}>
            {hazard ? hazardType || "HAZARD" : "ALL SYSTEMS OK"}
          </span>
        </div>
      )}

      {/* Nav items */}
      <div style={{ padding: "16px 12px", flex: 1, overflowY: "auto" }}>
        <div className="label-upper" style={{ paddingLeft: collapsed ? 0 : 8, marginBottom: 12, textAlign: collapsed ? "center" : "left" }}>
          Navigation
        </div>
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: collapsed ? 0 : "12px",
              padding: "10px 12px",
              marginBottom: "4px",
              borderRadius: "8px",
              textDecoration: "none",
              justifyContent: collapsed ? "center" : "flex-start",
              background: isActive ? "rgba(0,194,255,0.1)" : "transparent",
              border: isActive ? "1px solid rgba(0,194,255,0.25)" : "1px solid transparent",
              transition: "all 0.18s ease",
            })}
          >
            {({ isActive }) => (
              <>
                <span style={{
                  fontSize: "16px",
                  color: isActive ? "var(--accent-blue)" : "var(--text-muted)",
                  lineHeight: 1,
                  minWidth: 18,
                  textAlign: "center",
                }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <div>
                    <div style={{
                      fontFamily: "'Exo 2', sans-serif",
                      fontWeight: 600,
                      fontSize: "13px",
                      color: isActive ? "var(--accent-blue)" : "var(--text-primary)",
                      lineHeight: 1.3,
                    }}>
                      {item.label}
                    </div>
                    <div style={{
                      fontFamily: "'Rajdhani', sans-serif",
                      fontSize: "10px",
                      letterSpacing: "0.8px",
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                    }}>
                      {item.sub}
                    </div>
                  </div>
                )}
                {item.to === "/alerts" && hazard && (
                  <div style={{
                    marginLeft: collapsed ? 0 : "auto",
                    width: 8, height: 8,
                    borderRadius: "50%",
                    background: "var(--danger)",
                    animation: "blink 1s infinite",
                  }}/>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        padding: "16px 20px",
        borderTop: "1px solid var(--border)",
        fontFamily: "'Share Tech Mono', monospace",
        fontSize: "10px",
        color: "var(--text-muted)",
        lineHeight: 1.8,
        textAlign: "center",
      }}>
        {!collapsed && <div>v1.0.0 — EIOT Lab</div>}
        {!collapsed && <div>6th Sem Project</div>}
        <div style={{ color: "var(--accent-blue)", marginTop: 4 }}>
          {new Date().toLocaleDateString()}
        </div>
      </div>
    </nav>
  );
}