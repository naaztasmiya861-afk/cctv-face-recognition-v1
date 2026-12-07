"use client";

export default function LoginScreen() {
  return (
    <section id="auth-screen" className="auth-screen" aria-label="Officer Sign In">
      <div className="auth-container">
        {/* Left Hero Column */}
        <div className="auth-hero">
          <div className="auth-brand">
            <div className="auth-brand-icon" aria-hidden="true">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"
                />
                <circle cx="12" cy="11" r="2.2" strokeWidth="1.8" />
              </svg>
            </div>
            <span className="auth-brand-name">Vision Search</span>
          </div>

          <h1 className="auth-headline">Find authorised people across CCTV footage</h1>
          <p className="auth-subtitle">
            Enrol personnel, search live camera or uploaded video, and verify every sighting with biometric accuracy.
          </p>

          <div className="auth-pills">
            <span className="auth-pill">Live camera</span>
            <span className="auth-pill">Video clips</span>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="auth-card-col">
          <div className="auth-card">
            <h2 className="auth-card-title">Sign in</h2>
            <p className="auth-card-subtitle">Use your officer ID and password.</p>

            <form id="auth-form" className="auth-form" noValidate>
              <div className="auth-field">
                <label htmlFor="auth-officer-id">Officer ID</label>
                <input
                  type="text"
                  id="auth-officer-id"
                  className="auth-input"
                  placeholder="e.g. OFF-10482"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <div className="auth-password-wrap">
                  <input
                    type="password"
                    id="auth-password"
                    className="auth-input"
                    placeholder="Password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    id="btn-toggle-password"
                    className="auth-eye-btn"
                    aria-label="Show or hide password"
                    title="Show/hide password"
                  >
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="auth-demo-hint">
                <span>
                  Example: <code>OFF-10482</code> / <code>Vision@2026</code>
                </span>
                <button type="button" id="btn-fill-demo" className="auth-demo-fill-btn">
                  Fill
                </button>
              </div>

              <div id="auth-error-msg" className="auth-error" style={{ display: "none" }} role="alert" />

              <button type="submit" id="btn-sign-in" className="auth-submit-btn">
                Sign in
              </button>
            </form>

            <p className="auth-footer-note">
              Access to biometric data is logged. By signing in you agree to the acceptable-use and privacy policy.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
