"use client";

export default function DashboardTab() {
  return (
    <section id="tab-dashboard" className="tab-pane active">
      {/* 4 KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card card">
          <span className="kpi-label">Cameras online</span>
          <strong className="kpi-value" id="kpi-cameras-online">
            3 / 3
          </strong>
          <span className="kpi-pill green">All feeds live</span>
        </div>
        <div className="kpi-card card">
          <span className="kpi-label">Enrolled personnel</span>
          <strong className="kpi-value" id="kpi-enrolled-count">
            5
          </strong>
          <span className="kpi-pill blue">Gallery ready</span>
        </div>
        <div className="kpi-card card">
          <span className="kpi-label">Sightings today</span>
          <strong className="kpi-value" id="kpi-sightings-count">
            0
          </strong>
          <span className="kpi-pill green">Authorised</span>
        </div>
        <div className="kpi-card card">
          <span className="kpi-label">Not-found alerts</span>
          <strong className="kpi-value" id="kpi-alerts-count">
            0
          </strong>
          <span className="kpi-pill amber">Needs review</span>
        </div>
      </div>

      {/* Camera Wall + Recent Alerts */}
      <div className="dashboard-main-grid">
        {/* Left: 2x2 Camera Wall */}
        <div className="card camera-wall-card">
          <div className="panel-header">
            <h3>Camera wall</h3>
            <button type="button" id="btn-open-investigation" className="btn btn-secondary btn-sm">
              Open Investigation
            </button>
          </div>

          <div className="camera-wall-grid">
            <div className="camera-tile" data-cam="cam-01" role="button" tabIndex={0}>
              <div className="camera-tile-screen">
                <span className="tile-rec">REC</span>
                <span className="tile-zone">LOBBY</span>
                <div className="tile-box muted" id="cam-01-box">
                  <span className="tile-box-tag" id="cam-01-label">
                    Standby
                  </span>
                </div>
              </div>
              <div className="camera-tile-footer">
                <span className="tile-name">CAM-01 Main HQ Entrance</span>
                <span className="tile-status online" id="cam-01-status">
                  Online
                </span>
              </div>
            </div>

            <div className="camera-tile" data-cam="cam-02" role="button" tabIndex={0}>
              <div className="camera-tile-screen">
                <span className="tile-rec">REC</span>
                <span className="tile-zone">3F</span>
                <div className="tile-box muted" id="cam-02-box">
                  <span className="tile-box-tag" id="cam-02-label">
                    Standby
                  </span>
                </div>
              </div>
              <div className="camera-tile-footer">
                <span className="tile-name">CAM-02 Secure Lab Corridor</span>
                <span className="tile-status online" id="cam-02-status">
                  Online
                </span>
              </div>
            </div>

            <div className="camera-tile" data-cam="cam-03" role="button" tabIndex={0}>
              <div className="camera-tile-screen">
                <span className="tile-rec">REC</span>
                <span className="tile-zone">B1</span>
                <div className="tile-box muted" id="cam-03-box">
                  <span className="tile-box-tag" id="cam-03-label">
                    Standby
                  </span>
                </div>
              </div>
              <div className="camera-tile-footer">
                <span className="tile-name">CAM-03 Server Vault B1</span>
                <span className="tile-status online" id="cam-03-status">
                  Online
                </span>
              </div>
            </div>

            <div className="camera-tile" data-cam="webcam" role="button" tabIndex={0}>
              <div className="camera-tile-screen">
                <span className="tile-rec">REC</span>
                <span className="tile-zone">WEBCAM</span>
                <div className="tile-box muted" id="webcam-tile-box">
                  <span className="tile-box-tag" id="webcam-tile-label">
                    Ready
                  </span>
                </div>
              </div>
              <div className="camera-tile-footer">
                <span className="tile-name">Live Camera</span>
                <span className="tile-status online" id="webcam-tile-status">
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Recent Alerts */}
        <div className="card recent-alerts-card">
          <div className="panel-header">
            <h3>Recent alerts</h3>
            <div className="alerts-header-actions" id="alerts-header-actions">
              <label className="alerts-select-all-label" title="Select all alerts">
                <input type="checkbox" id="alerts-select-all" />
                <span>Select all</span>
              </label>
              <button type="button" id="btn-delete-alerts" className="btn btn-danger-outline btn-sm" disabled>
                Delete
              </button>
            </div>
          </div>
          <div className="recent-alerts-list" id="recent-alerts-list">
            {/* Dynamically populated */}
          </div>
        </div>
      </div>
    </section>
  );
}
