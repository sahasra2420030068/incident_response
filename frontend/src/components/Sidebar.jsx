import { NavLink } from "react-router-dom";

import {
  Flame,
  LayoutDashboard,
  CalendarDays,
  Siren,
  Users,
  Brain,
  Bell,
  Plug
} from "lucide-react";

const menu = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "On-Call", path: "/oncall", icon: CalendarDays },
  { name: "Incidents", path: "/incidents", icon: Siren },
  { name: "Engineers", path: "/engineers", icon: Users },
  { name: "Memory", path: "/memory", icon: Brain },
  { name: "Alerts", path: "/alerts", icon: Bell },
  { name: "Integrations", path: "/integrations", icon: Plug }
];

export default function Sidebar({ health }) {

  const connected = health.hindsight === "connected";

  const checking = health.hindsight === "checking";

  const status = checking
    ? "Checking connection..."
    : connected
    ? "Connected"
    : "Disconnected";

  const color = checking
    ? "#d97706"
    : connected
    ? "#16a34a"
    : "#dc2626";

  return (
    <aside className="sidebar">

      <div className="brand">
        <Flame size={32} />

        <div>
          <h2>Phoenix AI</h2>
          <small>Incident Intelligence</small>
        </div>
      </div>

      <p className="menu-label">WORKSPACE</p>

      <nav>
        {menu.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `nav-item ${isActive ? "active" : ""}`
            }
          >
            <Icon size={20} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">

        <Brain size={20} />

        <div>
          <strong>Hindsight Memory</strong>

          <small
            style={{
              color: color,
              fontWeight: 600
            }}
          >
            ● {status}
          </small>

        </div>
      </div>

    </aside>
  );
}