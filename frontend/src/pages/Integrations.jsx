
import { useState, useEffect, useCallback, useRef } from "react";
import {
  Brain,
  Server,
  RefreshCw,
  CheckCircle,
  XCircle,
  Plug,
  Clock
} from "lucide-react";

import { checkHealth } from "./api";

export default function Integrations() {
  const [health, setHealth] = useState({
    backend: "checking",
    hindsight: "checking"
  });

  const [loading, setLoading] = useState(false);
  const [lastConnected, setLastConnected] = useState(null);
  const [error, setError] = useState("");
  const busy = useRef(false);

  const testConnection = useCallback(async () => {
    if (busy.current) return;

    busy.current = true;
    setLoading(true);
    setError("");

    try {
      const data = await checkHealth();

      setHealth({
        backend: data.backend,
        hindsight: data.hindsight
      });

      if (
        data.backend === "connected" &&
        data.hindsight === "connected"
      ) {
        setLastConnected(new Date().toLocaleString());
      } else {
        setError("One or more services are unavailable.");
      }
    } catch (err) {
      setHealth({
        backend: "disconnected",
        hindsight: "unavailable"
      });

      setError("Unable to reach the backend server.");
    } finally {
      setLoading(false);
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    testConnection();

    const timer = setInterval(testConnection, 60000);

    return () => clearInterval(timer);
  }, [testConnection]);

  const integrations = [
    {
      name: "Hindsight Cloud",
      description:
        "Persistent AI memory, historical incident retrieval and intelligent reflection.",
      icon: Brain,
      status: health.hindsight,
      features: [
        "Retain incident knowledge",
        "Recall historical memories",
        "Reflect and generate AI analysis"
      ]
    },
    {
      name: "FastAPI Backend",
      description:
        "Backend API connecting Phoenix AI with the Hindsight memory engine.",
      icon: Server,
      status: health.backend,
      features: [
        "Incident analysis API",
        "Memory storage and retrieval",
        "Service health monitoring"
      ]
    }
  ];

  const connectedCount = integrations.filter(
    (item) => item.status === "connected"
  ).length;

  return (
    <div className="integration-page">
      <div className="integration-header">
        <div>
          <h1>Integrations</h1>
          <p>
            Manage and monitor connected services.
          </p>
        </div>

        <button
          className="integration-button"
          onClick={testConnection}
          disabled={loading}
        >
          <RefreshCw
            size={18}
            className={loading ? "integration-spin" : ""}
          />
          {loading ? "Checking..." : "Test Connection"}
        </button>
      </div>

      <div className="integration-stats">
        <div className="integration-card">
          <Plug size={26} color="#7c3aed" />
          <p>Total Integrations</p>
          <h2>{integrations.length}</h2>
        </div>

        <div className="integration-card">
          <CheckCircle size={26} color="#16a34a" />
          <p>Connected Services</p>
          <h2>{connectedCount}</h2>
        </div>

        <div className="integration-card">
          <Clock size={26} color="#7c3aed" />
          <p>Last Successful Connection</p>
          <h3>{lastConnected || "Not verified yet"}</h3>
        </div>
      </div>

      {error && (
        <div className="integration-error">
          {error}
        </div>
      )}

      <div className="integration-services">
        {integrations.map((item) => {
          const Icon = item.icon;
          const connected = item.status === "connected";
          const checking = item.status === "checking";

          return (
            <div
              className="integration-service-card"
              key={item.name}
            >
              <div className="integration-service-header">
                <div className="integration-icon">
                  <Icon size={28} />
                </div>

                <span
                  className={`integration-status ${
                    connected
                      ? "integration-online"
                      : "integration-offline"
                  }`}
                >
                  {connected ? (
                    <CheckCircle size={16} />
                  ) : checking ? (
                    <RefreshCw size={16} />
                  ) : (
                    <XCircle size={16} />
                  )}

                  {connected
                    ? "Connected"
                    : checking
                    ? "Checking"
                    : "Unavailable"}
                </span>
              </div>

              <h2>{item.name}</h2>
              <p>{item.description}</p>

              <div className="integration-features">
                <h4>Capabilities</h4>

                {item.features.map((feature) => (
                  <div key={feature}>
                    <CheckCircle size={17} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button
                className="integration-outline-button"
                onClick={testConnection}
                disabled={loading}
              >
                <RefreshCw size={16} />
                {loading ? "Checking..." : "Verify Connection"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="integration-info">
        <Brain size={25} />
        <div>
          <h3>Live Integration Monitoring</h3>
          <p>
            Connection statuses are retrieved from the backend
            automatically every 60 seconds.
          </p>
        </div>
      </div>
    </div>
  );
}
