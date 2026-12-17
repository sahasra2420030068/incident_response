
import { useState, useEffect } from "react";
import {
  CalendarDays,
  Users,
  BellRing,
  Brain,
  Trash2
} from "lucide-react";

import { getData, saveData } from "../services/oncallStore";

export default function OnCall() {
  const [data, setData] = useState(getData);
  const [primary, setPrimary] = useState("");
  const [backup, setBackup] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  function update(next) {
    saveData(next);
    setData(next);
  }

  function getEngineer(id) {
    return data.engineers.find(e => e.id === Number(id));
  }

  function createSchedule(e) {
    e.preventDefault();

    if (primary === backup) {
      alert("Primary and backup must be different engineers.");
      return;
    }

    if (!getEngineer(primary)?.available ||
        !getEngineer(backup)?.available) {
      alert("Select available engineers.");
      return;
    }

    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();

    if (!Number.isFinite(startTime) ||
        !Number.isFinite(endTime) ||
        endTime <= startTime) {
      alert("End time must be after start time.");
      return;
    }

    const overlap = data.schedules.some(s =>
      startTime < new Date(s.end).getTime() &&
      endTime > new Date(s.start).getTime()
    );

    if (overlap) {
      alert("Another on-call shift overlaps this time.");
      return;
    }

    const schedule = {
      id: Date.now(),
      primary: Number(primary),
      backup: Number(backup),
      start,
      end
    };

    update({
      ...data,
      schedules: [...data.schedules, schedule]
    });

    setPrimary("");
    setBackup("");
    setStart("");
    setEnd("");
  }

  const current = data.schedules.find(s =>
    now >= new Date(s.start).getTime() &&
    now < new Date(s.end).getTime()
  );

  function sendTestAlert() {
    if (!current) {
      alert("Create an active on-call schedule first.");
      return;
    }

    const primaryEngineer = getEngineer(current.primary);
    const backupEngineer = getEngineer(current.backup);

    const engineer = primaryEngineer?.available
      ? primaryEngineer
      : backupEngineer?.available
        ? backupEngineer
        : null;

    if (!engineer) {
      alert("No available on-call engineer.");
      return;
    }

    const newAlert = {
      id: Date.now(),
      title: "Test: Payment service failure",
      severity: "P1 Critical",
      assignedTo: engineer.id,
      assignedName: engineer.name,
      backup: current.backup,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    update({
      ...data,
      alerts: [...data.alerts, newAlert]
    });

    alert(`Test alert assigned to ${engineer.name}`);
  }

  function deleteSchedule(id) {
    update({
      ...data,
      schedules: data.schedules.filter(s => s.id !== id)
    });
  }

  function formatDate(value) {
    return new Date(value).toLocaleString();
  }

  return (
    <div>
      <div className="page-heading">
        <h1>On-Call Management</h1>
        <p>Manage shifts, engineer assignments and alerts.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Users size={25} color="#7c3aed" />
          <p>Primary On-Call</p>
          <h3>{getEngineer(current?.primary)?.name || "Not assigned"}</h3>
        </div>

        <div className="stat-card">
          <Users size={25} color="#7c3aed" />
          <p>Backup Engineer</p>
          <h3>{getEngineer(current?.backup)?.name || "Not assigned"}</h3>
        </div>

        <div className="stat-card">
          <CalendarDays size={25} color="#7c3aed" />
          <p>Total Schedules</p>
          <h2>{data.schedules.length}</h2>
        </div>

        <div className="stat-card">
          <BellRing size={25} color="#7c3aed" />
          <p>Pending Alerts</p>
          <h2>
            {data.alerts.filter(a =>
              a.status !== "Acknowledged"
            ).length}
          </h2>
        </div>
      </div>

      <div className="panel module-panel">
        <h3><CalendarDays size={20} /> Create On-Call Schedule</h3>

        <form className="schedule-form" onSubmit={createSchedule}>
          <label>
            Primary Engineer
            <select
              value={primary}
              onChange={e => setPrimary(e.target.value)}
              required
            >
              <option value="">Select engineer</option>
              {data.engineers.filter(e => e.available).map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </label>

          <label>
            Backup Engineer
            <select
              value={backup}
              onChange={e => setBackup(e.target.value)}
              required
            >
              <option value="">Select backup</option>
              {data.engineers.filter(e => e.available).map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </label>

          <label>
            Shift Start
            <input
              type="datetime-local"
              value={start}
              onChange={e => setStart(e.target.value)}
              required
            />
          </label>

          <label>
            Shift End
            <input
              type="datetime-local"
              value={end}
              onChange={e => setEnd(e.target.value)}
              required
            />
          </label>

          <button type="submit" className="primary-btn">
            Create Schedule
          </button>
        </form>
      </div>

      <div className="panel module-panel">
        <h3>On-Call Schedules</h3>

        <table>
          <thead>
            <tr>
              <th>Primary</th>
              <th>Backup</th>
              <th>Start</th>
              <th>End</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {data.schedules.map(s => (
              <tr key={s.id}>
                <td>{getEngineer(s.primary)?.name}</td>
                <td>{getEngineer(s.backup)?.name}</td>
                <td>{formatDate(s.start)}</td>
                <td>{formatDate(s.end)}</td>
                <td>
                  {current?.id === s.id
                    ? "Active"
                    : now >= new Date(s.end).getTime()
                      ? "Completed"
                      : "Upcoming"}
                </td>
                <td>
                  <button
                    className="delete-btn"
                    aria-label="Delete schedule"
                    onClick={() => deleteSchedule(s.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {data.schedules.length === 0 && (
          <p className="empty-state">No schedules created yet.</p>
        )}
      </div>

      <div className="panel module-panel">
        <h3><BellRing size={20} /> Alert Testing</h3>
        <p className="muted-text">
          Simulate an incident to test on-call alert routing.
        </p>

        <button className="primary-btn" onClick={sendTestAlert}>
          Send Test Alert
        </button>
      </div>

      <div className="memory-panel">
        <Brain size={30} />
        <div>
          <h3>Hindsight Engineer Intelligence</h3>
          <p>
            Memory-based specialist recommendations will be
            available after connecting Hindsight.
          </p>
        </div>
      </div>
    </div>
  );
}
