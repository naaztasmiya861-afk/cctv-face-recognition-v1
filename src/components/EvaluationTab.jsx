"use client";

import { useEffect, useRef, useState } from "react";

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

function buildConditionCanvas(img, conditionId) {
  const w = 224;
  const h = 224;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, h);

  const iw = img.naturalWidth || img.width || 224;
  const ih = img.naturalHeight || img.height || 224;
  const scale = Math.min(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (w - dw) / 2;
  const dy = (h - dh) / 2;

  ctx.save();
  if (conditionId === "low_light") {
    ctx.filter = "brightness(52%) contrast(112%)";
    ctx.drawImage(img, dx, dy, dw, dh);
  } else if (conditionId === "bright_glare") {
    ctx.filter = "brightness(148%) contrast(86%)";
    ctx.drawImage(img, dx, dy, dw, dh);
  } else if (conditionId === "distant_blur") {
    // Downscale into tiny 48x48 offscreen canvas then upscale with blur to mimic far CCTV camera
    const small = document.createElement("canvas");
    small.width = 56;
    small.height = 56;
    const sctx = small.getContext("2d");
    sctx.drawImage(img, 0, 0, 56, 56);
    ctx.filter = "blur(1.2px)";
    ctx.drawImage(small, dx, dy, dw, dh);
  } else if (conditionId === "angled_crop") {
    // Mild yaw/perspective skew + horizontal compression to simulate camera angle offset
    ctx.translate(w * 0.5, h * 0.5);
    ctx.transform(0.86, 0.08, -0.05, 0.96, 0, 0);
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.drawImage(img, dx, dy, dw, dh);
  }
  ctx.restore();
  return canvas;
}

const CONDITIONS = [
  { id: "baseline", label: "Baseline Portrait" },
  { id: "low_light", label: "Dim / Low Light (-48%)" },
  { id: "bright_glare", label: "Bright Glare (+48%)" },
  { id: "distant_blur", label: "Distant / Low-Res CCTV" },
  { id: "angled_crop", label: "Off-Axis Camera Angle" }
];

function computeMetricsAtThreshold(trials, threshold, marginThreshold) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  let undetectedGenuine = 0;

  for (const t of trials) {
    const accepted =
      t.detected &&
      Number.isFinite(t.distance) &&
      t.distance <= threshold &&
      (t.runnerUpMargin === null || t.runnerUpMargin >= marginThreshold);

    if (t.isGenuine) {
      if (!t.detected) undetectedGenuine++;
      if (accepted) tp++;
      else fn++;
    } else {
      if (accepted) fp++;
      else tn++;
    }
  }

  const totalGenuine = tp + fn;
  const totalImpostor = fp + tn;
  const far = totalImpostor > 0 ? fp / totalImpostor : 0;
  const frr = totalGenuine > 0 ? fn / totalGenuine : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = totalGenuine > 0 ? tp / totalGenuine : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return { threshold, tp, fp, tn, fn, undetectedGenuine, far, frr, precision, recall, f1 };
}

function estimateEER(trials, marginThreshold) {
  const sweep = [];
  for (let thr = 0.28; thr <= 0.761; thr += 0.01) {
    sweep.push(computeMetricsAtThreshold(trials, Number(thr.toFixed(2)), marginThreshold));
  }

  let best = sweep[0];
  let minDiff = Infinity;
  let crossedEer = null;

  for (let i = 0; i < sweep.length; i++) {
    const cur = sweep[i];
    const diff = Math.abs(cur.far - cur.frr);
    if (diff < minDiff) {
      minDiff = diff;
      best = cur;
    }
    if (i > 0) {
      const prev = sweep[i - 1];
      const d1 = prev.frr - prev.far;
      const d2 = cur.frr - cur.far;
      if ((d1 >= 0 && d2 <= 0) || (d1 <= 0 && d2 >= 0)) {
        const denom = Math.abs(d1 - d2) || 1e-6;
        const alpha = Math.abs(d1) / denom;
        const eerVal = prev.far + alpha * (cur.far - prev.far);
        const eerThr = prev.threshold + alpha * (cur.threshold - prev.threshold);
        crossedEer = { eer: eerVal, threshold: eerThr };
      }
    }
  }

  return {
    eer: crossedEer ? crossedEer.eer : (best.far + best.frr) / 2,
    eerThreshold: crossedEer ? crossedEer.threshold : best.threshold,
    sweep: sweep.filter((s) => Math.round(s.threshold * 100) % 4 === 0)
  };
}

