import { Bell, Search } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar({ health }) {

  const connected =
    health.backend === "connected" &&
    health.hindsight === "connected";

  const checking =
    health.backend === "checking";

  const backendConnected =
    health.backend === "connected";

  const status = checking
    ? "Checking Connection..."
    : connected
    ? "All Systems Operational"
    : backendConnected
    ? "Hindsight Unavailable"
    : "Backend Offline";

  const color = checking
    ? "#d97706"
    : connected
    ? "#16a34a"
    : "#dc2626";

  const background = checking
    ? "#fef3c7"
    : connected
    ? "#dcfce7"
    : "#fee2e2";

  return (
    <header className="navbar">

      <div className="search-box">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search incidents..."
        />
      </div>

      <div className="navbar-right">

        <span
          className="system-status"
          style={{
            color: color,
            backgroundColor: background,
            fontWeight: 600
          }}
        >
          ● {status}
        </span>

        <Link to="/alerts" aria-label="View alerts">
          <Bell size={22} />
        </Link>

        <div className="avatar">AD</div>

      </div>
    </header>
  );
}