"use client";

import { useEffect, useState } from "react";

export default function AIServiceStatus() {
  const [state, setState] = useState({ loading: true });

  async function refresh() {
    setState({ loading: true });
    try {
      const response = await fetch("/api/ai/health", { cache: "no-store" });
      const data = await response.json();
      setState({ loading: false, online: response.ok, ...data });
    } catch {
      setState({ loading: false, online: false });
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="card ai-service-card">
      <div className="settings-card-header">
        <h3>AI recognition service</h3>
        <p className="subtext">
          Python inference service for authorized face enrollment, historical video analysis and RTSP camera processing.
        </p>
      </div>
      <div className="ai-service-status-row">
        <span className={`ai-service-dot ${state.online ? "online" : "offline"}`} />
        <strong>
          {state.loading ? "Checking service…" : state.online ? "Service reachable" : "Service unavailable"}
        </strong>
        <button type="button" className="btn btn-secondary btn-sm" onClick={refresh}>
          Refresh status
        </button>
      </div>
      <div className="ai-service-meta">
        <span>Database: <strong>{state.database || "—"}</strong></span>
        <span>Model: <strong>{state.model || "—"}</strong></span>
        <span>Inference: <strong>{state.model_enabled ? "Enabled" : "Disabled / not configured"}</strong></span>
      </div>
      <p className="recognition-hint">
        A reachable service does not mean face inference is ready. Install model weights you are licensed to use, configure the database, and enable the model before testing. Candidate matches require human review.
      </p>
    </div>
  );
}
