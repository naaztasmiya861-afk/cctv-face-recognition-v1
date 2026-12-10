"use client";

export default function InvestigationTab() {
  return (
    <section id="tab-investigation" className="tab-pane">
      {/* Compact Action Toolbar */}
      <div className="investigation-toolbar">
        <div className="inv-toolbar-left">
          <div className="inv-target-group">
            <label htmlFor="clip-bar-target-select" className="inv-target-label">
              Target
            </label>
            <select id="clip-bar-target-select" className="select-input">
              <option value="auto">⚡ Auto-Scan All Enrolled</option>
            </select>
          </div>
          <input type="file" id="direct-clip-input" accept="video/mp4,video/webm,video/quicktime,video/*" multiple style={{ display: "none" }} />
          <button type="button" id="btn-upload-direct-clip" className="btn btn-primary">
            Insert video clip
          </button>
          <select id="cam-selector" className="select-input select-cam-compact" aria-label="Select archived camera">
            <option value="cam-02">CAM-02: Secure Lab Corridor</option>
            <option value="cam-01">CAM-01: Main HQ Entrance</option>
            <option value="cam-03">CAM-03: Server Vault B1</option>
          </select>
        </div>

        <div className="inv-toolbar-right">
          <button type="button" id="btn-export-audit" className="btn btn-secondary">
            Export audit CSV
          </button>
        </div>
      </div>

      <div className="investigation-grid">
        {/* Left: Video Viewport & Scrubber */}
        <div className="video-panel card">
          <div className="inv-feed-meta-strip">
            <span className="cam-badge" id="current-cam-badge">
              CAM-02 (Secure Lab Corridor)
            </span>
            <span className="cam-timestamp" id="video-clock">
              2026-11-27 14:15:32 IST
            </span>
          </div>

          <div className="viewport-wrapper">
            <video id="cctv-video" loop playsInline muted crossOrigin="anonymous" style={{ display: "none" }} />
            <canvas id="cctv-viewport" width="854" height="480" />
            <div className="cctv-hud-overlay">
              <div className="hud-top-left">
                <div>
                  <span className="rec-dot" /> REC [ARCHIVED]
                </div>
                <div className="hud-sub">
                  FPS: <span id="hud-fps">24</span> | DEC: NVDEC_SIM
                </div>
              </div>
              <div className="live-hud-bottom-row">
                <div className="hud-bottom-left" id="hud-detection-label">
                  STANDBY: SCANNING FRAMES...
                </div>
                <span className="live-hud-tracklets" id="active-tracklet-counter">
                  TRACKLETS: 0
                </span>
              </div>
            </div>
          </div>

          {/* Scrubber Bar */}
          <div className="scrubber-bar">
            <button type="button" id="btn-toggle-play" className="btn btn-secondary btn-sm">
              Pause
            </button>
            <button type="button" id="btn-reset-video" className="btn btn-secondary btn-sm" title="Restart clip">
              Restart
            </button>
            <input type="range" id="video-scrubber" min="0" max="100" defaultValue="0" step="0.1" />
            <span className="scrubber-time-readout">
              <span id="current-time-display">00:00</span> / <span id="duration-display">00:45</span>
            </span>
          </div>

          {/* Historical Video Search Panel */}
          <div className="hist-search-panel" id="hist-search-panel">
            <div className="hist-search-header">
              <h4>Search entire video</h4>
              <span className="hist-status-pill" id="hist-search-status-pill">
                Ready
              </span>
            </div>

            <div className="hist-clip-queue-row" id="hist-clip-queue-row" style={{ display: "none" }} />

            <div className="hist-search-controls">
              <select
                id="hist-scan-interval"
                className="select-input hist-interval-select"
                defaultValue="1"
                aria-label="Scan sampling interval"
              >
                <option value="0.5">Thorough: every 0.5 s</option>
                <option value="1">Balanced: every 1 s</option>
                <option value="2">Fast: every 2 s</option>
                <option value="5">Quick: every 5 s</option>
              </select>

              <input type="file" id="hist-target-photo-input" accept="image/*" style={{ display: "none" }} />
              <button type="button" id="btn-hist-upload-photo" className="btn btn-secondary btn-sm">
                Upload target photo
              </button>

              <div className="hist-adhoc-chip" id="hist-adhoc-chip" style={{ display: "none" }}>
                <img id="hist-adhoc-thumb" alt="Uploaded target" />
                <span id="hist-adhoc-name">Uploaded photo</span>
                <button
                  type="button"
                  id="btn-hist-clear-photo"
                  className="hist-adhoc-clear"
                  title="Clear uploaded target photo"
                >
                  &times;
                </button>
              </div>

              <div className="hist-action-buttons">
                <button type="button" id="btn-hist-search" className="btn btn-primary btn-sm">
                  Search video
                </button>
                <button type="button" id="btn-hist-pause" className="btn btn-secondary btn-sm" disabled>
                  Pause
                </button>
                <button type="button" id="btn-hist-resume" className="btn btn-secondary btn-sm" disabled>
                  Resume
                </button>
                <button type="button" id="btn-hist-cancel" className="btn btn-secondary btn-sm" disabled>
                  Cancel
                </button>
              </div>
            </div>

            <div className="hist-progress-row" id="hist-progress-row" style={{ display: "none" }}>
              <div className="hist-progress-track">
                <div className="hist-progress-fill" id="hist-progress-fill" />
              </div>
              <span className="hist-progress-text" id="hist-progress-text">
                0% | 00:00 / 00:00 | —
              </span>
            </div>

            <div className="hist-results-section" id="hist-results-section" style={{ display: "none" }}>
              <div className="hist-results-summary" id="hist-results-summary" />
              <div className="hist-results-list" id="hist-results-list" />
            </div>
          </div>
        </div>

        {/* Right Side: Identity Inspector */}
        <div className="investigation-side">
          <div className="card live-inspector-card">
            <div className="panel-header" style={{ marginBottom: "12px" }}>
              <h3>Identity inspector</h3>
              <span className="cam-indicator" id="insp-cam-source">
                CAM-02
              </span>
            </div>

            <div className="live-faces-row">
              <div className="live-face-slot">
                <span className="live-face-caption">Detected in video</span>
                <div className="live-face-frame">
                  <canvas id="detected-face-crop" width="120" height="120" />
                </div>
              </div>
              <div className="live-face-slot">
                <span className="live-face-caption">Enrolled reference</span>
                <div className="live-face-frame">
                  <img id="enrolled-face-reference" className="enrolled-portrait-img" alt="Enrolled Reference Portrait" />
                </div>
              </div>
            </div>

            <div className="live-insp-status-row">
              <span className="bridge-status-pill red" id="bridge-status-pill">
                NOT FOUND (0%)
              </span>
              <span className="live-insp-dist" id="bridge-distance">
                Dist: —
              </span>
            </div>

            <div className="live-insp-meta-block">
              <strong id="insp-enrolled-name">Standby</strong>
              <div className="inv-insp-subline">
                <span id="insp-enrolled-dept">Select a target</span> | Badge <span id="insp-enrolled-badge">—</span> |{" "}
                <span id="insp-enrolled-clearance">—</span>
              </div>
              <span className="live-insp-db" id="insp-det-label">
                NOT FOUND (0%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Video Identity Verification Inspector */}
      <div className="identity-inspector-card card live-bottom-inspector">
        <div className="panel-header">
          <div className="inspector-title">
            <span className="live-pulse" />
            <h3>Video Identity Verification Inspector</h3>
            <span className="subtext">Biometric comparison between uploaded video clip face and enrolled reference portrait</span>
          </div>
          <div id="inspector-sync-badge" className="badge-v1">
            VIDEO FRAME SYNC
          </div>
        </div>

        <div className="verification-comparison-box">
          {/* Left: Detected Face from Video Clip */}
          <div className="comparison-column detected-column">
            <div className="col-header">
              <span className="box-badge blue">1. DETECTED IN VIDEO CLIP</span>
              <span className="cam-indicator" id="inv-bot-cam-source">
                CAM-02
              </span>
            </div>
            <div className="face-preview-wrapper">
              <canvas id="inv-bot-face-crop" className="inspector-crop-canvas" width="120" height="120" />
            </div>
            <div className="face-meta-info">
              <strong id="inv-bot-det-label">STANDBY: SELECT TARGET &amp; CLIP</strong>
              <div className="meta-row">
                Pose: <span id="insp-det-pose">Frontal (Yaw: 4&deg;)</span>
              </div>
              <div className="meta-row">
                Resolution: <span id="insp-det-res">54x130 px (Optimal)</span>
              </div>
            </div>
          </div>

          {/* Center: Biometric Comparison Bridge */}
          <div className="comparison-bridge">
            <div className="bridge-metric-circle denied" id="inv-bot-circle">
              <span className="metric-num" id="inv-bot-match-score">
                0%
              </span>
              <span className="metric-lbl">MATCH</span>
            </div>
            <div className="bridge-status-pill red" id="inv-bot-status-pill">
              NOT FOUND (0%)
            </div>
            <div className="bridge-details">
              <span>
                Metric: <strong>ArcFace 512-D Cosine</strong>
              </span>
              <span>
                Distance: <strong id="inv-bot-distance">Scanning...</strong>
              </span>
            </div>
          </div>

          {/* Right: Enrolled Gallery Reference */}
          <div className="comparison-column enrolled-column">
            <div className="col-header">
              <span className="box-badge green">2. ENROLLED GALLERY REFERENCE</span>
              <span className="badge-code" id="inv-bot-badge">
                AUTO
              </span>
            </div>
            <div className="face-preview-wrapper">
              <img
                id="inv-bot-ref-img"
                className="enrolled-portrait-img"
                alt="Enrolled Reference Portrait"
                style={{ display: "none" }}
              />
            </div>
            <div className="face-meta-info">
              <strong id="inv-bot-enrolled-name">No target selected</strong>
              <div className="meta-row" id="inv-bot-enrolled-dept">
                Select a target from the dropdown above
              </div>
              <div className="meta-row">
                <span className="clearance-pill" id="inv-bot-enrolled-clearance">
                  Standby
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
