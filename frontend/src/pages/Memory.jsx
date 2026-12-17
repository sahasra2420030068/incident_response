import { useState, useEffect } from "react";
import {
  Brain,
  Search,
  Database,
  Activity,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import { recallMemories, checkHealth } from "./api";

export default function Memory() {
  const [query, setQuery] = useState("");
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [status, setStatus] = useState("Checking");
  const [error, setError] = useState("");

  async function verifyConnection() {
    setStatus("Checking");

    try {
      const data = await checkHealth();

      setStatus(
        data.hindsight === "connected"
          ? "Connected"
          : "Unavailable"
      );
    } catch {
      setStatus("Disconnected");
    }
  }

  useEffect(() => {
    verifyConnection();
  }, []);

  async function handleSearch(e) {
    e.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setMemories([]);
    setSearched(false);

    try {
      const data = await recallMemories(query.trim());

      setMemories(data.memories || []);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="memory-page">
      <div className="memory-heading">
        <div>
          <h1>Hindsight Memory</h1>
          <p>
            Persistent intelligence from historical incidents.
          </p>
        </div>

        <button
          className="memory-refresh"
          onClick={verifyConnection}
        >
          <RefreshCw size={18} />
          Refresh Status
        </button>
      </div>

      <div className="memory-stats">
        <div className="memory-stat">
          <Brain size={28} color="#7c3aed" />
          <p>Memory Engine</p>
          <h2>Hindsight</h2>
        </div>

        <div className="memory-stat">
          <Database size={28} color="#7c3aed" />
          <p>Retrieved Memories</p>
          <h2>{memories.length}</h2>
        </div>

        <div className="memory-stat">
          <Activity size={28} color="#7c3aed" />
          <p>Connection Status</p>
          <h2
            style={{
              color:
                status === "Connected"
                  ? "#16a34a"
                  : "#d97706",
            }}
          >
            {status}
          </h2>
        </div>
      </div>

      <div className="memory-panel">
        <h3>
          <Search size={22} />
          Search Historical Memories
        </h3>

        <p>
          Retrieve past incidents, root causes,
          successful resolutions and technical knowledge.
        </p>

        <form
          className="memory-search"
          onSubmit={handleSearch}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about previous incidents..."
            required
          />

          <button disabled={loading || !query.trim()}>
            {loading ? "Recalling..." : "Recall Memories"}
          </button>
        </form>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}
      </div>

      <div className="memory-panel">
        <h3>
          <Database size={22} />
          Recalled Knowledge
        </h3>

        {loading && (
          <p>Retrieving knowledge from Hindsight...</p>
        )}

        {!loading && !searched && !error && (
          <div className="memory-empty">
            <Brain size={42} />
            <h3>Explore incident intelligence</h3>
            <p>Enter a query to retrieve historical memories.</p>
          </div>
        )}

        {searched && memories.length === 0 && (
          <p>No relevant historical memories found.</p>
        )}

        {memories.map((memory, index) => (
          <div className="memory-result" key={index}>
            <CheckCircle size={22} color="#7c3aed" />

            <div>
              <h4>Memory {index + 1}</h4>
              <p>{memory}</p>
              <small>Source: Hindsight Cloud</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}