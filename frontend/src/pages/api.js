const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(endpoint, data) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

function incidentPayload(incident) {
  return {
    incident_id: String(incident.id),
    title: incident.title,
    service: incident.service,
    severity: incident.severity.split(" ")[0],
    description: incident.description,
    logs: incident.logs || "",
  };
}

// Analyze incident using Hindsight
export async function analyzeIncident(incident) {
  return request(
    "/api/incidents/analyze",
    incidentPayload(incident)
  );
}

// Store resolved incident in Hindsight
export async function retainIncident(
  incident,
  rootCause,
  resolution,
  engineer
) {
  return request("/api/memory/retain", {
    ...incidentPayload(incident),
    root_cause: rootCause.trim(),
    resolution: resolution.trim(),
    resolved_by: engineer?.name || "",
    engineer_skills: engineer?.skills || "",
  });
}
// Retrieve historical memories
export async function recallMemories(query) {
  return request("/api/memory/recall", {
    query,
  });
}

// Check backend and Hindsight connection
export async function checkHealth() {
  const response = await fetch(`${API_URL}/api/health`);

  if (!response.ok) {
    throw new Error("Health check failed");
  }

  return response.json();
}
export async function getMemoryStats() {
  const response = await fetch(
    `${API_URL}/api/memory/stats`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch memory statistics");
  }

  return response.json();
}
export async function recommendEngineers(
  incident,
  engineers
) {
  return request("/api/engineers/recommend", {
    incident: incidentPayload(incident),
    engineers: engineers.map(e => ({
      id: e.id,
      name: e.name,
      skills: e.skills,
      available: e.available
    }))
  });
}