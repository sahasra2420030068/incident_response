
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { analyzeIncident, retainIncident, recommendEngineers } from "./api.js";
import {
  Siren,
  Plus,
  Clock,
  CheckCircle,
  Brain,
  Activity,
  Search
} from "lucide-react";

import {
  getIncidents,
  saveIncidents
} from "../services/incidentStore";

import { getData, saveData } from "../services/oncallStore";
export default function Incidents() {
  const [incidents, setIncidents] = useState(getIncidents);
  const [recommending, setRecommending] = useState(null);
  const [recommendationError, setRecommendationError] = useState(null);
  const [chosenEngineer, setChosenEngineer] = useState("");
  const [analyzing, setAnalyzing] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [retaining, setRetaining] = useState(false);

  const [title, setTitle] = useState("");
  const [service, setService] = useState("");
  const [severity, setSeverity] = useState("P2 High");
  const [description, setDescription] = useState("");
  const [logs, setLogs] = useState("");

  const [rootCause, setRootCause] = useState("");
  const [resolution, setResolution] = useState("");

  function update(next) {
    saveIncidents(next);
    setIncidents(next);
  }

  async function runAnalysis(incident) {
    setAnalyzing(incident.id);
    setAnalysisError(null);
    try {
      const result = await analyzeIncident(incident);
      setIncidents(current => {
        const next = current.map(item => item.id === incident.id
          ? { ...item, aiAnalysis: result.analysis, memories: result.memories || [],
              timeline: [...item.timeline, { event: "Hindsight analysis completed", time: new Date().toISOString() }] }
          : item);
        saveIncidents(next);
        return next;
      });
    } catch (error) {
      setAnalysisError({ id: incident.id, message: error.message });
    } finally {
      setAnalyzing(null);
    }
  }

  async function runRecommendation(incident) {
    setRecommending(incident.id);
    setRecommendationError(null);
    try {
      const engineers = getData().engineers.filter(e => e.available);
      const result = await recommendEngineers(incident, engineers);
      setIncidents(current => {
        const next = current.map(item => item.id === incident.id
          ? { ...item, engineerRecommendation: result.recommendation,
              recommendationMemories: result.memories || [],
              timeline: [...item.timeline, { event: "Engineer recommendations generated", time: new Date().toISOString() }] }
          : item);
        saveIncidents(next);
        return next;
      });
    } catch (error) {
      setRecommendationError({ id: incident.id, message: error.message });
    } finally {
      setRecommending(null);
    }
  }
function generateIncidentAlert(incident, engineer) {

  const data = getData();
  const now = Date.now();

  const shift = data.schedules.find(s =>
    now >= new Date(s.start).getTime() &&
    now < new Date(s.end).getTime()
  );

  const backup =
    data.engineers.find(e =>
      e.available &&
      e.id !== engineer.id &&
      (e.id === shift?.backup || e.id === shift?.primary)
    ) ||
    data.engineers.find(e =>
      e.available && e.id !== engineer.id
    );

  const existing = data.alerts.find(a =>
    a.incidentId === incident.id
  );

  if (
    existing &&
    existing.assignedTo === engineer.id &&
    existing.backup === (backup?.id ?? null)
  ) {
    return;
  }
  const newAlert = {
    id: existing?.id || crypto.randomUUID(),
    incidentId: incident.id,
    title: incident.title,
    service: incident.service,
    severity: incident.severity,
    assignedTo: engineer.id,
    assignedName: engineer.name,
    backup: backup?.id ?? null,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  saveData({
    ...data,
    alerts: existing
      ? data.alerts.map(a =>
          a.id === existing.id ? newAlert : a
        )
      : [...data.alerts, newAlert]
  });
}
 function assignEngineer(incident) {
  if (incident.status === "Resolved") return;

  const engineer = getData().engineers.find(e =>
    String(e.id) === chosenEngineer && e.available
  );

  if (!engineer) {
    alert("Select an available engineer.");
    return;
  }

  const next = incidents.map(item =>
    item.id === incident.id
      ? {
          ...item,
          assignedTo: engineer.name,
          assignedEngineerId: engineer.id,
          timeline: [
            ...item.timeline,
            {
              event: `Assigned to ${engineer.name} after engineer review`,
              time: new Date().toISOString()
            }
          ]
        }
      : item
  );

  update(next);

  generateIncidentAlert(incident, engineer);

  setChosenEngineer("");

  alert(`Incident assigned to ${engineer.name}. Notification saved.`);
}
  function createIncident(e) {
    e.preventDefault();

    if (!title.trim() || !service.trim()) return;

    const data = getData();
    const now = Date.now();

    const shift = data.schedules.find(s =>
      now >= new Date(s.start).getTime() &&
      now < new Date(s.end).getTime()
    );

    const primary = data.engineers.find(
      e => e.id === shift?.primary && e.available
    );

    const backup = data.engineers.find(
      e => e.id === shift?.backup && e.available
    );

    const engineer = primary || backup;

    const incident = {
      id: crypto.randomUUID(),
      title: title.trim(),
      service: service.trim(),
      severity,
      description,
      logs,
      assignedTo: engineer?.name || "Unassigned",
      assignedEngineerId: engineer?.id ?? null,
      status: "Investigating",
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      rootCause: "",
      resolution: "",
      timeline: [
        {
          event: "Incident created",
          time: new Date().toISOString()
        },
        {
          event: engineer
            ? `Assigned to ${engineer.name}`
            : "No active on-call engineer",
          time: new Date().toISOString()
        }
      ]
    };

    update([incident, ...incidents]);
       if (engineer) {
      generateIncidentAlert(incident, engineer);
    }

    setTitle("");
    setService("");
    setDescription("");
    setLogs("");
    setSeverity("P2 High");
    setShowForm(false);
  }
 

  function changeStatus(id, status) {
    const next = incidents.map(item =>
      item.id === id
        ? {
            ...item,
            status,
            timeline: [
              ...item.timeline,
              {
                event: `Status changed to ${status}`,
                time: new Date().toISOString()
              }
            ]
          }
        : item
    );

    update(next);
  }

async function resolveIncident() {
  if (retaining) return;

  if (!rootCause.trim() || !resolution.trim()) {
    alert("Enter root cause and resolution.");
    return;
  }

  const incident = incidents.find(
    item => item.id === selected
  );

  if (!incident) return;

  setRetaining(true);

  try {
    const data = getData();

const incidentAlert = data.alerts.find(
  a => a.incidentId === incident.id
);

const engineer = data.engineers.find(
  e => e.id === incidentAlert?.assignedTo
);

const result = await retainIncident(
  incident,
  rootCause,
  resolution,
  engineer
);

    if (!result.success) {
      throw new Error("Memory retention failed");
    }

    const now = new Date().toISOString();

    setIncidents(current => {
      const next = current.map(item =>
        item.id === incident.id
          ? {
              ...item,
              status: "Resolved",
rootCause: rootCause.trim(),
resolution: resolution.trim(),
resolvedBy: engineer?.name || "Unknown",
engineerSkills: engineer?.skills || "",
resolvedAt: now,
memorySaved: true,
              timeline: [
                ...item.timeline,
                {
                  event: "Incident resolved",
                  time: now
                },
                {
                  event: "Knowledge retained in Hindsight",
                  time: now
                }
              ]
            }
          : item
      );

      saveIncidents(next);
      return next;
    });

    setRootCause("");
    setResolution("");

    alert("Incident resolved and saved to Hindsight!");

  } catch (error) {
    alert("Unable to save memory: " + error.message);
  } finally {
    setRetaining(false);
  }
}

  function openIncident(item) {
    setChosenEngineer("");
    setSelected(item.id);
    setRootCause(item.rootCause || "");
    setResolution(item.resolution || "");
  }

  const activeIncident = incidents.find(
    item => item.id === selected
  );

  const filtered = incidents.filter(item => {
    const matchesSearch =
      `${item.title} ${item.service} ${item.assignedTo}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  function severityClass(value) {
    if (value.startsWith("P1")) return "critical";
    if (value.startsWith("P2")) return "warning";
    if (value.startsWith("P3")) return "medium";
    return "available-btn";
  }

  return (
    <div>
      <div className="incident-heading">
        <div className="page-heading">
          <h1>Incident Response</h1>
          <p>Detect, investigate and resolve incidents.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          {showForm ? "Close Form" : "Create Incident"}
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Siren color="#7c3aed" />
          <p>Total Incidents</p>
          <h2>{incidents.length}</h2>
        </div>

        <div className="stat-card">
          <Activity color="#dc2626" />
          <p>Active Incidents</p>
          <h2>
            {incidents.filter(
              i => i.status !== "Resolved"
            ).length}
          </h2>
        </div>

        <div className="stat-card">
          <Clock color="#d97706" />
          <p>Investigating</p>
          <h2>
            {incidents.filter(
              i => i.status === "Investigating"
            ).length}
          </h2>
        </div>

        <div className="stat-card">
          <CheckCircle color="#16a34a" />
          <p>Resolved</p>
          <h2>
            {incidents.filter(
              i => i.status === "Resolved"
            ).length}
          </h2>
        </div>
      </div>

      {showForm && (
        <div className="panel module-panel">
          <h3>Create New Incident</h3>

          <form
            className="incident-form"
            onSubmit={createIncident}
          >
            <label>
              Incident Title
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Payment service failure"
                required
              />
            </label>

            <label>
              Affected Service
              <input
                value={service}
                onChange={e => setService(e.target.value)}
                placeholder="Payment API"
                required
              />
            </label>

            <label>
              Severity
              <select
                value={severity}
                onChange={e => setSeverity(e.target.value)}
              >
                <option>P1 Critical</option>
                <option>P2 High</option>
                <option>P3 Medium</option>
                <option>P4 Low</option>
              </select>
            </label>

            <label>
              Description
              <textarea
                value={description}
                onChange={e =>
                  setDescription(e.target.value)
                }
                placeholder="Describe the issue..."
                rows={3}
                required
              />
            </label>

            <label>
              Error Logs
              <textarea
                className="log-input"
                value={logs}
                onChange={e => setLogs(e.target.value)}
                placeholder="Paste application error logs..."
                rows={5}
              />
            </label>

            <button
              type="submit"
              className="primary-btn"
            >
              Create Incident
            </button>
          </form>
        </div>
      )}

      <div className="panel module-panel">
        <h3>All Incidents</h3>

        <div className="incident-filters">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search incidents..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option>All</option>
            <option>Investigating</option>
            <option>Identified</option>
            <option>Monitoring</option>
            <option>Resolved</option>
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Incident</th>
              <th>Service</th>
              <th>Severity</th>
              <th>Assigned To</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map(item => (
              <tr key={item.id}>
                <td><strong>{item.title}</strong></td>
                <td>{item.service}</td>

                <td>
                  <span className={
                    severityClass(item.severity)
                  }>
                    {item.severity}
                  </span>
                </td>

                <td>{item.assignedTo}</td>
                <td>{item.status}</td>

                <td>
                  <button
                    className="secondary-btn"
                    onClick={() => openIncident(item)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="empty-state">
            No incidents found.
          </p>
        )}
      </div>

      {activeIncident && (
        <div className="panel module-panel">
          <div className="incident-heading">
            <h2>{activeIncident.title}</h2>

            <button
              className="secondary-btn"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <div className="incident-details">
            <p>
              <strong>Service:</strong>{" "}
              {activeIncident.service}
            </p>

            <p>
              <strong>Assigned Engineer:</strong>{" "}
              {activeIncident.assignedTo}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {activeIncident.status}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {activeIncident.description}
            </p>
          </div>

          <h3>Error Logs</h3>

          <pre className="error-logs">
            {activeIncident.logs || "No logs provided"}
          </pre>

          <div className="memory-panel">
            <Brain size={30} />
            <div>
              <h3>Hindsight AI Analysis</h3>
              <p>Retrieve historical incidents and investigate possible root causes.</p>
              <button className="primary-btn" disabled={analyzing !== null}
                onClick={() => runAnalysis(activeIncident)}>
                {analyzing === activeIncident.id ? "Analyzing with Hindsight..." : "Analyze with AI"}
              </button>
              {analysisError?.id === activeIncident.id && (
                <p role="alert" style={{ color: "#b91c1c" }}>{analysisError.message}</p>
              )}
            </div>
          </div>

          {activeIncident.aiAnalysis && (
            <div className="panel module-panel" style={{ overflowWrap: "anywhere" }}>
              <h3>Recalled Historical Memories ({activeIncident.memories?.length || 0})</h3>
              {activeIncident.memories?.length ? (
                <ul>{activeIncident.memories.map((memory, index) => (
                  <li key={index}>{typeof memory === "string" ? memory : JSON.stringify(memory)}</li>
                ))}</ul>
              ) : <p>No historical memories returned.</p>}
              <h3>AI Analysis</h3>
              <p className="muted-text">AI suggestions require engineer verification.</p>
              <ReactMarkdown>{activeIncident.aiAnalysis}</ReactMarkdown>
            </div>
          )}

          {activeIncident.status !== "Resolved" && (
            <div className="panel module-panel" style={{ overflowWrap: "anywhere" }}>
              <h3><Brain size={20} /> AI Engineer Recommendations</h3>
              <p className="muted-text">Powered by Hindsight: skills, availability and historical incident experience.</p>
              <button className="primary-btn" disabled={recommending !== null || retaining}
                onClick={() => runRecommendation(activeIncident)}>
                {recommending === activeIncident.id ? "Finding engineers..." : "Recommend Engineers"}
              </button>
              {recommendationError?.id === activeIncident.id && (
                <p role="alert" style={{ color: "#b91c1c" }}>{recommendationError.message}</p>
              )}
              {activeIncident.engineerRecommendation && (
                <div>
                  <ReactMarkdown>{activeIncident.engineerRecommendation}</ReactMarkdown>
                  <p className="muted-text">Historical memories retrieved: {activeIncident.recommendationMemories?.length || 0}</p>
                  <details>
                    <summary>View supporting memories</summary>
                    <ul>{(activeIncident.recommendationMemories || []).map((memory, index) => <li key={index}>{memory}</li>)}</ul>
                  </details>
                  <p className="muted-text">Review the AI recommendation and select an available engineer to confirm assignment.</p>
                  <div className="action-row">
                    <select value={chosenEngineer} onChange={e => setChosenEngineer(e.target.value)}>
                      <option value="">Select engineer</option>
                      {getData().engineers.filter(e => e.available).map(e => (
                        <option key={e.id} value={String(e.id)}>{e.name} — {e.skills}</option>
                      ))}
                    </select>
                    <button className="primary-btn" disabled={!chosenEngineer || retaining || recommending !== null}
                      onClick={() => assignEngineer(activeIncident)}>Confirm Assignment</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeIncident.status !== "Resolved" && (
            <>
              <div className="action-row">
                <button
                  className="secondary-btn"
                  onClick={() =>
                    changeStatus(selected, "Identified")
                  }
                >
                  Mark Identified
                </button>

                <button
                  className="secondary-btn"
                  onClick={() =>
                    changeStatus(selected, "Monitoring")
                  }
                >
                  Start Monitoring
                </button>
              </div>

              <div className="incident-form resolution-form">
                <label>
                  Root Cause
                  <textarea
                    value={rootCause}
                    onChange={e =>
                      setRootCause(e.target.value)
                    }
                    placeholder="What caused this incident?"
                    rows={3}
                  />
                </label>

                <label>
                  Resolution
                  <textarea
                    value={resolution}
                    onChange={e =>
                      setResolution(e.target.value)
                    }
                    placeholder="How was the incident fixed?"
                    rows={3}
                  />
                </label>

                <button
  className="primary-btn"
  onClick={resolveIncident}
  disabled={retaining}
>
  <CheckCircle size={18} />

  {retaining
    ? "Saving to Hindsight..."
    : "Resolve Incident"}
</button>
              </div>
            </>
          )}

          {activeIncident.status === "Resolved" && (
            <div className="resolved-panel">
              <h3>Incident Resolved</h3>
              <p>
                <strong>Root Cause:</strong>{" "}
                {activeIncident.rootCause}
              </p>
              <p>
                <strong>Resolution:</strong>{" "}
                {activeIncident.resolution}
              </p>
              <p>
  {activeIncident.memorySaved
    ? "Successfully retained in Hindsight Memory."
    : "Resolution saved locally."}
</p>
            </div>
          )}

          <h3 className="timeline-heading">
            Incident Timeline
          </h3>

          {activeIncident.timeline.map((item, index) => (
            <div className="timeline-item" key={index}>
              <div className="timeline-dot" />

              <div>
                <strong>{item.event}</strong>
                <p className="muted-text">
                  {new Date(item.time).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