export default function EvaluationTab() {
  const [gallery, setGallery] = useState([]);
  const [customProbes, setCustomProbes] = useState([]);
  const [selectedThreshold, setSelectedThreshold] = useState(0.52);
  const [includeSynthetic, setIncludeSynthetic] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [progressText, setProgressText] = useState("Ready to run model evaluation on enrolled database & custom test images.");
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const syncFromApp = () => {
      const app = typeof window !== "undefined" ? window.app : null;
      if (app && Array.isArray(app.gallery)) {
        setGallery([...app.gallery]);
      }
      if (app && app.neuralEngine && Number.isFinite(app.neuralEngine.MATCH_THRESHOLD)) {
        setSelectedThreshold(app.neuralEngine.MATCH_THRESHOLD);
      }
    };

    syncFromApp();
    window.addEventListener("vision-gallery-updated", syncFromApp);
    return () => window.removeEventListener("vision-gallery-updated", syncFromApp);
  }, []);

  const handleUploadProbes = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const lower = file.name.toLowerCase();
        const guessed = gallery.find((p) => lower.includes((p.name || "").split(" ")[0].toLowerCase()));
        setCustomProbes((prev) => [
          ...prev,
          {
            id: `probe_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            src: ev.target.result,
            expectedPersonId: guessed ? guessed.id : "__unregistered__",
            condition: "External Upload"
          }
        ]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const updateProbeLabel = (id, expectedPersonId) => {
    setCustomProbes((prev) => prev.map((p) => (p.id === id ? { ...p, expectedPersonId } : p)));
  };

  const removeProbe = (id) => {
    setCustomProbes((prev) => prev.filter((p) => p.id !== id));
  };

  const runEvaluation = async () => {
    const app = typeof window !== "undefined" ? window.app : null;
    if (!app || !app.neuralEngine) {
      setProgressText("Neural engine is not initialized yet.");
      return;
    }

    setIsRunning(true);
    setProgressText("Connecting to ArcFace 512-D (InsightFace buffalo_l) backend...");

    try {
      const engine = app.neuralEngine;
      const loaded = await engine.ensureLoaded(true);
      if (!loaded) {
        setProgressText(engine.lastError || "ArcFace AI service is offline or disabled (ENABLE_FACE_MODEL=1 required).");
        setIsRunning(false);
        return;
      }

      const activeGallery = app.gallery || gallery;
      await engine.prewarmGallery(activeGallery);
      const enrolledWithDesc = activeGallery.filter((p) => engine.getCachedDescriptor(p));

      if (enrolledWithDesc.length < 2 && customProbes.length === 0) {
        setProgressText("Need at least 2 enrolled faces with detectable descriptors or uploaded test probes.");
        setIsRunning(false);
        return;
      }

      const trials = [];
      const conditionStats = {};

      const recordCondition = (condLabel, isGenuine, detected, dist, acceptedAtCurrent) => {
        if (!conditionStats[condLabel]) {
          conditionStats[condLabel] = {
            condition: condLabel,
            genuineTotal: 0,
            genuinePass: 0,
            impostorTotal: 0,
            impostorReject: 0,
            undetermined: 0,
            genuineDists: []
          };
        }
        const st = conditionStats[condLabel];
        if (isGenuine) {
          st.genuineTotal++;
          if (!detected) st.undetermined++;
          if (acceptedAtCurrent) st.genuinePass++;
          if (Number.isFinite(dist)) st.genuineDists.push(dist);
        } else {
          st.impostorTotal++;
          if (!acceptedAtCurrent) st.impostorReject++;
        }
      };

      const marginThr = Number.isFinite(engine.MARGIN_THRESHOLD) ? engine.MARGIN_THRESHOLD : 0.06;

      if (includeSynthetic) {
        for (let idx = 0; idx < enrolledWithDesc.length; idx++) {
          const person = enrolledWithDesc[idx];
          const img = await loadImage(person.photo);

          for (const cond of CONDITIONS) {
            setProgressText(`Evaluating ${person.name} (${idx + 1}/${enrolledWithDesc.length}) under "${cond.label}"...`);
            const canvas = buildConditionCanvas(img, cond.id);
            const det = await engine.extractDescriptorFromSource(canvas);
            const probeDesc = det ? det.descriptor : null;

            // Compute ArcFace 512-D Cosine Distance (1 - cosineSimilarity) to every enrolled identity
            const allScores = enrolledWithDesc.map((candidate) => {
              const candDesc = engine.getCachedDescriptor(candidate);
              const dist = probeDesc && candDesc ? engine.cosineDistance(probeDesc, candDesc) : Infinity;
              return { candidate, dist };
            });

            for (const item of allScores) {
              const others = allScores.filter((x) => x.candidate.id !== item.candidate.id).sort((a, b) => a.dist - b.dist);
              const runnerUpMargin = others.length > 0 && Number.isFinite(item.dist) && Number.isFinite(others[0].dist)
                ? others[0].dist - item.dist
                : null;
              const isGenuine = item.candidate.id === person.id;
              const detected = !!probeDesc;
              const accepted =
                detected &&
                Number.isFinite(item.dist) &&
                item.dist <= selectedThreshold &&
                (runnerUpMargin === null || runnerUpMargin >= marginThr);

              trials.push({
                source: "Gallery Stress",
                condition: cond.label,
                probeLabel: person.name,
                targetLabel: item.candidate.name,
                isGenuine,
                detected,
                distance: item.dist,
                runnerUpMargin
              });
              recordCondition(cond.label, isGenuine, detected, item.dist, accepted);
            }
          }
        }
      }

      for (let i = 0; i < customProbes.length; i++) {
        const probe = customProbes[i];
        setProgressText(`Evaluating uploaded probe ${i + 1}/${customProbes.length}: ${probe.name}...`);
        const img = await loadImage(probe.src);
        const det = await engine.extractDescriptorFromSource(img);
        const probeDesc = det ? det.descriptor : null;

        const allScores = enrolledWithDesc.map((candidate) => {
          const candDesc = engine.getCachedDescriptor(candidate);
          const dist = probeDesc && candDesc ? engine.cosineDistance(probeDesc, candDesc) : Infinity;
          return { candidate, dist };
        });

        for (const item of allScores) {
          const others = allScores.filter((x) => x.candidate.id !== item.candidate.id).sort((a, b) => a.dist - b.dist);
          const runnerUpMargin = others.length > 0 && Number.isFinite(item.dist) && Number.isFinite(others[0].dist)
            ? others[0].dist - item.dist
            : null;
          const isGenuine = probe.expectedPersonId === item.candidate.id;
          const detected = !!probeDesc;
          const accepted =
            detected &&
            Number.isFinite(item.dist) &&
            item.dist <= selectedThreshold &&
            (runnerUpMargin === null || runnerUpMargin >= marginThr);

          trials.push({
            source: "External Upload",
            condition: "External Upload",
            probeLabel: probe.name,
            targetLabel: item.candidate.name,
            isGenuine,
            detected,
            distance: item.dist,
            runnerUpMargin
          });
          recordCondition("External Uploaded Images", isGenuine, detected, item.dist, accepted);
        }
      }

      if (trials.length === 0) {
        setProgressText("No evaluation trials were generated. Enable stress suite or upload labeled images.");
        setIsRunning(false);
        return;
      }

      const activeMetrics = computeMetricsAtThreshold(trials, selectedThreshold, marginThr);
      const eerSummary = estimateEER(trials, marginThr);

      const conditionRows = Object.values(conditionStats).map((st) => ({
        ...st,
        meanDist: st.genuineDists.length
          ? st.genuineDists.reduce((s, v) => s + v, 0) / st.genuineDists.length
          : null
      }));

      setResults({
        evaluatedAt: new Date().toLocaleTimeString(),
        threshold: selectedThreshold,
        marginThreshold: marginThr,
        totalTrials: trials.length,
        enrolledCount: enrolledWithDesc.length,
        customCount: customProbes.length,
        activeMetrics,
        eerSummary,
        conditionRows,
        trials
      });
      setProgressText(`Completed ${trials.length} biometric verification pairs across ${enrolledWithDesc.length} enrolled identities.`);
    } catch (err) {
      setProgressText(`Evaluation error: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const exportEvaluationCSV = () => {
    if (!results) return;
    let csv = "Source,Condition,Probe,Target,IsGenuine,FaceDetected,ArcFaceCosineDistance,RunnerUpMargin,AcceptedAtThreshold\n";
    results.trials.forEach((t) => {
      const accepted =
        t.detected &&
        Number.isFinite(t.distance) &&
        t.distance <= results.threshold &&
        (t.runnerUpMargin === null || t.runnerUpMargin >= results.marginThreshold);
      csv += `"${t.source}","${t.condition}","${t.probeLabel}","${t.targetLabel}",${t.isGenuine},${t.detected},${Number.isFinite(t.distance) ? t.distance.toFixed(4) : "INF"},${t.runnerUpMargin !== null ? t.runnerUpMargin.toFixed(4) : "N/A"},${accepted}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `VisionSearch_Biometric_Eval_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const m = results ? results.activeMetrics : null;

  return (
    <section id="tab-evaluation" className="tab-pane">
      <div className="eval-header-card card">
        <div>
          <h3>Empirical Biometric Model Evaluation</h3>
          <p className="eval-sub">
            Measures actual False Acceptance Rate (FAR), False Rejection Rate (FRR), Equal Error Rate (EER), Precision,
            Recall, and environmental robustness across real 512-D ArcFace embeddings (Cosine Distance).
          </p>
        </div>
        <div className="eval-header-actions">
          <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()} disabled={isRunning}>
            + Upload Labeled Probes
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleUploadProbes}
          />
          {results && (
            <button type="button" className="btn btn-secondary" onClick={exportEvaluationCSV}>
              Export CSV
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={runEvaluation} disabled={isRunning}>
            {isRunning ? "Running Benchmark..." : "Run Evaluation"}
          </button>
        </div>
      </div>

      {/* Benchmark Configuration & External Probe Staging */}
      <div className="eval-config-grid">
        <div className="card eval-config-card">
          <h4>Evaluation Parameters</h4>
          <div className="eval-param-row">
            <label htmlFor="eval-threshold-slider">
              Test Distance Threshold: <strong>{selectedThreshold.toFixed(2)}</strong>
            </label>
            <input
              id="eval-threshold-slider"
              type="range"
              min="0.34"
              max="0.68"
              step="0.02"
              value={selectedThreshold}
              onChange={(e) => setSelectedThreshold(parseFloat(e.target.value))}
            />
          </div>
          <label className="eval-checkbox-row">
            <input
              type="checkbox"
              checked={includeSynthetic}
              onChange={(e) => setIncludeSynthetic(e.target.checked)}
            />
            <span>Include 5-condition stress benchmark on enrolled gallery portraits (Lighting, Glare, Low-Res Blur, Off-Axis Angle)</span>
          </label>
          <p className="eval-status-line">{progressText}</p>
        </div>

        <div className="card eval-config-card">
          <h4>Custom External Test Probes ({customProbes.length})</h4>
          {customProbes.length === 0 ? (
            <p className="eval-empty-note">
              Upload genuine webcam/CCTV stills or unregistered intruder photos via <strong>+ Upload Labeled Probes</strong> to measure real cross-camera accuracy alongside the built-in optical stress suite.
            </p>
          ) : (
            <div className="eval-probe-list">
              {customProbes.map((probe) => (
                <div key={probe.id} className="eval-probe-row">
                  <img src={probe.src} alt={probe.name} className="eval-probe-thumb" />
                  <div className="eval-probe-meta">
                    <span className="eval-probe-name">{probe.name}</span>
                    <select
                      className="select-input eval-probe-select"
                      value={probe.expectedPersonId}
                      onChange={(e) => updateProbeLabel(probe.id, e.target.value)}
                    >
                      <option value="__unregistered__">Expected: Unregistered (Impostor)</option>
                      {gallery.map((g) => (
                        <option key={g.id} value={g.id}>
                          Expected: {g.name} ({g.badge})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="button" className="btn-delete-mini" onClick={() => removeProbe(probe.id)}>
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {results && m && (
        <>
          <div className="eval-kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">False Acceptance Rate (FAR)</div>
              <div className="kpi-value">{(m.far * 100).toFixed(2)}%</div>
              <div className="kpi-sub">
                {m.fp} false accepts / {m.fp + m.tn} impostor trials
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">False Rejection Rate (FRR)</div>
              <div className="kpi-value">{(m.frr * 100).toFixed(2)}%</div>
              <div className="kpi-sub">
                {m.fn} missed genuine / {m.tp + m.fn} genuine trials
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Equal Error Rate (EER)</div>
              <div className="kpi-value">{(results.eerSummary.eer * 100).toFixed(2)}%</div>
              <div className="kpi-sub">Optimal crossover @ d = {results.eerSummary.eerThreshold.toFixed(2)}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Precision / Recall</div>
              <div className="kpi-value">
                {(m.precision * 100).toFixed(1)}% / {(m.recall * 100).toFixed(1)}%
              </div>
              <div className="kpi-sub">F1 Score: {(m.f1 * 100).toFixed(1)}%</div>
            </div>
          </div>

          <div className="eval-tables-grid">
            <div className="card eval-table-card">
              <h4>Condition Robustness Breakdown (@ d &le; {results.threshold.toFixed(2)})</h4>
              <table className="eval-table">
                <thead>
                  <tr>
                    <th>Condition</th>
                    <th>Genuine TAR (1 - FRR)</th>
                    <th>Impostor TNR (1 - FAR)</th>
                    <th>Mean Genuine d</th>
                  </tr>
                </thead>
                <tbody>
                  {results.conditionRows.map((row) => (
                    <tr key={row.condition}>
                      <td><strong>{row.condition}</strong></td>
                      <td>
                        {row.genuineTotal > 0
                          ? `${((row.genuinePass / row.genuineTotal) * 100).toFixed(1)}% (${row.genuinePass}/${row.genuineTotal})`
                          : "—"}
                      </td>
                      <td>
                        {row.impostorTotal > 0
                          ? `${((row.impostorReject / row.impostorTotal) * 100).toFixed(1)}% (${row.impostorReject}/${row.impostorTotal})`
                          : "—"}
                      </td>
                      <td>{row.meanDist !== null ? row.meanDist.toFixed(3) : "No Face"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card eval-table-card">
              <h4>Threshold Sensitivity Sweep (FAR vs FRR)</h4>
              <table className="eval-table">
                <thead>
                  <tr>
                    <th>Threshold (d)</th>
                    <th>FAR</th>
                    <th>FRR</th>
                    <th>Precision</th>
                    <th>Recall</th>
                  </tr>
                </thead>
                <tbody>
                  {results.eerSummary.sweep.map((row) => (
                    <tr key={row.threshold} className={Math.abs(row.threshold - results.threshold) < 0.015 ? "eval-active-row" : ""}>
                      <td><strong>{row.threshold.toFixed(2)}</strong></td>
                      <td>{(row.far * 100).toFixed(2)}%</td>
                      <td>{(row.frr * 100).toFixed(2)}%</td>
                      <td>{(row.precision * 100).toFixed(1)}%</td>
                      <td>{(row.recall * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card eval-confusion-note">
            <strong>Confusion Matrix Summary ({results.totalTrials} total comparisons @ d &le; {results.threshold.toFixed(2)}, margin &ge; {results.marginThreshold.toFixed(2)}):</strong>{" "}
            TP = {m.tp} | FP = {m.fp} | TN = {m.tn} | FN = {m.fn} (Face not detected in {m.undetectedGenuine} genuine probes).{" "}
            <span className="eval-disclaimer">
              Note: Controlled lighting/glare/blur/angle transformations use enrolled reference portraits as baseline sources; upload real multi-camera CCTV images above for cross-session field validation.
            </span>
          </div>
        </>
      )}
    </section>
  );
}
