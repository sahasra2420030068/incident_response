import { useState, useEffect } from "react";

import {
  BellRing,
  CheckCircle,
  ArrowUpRight
} from "lucide-react";

import {
  getData,
  saveData
} from "../services/oncallStore";

import {
  getIncidents,
  saveIncidents
} from "../services/incidentStore";

export default function Alerts() {
  const [data, setData] = useState(getData);

  useEffect(() => {
    function refresh() {
      setData(getData());
    }

    window.addEventListener("phoenix-data-updated", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("phoenix-data-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  function updateAlert(id, changes) {
    const latest = getData();

    const next = {
      ...latest,
      alerts: latest.alerts.map(a =>
        a.id === id ? { ...a, ...changes } : a
      )
    };

    saveData(next);
    setData(next);
  }

  function acknowledge(item) {
    const now = new Date().toISOString();

    updateAlert(item.id, {
      status: "Acknowledged",
      acknowledgedAt: now
    });

    const incidents = getIncidents();

    saveIncidents(
      incidents.map(i =>
        i.id === item.incidentId
          ? {
              ...i,
              timeline: [
                ...i.timeline,
                {
                  event: `Alert acknowledged by ${item.assignedName}`,
                  time: now
                }
              ]
            }
          : i
      )
    );
  }

  function escalate(item) {
    const latest = getData();

    const backup = latest.engineers.find(
      e => e.id === item.backup && e.available
    );

    if (!backup) {
      alert("Backup engineer is unavailable.");
      return;
    }

    if (item.assignedTo === backup.id) {
      alert("Already assigned to backup engineer.");
      return;
    }

    const incidents = getIncidents();

    const incident = incidents.find(
      i => i.id === item.incidentId
    );

    if (incident?.status === "Resolved") {
      alert("This incident is already resolved.");
      return;
    }

    const now = new Date().toISOString();

    updateAlert(item.id, {
      assignedTo: backup.id,
      assignedName: backup.name,
      status: "Escalated",
      escalatedAt: now
    });

    saveIncidents(
      incidents.map(i =>
        i.id === item.incidentId
          ? {
              ...i,
              assignedTo: backup.name,
              assignedEngineerId: backup.id,
              timeline: [
                ...i.timeline,
                {
                  event: `Incident escalated to ${backup.name}`,
                  time: now
                }
              ]
            }
          : i
      )
    );

    alert(`Incident escalated to ${backup.name}`);
  }

  function severityClass(severity) {
    if (severity.startsWith("P1")) return "critical";
    if (severity.startsWith("P2")) return "warning";
    if (severity.startsWith("P3")) return "medium";
    return "available-btn";
  }

  return (
    <div>
      <div className="page-heading">
        <h1>Alerts</h1>
        <p>Monitor, acknowledge and escalate incident alerts.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <BellRing size={24} color="#7c3aed" />
          <p>Total Alerts</p>
          <h2>{data.alerts.length}</h2>
        </div>

        <div className="stat-card">
          <BellRing size={24} color="#d97706" />
          <p>Pending Alerts</p>
          <h2>
            {data.alerts.filter(
              a => a.status === "Pending"
            ).length}
          </h2>
        </div>

        <div className="stat-card">
          <CheckCircle size={24} color="#16a34a" />
          <p>Acknowledged</p>
          <h2>
            {data.alerts.filter(
              a => a.status === "Acknowledged"
            ).length}
          </h2>
        </div>

        <div className="stat-card">
          <ArrowUpRight size={24} color="#dc2626" />
          <p>Escalated</p>
          <h2>
            {data.alerts.filter(
              a => a.status === "Escalated"
            ).length}
          </h2>
        </div>
      </div>

      <div className="panel module-panel">
        <h3>
          <BellRing size={20} />
          Incident Notifications
        </h3>

        {data.alerts.length === 0 && (
          <p className="empty-state">
            No alerts received yet.
          </p>
        )}

        {[...data.alerts].reverse().map(item => {
          const resolved = getIncidents().some(
            i => i.id === item.incidentId &&
                 i.status === "Resolved"
          );

          return (
            <div className="alert-card" key={item.id}>

              <div className="alert-top">
                <span className={severityClass(item.severity)}>
                  {item.severity}
                </span>

                <span className={
                  resolved || item.status === "Acknowledged"
                    ? "available-btn"
                    : "warning"
                }>
                  {resolved ? "Resolved" : item.status}
                </span>
              </div>

              <h3>{item.title}</h3>

              {item.service && (
                <p>Service: {item.service}</p>
              )}

              <p>Assigned to: {item.assignedName}</p>

              <p className="muted-text">
                {new Date(item.createdAt).toLocaleString()}
              </p>

              {!resolved &&
                item.status !== "Acknowledged" && (
                <div className="action-row">

                  <button
                    className="primary-btn"
                    onClick={() => acknowledge(item)}
                  >
                    <CheckCircle size={17} />
                    Acknowledge
                  </button>

                  {item.backup != null &&
                    item.assignedTo !== item.backup && (
                    <button
                      className="secondary-btn"
                      onClick={() => escalate(item)}
                    >
                      <ArrowUpRight size={17} />
                      Escalate
                    </button>
                  )}

                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}