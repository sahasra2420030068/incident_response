import { getMemoryStats } from "./api";
import { useState, useEffect } from "react";

import {
  Siren,
  Users,
  CheckCircle,
  Brain,
  Activity
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { Link } from "react-router-dom";
import { getIncidents } from "../services/incidentStore";
import { getData } from "../services/oncallStore";

export default function Dashboard() {
  const [incidents, setIncidents] = useState(getIncidents);
  const [data, setData] = useState(getData);
  const [now, setNow] = useState(Date.now);
  const [memoryCount, setMemoryCount] = useState(null);

  useEffect(() => {
    function refresh() {
      setIncidents(getIncidents());
      setData(getData());
      setNow(Date.now());
    }

    window.addEventListener(
      "phoenix-data-updated",
      refresh
    );

    window.addEventListener("storage", refresh);

    const timer = setInterval(refresh, 5000);

    refresh();

    return () => {
      clearInterval(timer);

      window.removeEventListener(
        "phoenix-data-updated",
        refresh
      );

      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Actual incident statistics

  const activeIncidents = incidents.filter(
    i => i.status !== "Resolved"
  );

  const resolvedIncidents = incidents.filter(
    i => i.status === "Resolved"
  );

  const retainedIncidents = incidents.filter(
    i => i.memorySaved === true
  );

  // Current on-call shift

  const currentShift = data.schedules.find(s =>
    now >= new Date(s.start).getTime() &&
    now < new Date(s.end).getTime()
  );

  const primary = data.engineers.find(
    e => e.id === currentShift?.primary
  );

  const backup = data.engineers.find(
    e => e.id === currentShift?.backup
  );

  const onCallEngineers = [primary, backup].filter(
    e => e && e.available
  );

  const stats = [
    {
      title: "Active Incidents",
      value: activeIncidents.length,
      icon: Siren
    },
    {
      title: "On-Call Engineers",
      value: onCallEngineers.length,
      icon: Users
    },
    {
      title: "Resolved Incidents",
      value: resolvedIncidents.length,
      icon: CheckCircle
    },
    {
      
  title: "AI Memories",
  value: memoryCount ?? "—",
  icon: Brain

    }
  ];

  // Actual incident activity for the last 7 days
useEffect(() => {
  let mounted = true;

  async function loadMemoryStats() {
    try {
      const result = await getMemoryStats();

      if (mounted) {
        setMemoryCount(result.total_memories);
      }
    } catch (error) {
      console.error("Memory statistics error:", error);

      if (mounted) {
        setMemoryCount(null);
      }
    }
  }

  loadMemoryStats();

  const timer = setInterval(loadMemoryStats, 30000);

  window.addEventListener(
    "phoenix-data-updated",
    loadMemoryStats
  );

  return () => {
    mounted = false;
    clearInterval(timer);

    window.removeEventListener(
      "phoenix-data-updated",
      loadMemoryStats
    );
  };
}, []);
  const chartData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(now);

      date.setDate(date.getDate() - (6 - index));

      const start = new Date(date);
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      const count = incidents.filter(i => {
        const created = new Date(i.createdAt).getTime();

        return (
          created >= start.getTime() &&
          created < end.getTime()
        );
      }).length;

      return {
        day: date.toLocaleDateString("en-US", {
          weekday: "short"
        }),
        date: date.toLocaleDateString(),
        incidents: count
      };
    }
  );

  // Latest incidents

  const recentIncidents = [...incidents]
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
    .slice(0, 5);

  function severityClass(value = "") {
    if (value.startsWith("P1")) return "critical";
    if (value.startsWith("P2")) return "warning";
    if (value.startsWith("P3")) return "medium";

    return "available-btn";
  }

  function initials(name = "") {
    return name
      .trim()
      .split(/\s+/)
      .map(word => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }

  return (
    <div>
      <div className="page-heading">
        <h1>Overview</h1>

        <p>
          Your intelligent incident response command center.
        </p>

        <small style={{ color: "#16a34a" }}>
          ● Live workspace data
        </small>
      </div>

      <div className="stats-grid">
        {stats.map(({ title, value, icon: Icon }) => (
          <div className="stat-card" key={title}>
            <div className="stat-icon">
              <Icon size={23} />
            </div>

            <p>{title}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">

        <div className="panel">
          <h3>Incident Activity</h3>

          <p className="muted-text">
            Incidents created in the last 7 days
          </p>

          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={chartData}>
              <XAxis dataKey="day" />

              <YAxis allowDecimals={false} />

              <Tooltip
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.date || label
                }
              />

              <Area
  type="monotone"
  dataKey="incidents"
  stroke="#7c3aed"
  fill="#ede9fe"
  strokeWidth={3}
  isAnimationActive={false}
  
/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <h3>Current On-Call</h3>

          {!currentShift && (
            <div className="empty-state">
              <p>No active on-call schedule.</p>

              <Link
                to="/oncall"
                className="secondary-btn"
              >
                Create Schedule
              </Link>
            </div>
          )}

          {currentShift && (
            <>
              {[
                { engineer: primary, role: "Primary Engineer" },
                { engineer: backup, role: "Backup Engineer" }
              ].map(({ engineer, role }) => (
                <div className="engineer-card" key={role}>

                  <div className="avatar">
                    {engineer
                      ? initials(engineer.name)
                      : "NA"}
                  </div>

                  <div>
                    <strong>
                      {engineer?.name || "Not assigned"}
                    </strong>

                    <p>{role}</p>

                    {engineer && (
                      <small
                        style={{
                          color: engineer.available
                            ? "#16a34a"
                            : "#dc2626"
                        }}
                      >
                        {engineer.available
                          ? "● Available"
                          : "● Unavailable"}
                      </small>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="panel">
        <h3>Recent Incidents</h3>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Incident</th>
              <th>Severity</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {recentIncidents.map(incident => (
              <tr key={incident.id}>
                <td>
                  {String(incident.id).slice(0, 8)}
                </td>

                <td>{incident.title}</td>

                <td>
                  <span
                    className={severityClass(
                      incident.severity
                    )}
                  >
                    {incident.severity}
                  </span>
                </td>

                <td>{incident.status}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {recentIncidents.length === 0 && (
          <p className="empty-state">
            No incidents created yet.
          </p>
        )}

        <Link
          to="/incidents"
          className="secondary-btn"
        >
          View All Incidents
        </Link>
      </div>

      <div className="memory-panel">
        <Brain size={30} />

        <div>
          <h3>Hindsight Intelligence</h3>

          <p>
            {retainedIncidents.length} resolved incident(s)
            recorded as successfully retained in Hindsight.
          </p>

          <p>
            Historical incident knowledge helps engineers
            investigate recurring failures.
          </p>

          <Link
            to="/memory"
            className="secondary-btn"
          >
            Explore Memory
          </Link>
        </div>

        <Activity size={24} />
      </div>
    </div>
  );
}
