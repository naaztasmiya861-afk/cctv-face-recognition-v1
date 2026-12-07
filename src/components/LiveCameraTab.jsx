"use client";

export default function LiveCameraTab() {
  return (
    <section id="tab-live-camera" className="tab-pane">
      <div className="live-camera-grid">
        {/* Left: Controls & Live Viewport */}
        <div className="card live-camera-main">
          <div className="live-cam-toolbar">
            <div className="live-cam-toolbar-left">
              <span id="live-cam-status-pill" className="live-cam-status-pill off">
                Camera off: Standby
              </span>
              <span id="live-liveness-pill" className="live-liveness-pill idle">
                Liveness: Standby
              </span>
              <div className="live-target-wrap">
                <label htmlFor="live-target-selector" className="live-target-label">
                  Target
                </label>
                <select id="live-target-selector" className="select-input">
                  <option value="auto">⚡ Auto-Scan All Enrolled</option>
                </select>
              </div>
            </div>
            <button type="button" id="btn-live-cam-toggle" className="btn btn-camera">
              Start camera
            </button>
          </div>

          <div className="viewport-wrapper live-viewport-box">
            <canvas id="live-cctv-viewport" width="854" height="480" />
            <div className="cctv-hud-overlay">
              <div className="hud-top-left">
                <div>
                  <span className="rec-dot" /> REC [LIVE CAMERA]
                </div>
                <div className="hud-sub">
                  FPS: <span id="live-hud-fps">30</span> | ENGINE: ARCFACE_512D
                </div>
              </div>
              <div className="hud-top-right">LIVE</div>
              <div className="live-hud-bottom-row">
                <span id="live-hud-label" className="live-hud-status">
                  STANDBY: CLICK START CAMERA
                </span>
                <span id="live-tracklet-counter" className="live-hud-tracklets">
                  TRACKLETS: 0
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Identity Inspector + How To Use */}
        <div className="live-camera-side">
          <div className="card live-inspector-card">
            <div className="panel-header" style={{ marginBottom: "12px" }}>
              <h3>Identity inspector</h3>
            </div>

            <div className="live-faces-row">
              <div className="live-face-slot">
                <span className="live-face-caption">Face from camera</span>
                <div className="live-face-frame" id="live-face-cam-frame">
                  <canvas id="live-face-crop" width="120" height="120" />
                </div>
              </div>
              <div className="live-face-slot">
                <span className="live-face-caption">Enrolled reference</span>
                <div className="live-face-frame">
                  <img id="live-enrolled-ref" alt="Enrolled reference portrait" />
                </div>
              </div>
            </div>

            <div className="live-insp-status-row">
              <span id="live-insp-pill" className="bridge-status-pill red">
                NOT FOUND (0%)
              </span>
              <span id="live-insp-dist" className="live-insp-dist">
                Dist: —
              </span>
            </div>

            <div className="live-insp-meta-block">
              <strong id="live-insp-name">Standby</strong>
              <span id="live-insp-meta" className="live-insp-sub">
                Select target person and start camera
              </span>
              <span id="live-insp-db" className="live-insp-db">
                DB 0/0 faces ready
              </span>
            </div>
          </div>

          <div className="card how-to-use-card">
            <h3 className="how-to-title">How to use</h3>
            <ol className="how-to-list">
              <li>Choose the target person.</li>
              <li>Face the camera &amp; blink naturally to pass liveness.</li>
              <li>Green means matched &amp; liveness verified; Amber means blink/turn head.</li>
              <li>Red means not found.</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Live Identity Verification Inspector */}
      <div className="identity-inspector-card card live-bottom-inspector">
        <div className="panel-header">
          <div className="inspector-title">
            <span className="live-pulse" />
            <h3>Live Identity Verification Inspector</h3>
            <span className="subtext">Real-time biometric comparison between live camera face and enrolled reference portrait</span>
          </div>
          <div className="badge-v1">LIVE FRAME SYNC</div>
        </div>

        <div className="verification-comparison-box">
          {/* Left: Detected Face from Camera */}
          <div className="comparison-column detected-column">
            <div className="col-header">
              <span className="box-badge blue">1. DETECTED IN VIDEO CLIP</span>
              <span className="cam-indicator" id="live-bot-cam-source">
                LAPTOP CAMERA (LIVE)
              </span>
            </div>
            <div className="face-preview-wrapper">
              <canvas id="live-bot-face-crop" className="inspector-crop-canvas" width="120" height="120" />
            </div>
            <div className="face-meta-info">
              <strong id="live-bot-det-label">NOT FOUND: Standby</strong>
              <div className="meta-row">
                Pose: <span>Frontal (Yaw: 4&deg;)</span>
              </div>
              <div className="meta-row">
                Resolution: <span>Optimal (Live Feed)</span>
              </div>
            </div>
          </div>

          {/* Center: Biometric Comparison Bridge */}
          <div className="comparison-bridge">
            <div className="bridge-metric-circle denied" id="live-bot-circle">
              <span className="metric-num" id="live-bot-match-score">
                0%
              </span>
              <span className="metric-lbl">MATCH</span>
            </div>
            <div className="bridge-status-pill red" id="live-bot-status-pill">
              NOT FOUND (0%)
            </div>
            <div className="bridge-details">
              <span>
                Metric: <strong>ArcFace 512-D Cosine</strong>
              </span>
              <span>
                Distance: <strong id="live-bot-distance">Dist: —</strong>
              </span>
            </div>
          </div>

          {/* Right: Enrolled Reference Portrait */}
          <div className="comparison-column enrolled-column">
            <div className="col-header">
              <span className="box-badge green">2. ENROLLED GALLERY REFERENCE</span>
              <span className="badge-code" id="live-bot-badge">
                —
              </span>
            </div>
            <div className="face-preview-wrapper">
              <img id="live-bot-ref-img" className="enrolled-portrait-img" alt="Enrolled Reference Portrait" />
            </div>
            <div className="face-meta-info">
              <strong id="live-bot-enrolled-name">Standby</strong>
              <div className="meta-row" id="live-bot-enrolled-dept">
                —
              </div>
              <div className="meta-row">
                <span className="clearance-pill" id="live-bot-enrolled-clearance">
                  —
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
