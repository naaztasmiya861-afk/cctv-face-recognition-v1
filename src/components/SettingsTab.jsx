"use client";

import AIServiceStatus from "@/components/AIServiceStatus";

export default function SettingsTab() {
  const downloadHtmlReport = async () => {
    try {
      const res = await fetch("/docs/ARCFACE_MIGRATION.md", { cache: "no-store" });
      if (!res.ok) return;
      const mdText = await res.text();
      const escaped = mdText
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Euclidean to ArcFace Migration Documentation</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 920px; margin: 40px auto; padding: 0 24px; color: #0f172a; line-height: 1.6; }
    h1, h2 { color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
    pre { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; white-space: pre-wrap; word-break: break-word; font-family: "JetBrains Mono", Consolas, monospace; font-size: 13px; }
    .print-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .print-btn { background: #2563eb; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; cursor: pointer; font-weight: 600; }
    @media print { .print-bar { display: none; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <strong>CCTV Vision Search — Architecture Documentation</strong>
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <pre>${escaped}</pre>
</body>
</html>`;
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Euclidean_to_ArcFace_Migration.html";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // ignore fetch error
    }
  };

  return (
    <section id="tab-architecture" className="tab-pane">
      <div className="settings-stack">
        <AIServiceStatus />
        <p className="settings-device-note">Changes apply to this device after you save.</p>

        <div className="card recognition-card">
          <div className="settings-card-header">
            <h3>Recognition</h3>
            <p className="subtext">How strict the face match is. Lower distance means a closer match.</p>
          </div>

          <div className="recognition-controls">
            <div className="recognition-field">
              <div className="recognition-label-row">
                <label htmlFor="rec-strict-slider">Strict match distance</label>
                <span id="rec-strict-val" className="recognition-value">
                  0.46
                </span>
              </div>
              <input
                type="range"
                id="rec-strict-slider"
                className="recognition-slider"
                min="0.30"
                max="0.70"
                step="0.01"
                defaultValue="0.46"
              />
              <p className="recognition-hint">Accepted on its own at or below this value.</p>
            </div>

            <div className="recognition-field">
              <div className="recognition-label-row">
                <label htmlFor="rec-video-slider">Video clip match distance</label>
                <span id="rec-video-val" className="recognition-value">
                  0.52
                </span>
              </div>
              <input
                type="range"
                id="rec-video-slider"
                className="recognition-slider"
                min="0.30"
                max="0.75"
                step="0.01"
                defaultValue="0.52"
              />
              <p className="recognition-hint">Used for uploaded clips; also needs a clear margin over the next person.</p>
            </div>

            <div className="recognition-field">
              <div className="recognition-label-row">
                <label htmlFor="rec-live-slider">Live camera match distance</label>
                <span id="rec-live-val" className="recognition-value">
                  0.58
                </span>
              </div>
              <input
                type="range"
                id="rec-live-slider"
                className="recognition-slider"
                min="0.35"
                max="0.80"
                step="0.01"
                defaultValue="0.58"
              />
              <p className="recognition-hint">More tolerant, because lighting and angle vary on a webcam.</p>
            </div>

            <div className="recognition-field">
              <div className="recognition-label-row">
                <label htmlFor="rec-margin-slider">Margin over runner-up</label>
                <span id="rec-margin-val" className="recognition-value">
                  0.06
                </span>
              </div>
              <input
                type="range"
                id="rec-margin-slider"
                className="recognition-slider"
                min="0.00"
                max="0.25"
                step="0.01"
                defaultValue="0.06"
              />
              <p className="recognition-hint">How much closer the match must be than the next enrolled person.</p>
            </div>
          </div>

          <div className="recognition-footer">
            <button type="button" id="btn-save-recognition" className="btn btn-primary">
              Save settings
            </button>
            <button type="button" id="btn-reset-recognition" className="btn btn-secondary">
              Reset defaults
            </button>
            <span id="rec-save-status" className="rec-save-status" style={{ display: "none" }}>
              Saved
            </span>
          </div>
        </div>

        <div className="card officers-card">
          <div className="officers-header">
            <h3>Officers and access</h3>
            <p className="subtext">Only the officers listed here can sign in on this device.</p>
          </div>

          <div id="officers-list" className="officers-list">
            {/* Dynamically populated officer access rows */}
          </div>

          <div className="officers-footer">
            <button type="button" id="btn-add-officer" className="btn btn-primary">
              Add officer
            </button>
          </div>
        </div>

        <div className="card recognition-card">
          <div className="settings-card-header">
            <h3>Recognition Architecture Documentation</h3>
            <p className="subtext">
              Technical guide covering the conversion from 128-D ResNet-34 Euclidean distance to 512-D ArcFace Cosine Similarity.
            </p>
          </div>

          <div className="recognition-footer">
            <a
              href="/docs/ARCFACE_MIGRATION.md"
              download="Euclidean_to_ArcFace_Migration.md"
              className="btn btn-primary"
            >
              Download Markdown (.md)
            </a>
            <button type="button" className="btn btn-secondary" onClick={downloadHtmlReport}>
              Download Printable HTML
            </button>
            <a
              href="/docs/ARCFACE_MIGRATION.md"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              Open Document
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
