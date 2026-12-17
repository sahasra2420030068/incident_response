import { checkAutoEscalation } from "./services/autoEscalation";

import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import OnCall from "./pages/OnCall";
import Engineers from "./pages/Engineers";
import Alerts from "./pages/Alerts";
import Incidents from "./pages/Incidents";
import Memory from "./pages/Memory";
import Integrations from "./pages/Integrations";

import { checkHealth } from "./pages/api";

import "./App.css";

export default function App() {
  const [health, setHealth] = useState({
    backend: "checking",
    hindsight: "checking"
  });
useEffect(() => {
    checkAutoEscalation();

    const timer = setInterval(() => {
      checkAutoEscalation();
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    let checking = false;

    async function updateHealth() {
      if (checking) return;
      checking = true;

      try {
        const data = await checkHealth();

        if (active) {
          setHealth({
            backend: data.backend,
            hindsight: data.hindsight
          });
        }
      } catch (error) {
        if (active) {
          setHealth({
            backend: "disconnected",
            hindsight: "disconnected"
          });
        }
      } finally {
        checking = false;
      }
    }

    updateHealth();

    const interval = setInterval(updateHealth, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="app-layout">

        <Sidebar health={health} />

        <div className="main-layout">

          <Navbar health={health} />

          <main className="main-content">
            <Routes>

              <Route path="/" element={<Dashboard />} />

              <Route path="/oncall" element={<OnCall />} />

              <Route path="/engineers" element={<Engineers />} />

              <Route path="/alerts" element={<Alerts />} />

              <Route path="/incidents" element={<Incidents />} />

              <Route path="/memory" element={<Memory />} />

              <Route path="/integrations" element={<Integrations />} />

            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}