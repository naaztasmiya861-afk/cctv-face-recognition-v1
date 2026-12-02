"use client";

export default function PersonnelTab() {
  return (
    <section id="tab-gallery" className="tab-pane">
      <div className="card">
        <div className="panel-header">
          <div>
            <h3>Authorised personnel registry</h3>
          </div>
          <div className="gallery-header-actions">
            <button id="btn-open-enroll-modal" className="btn btn-primary btn-sm">
              <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Enroll person
            </button>
          </div>
        </div>

        <div className="gallery-grid" id="gallery-cards-container">
          {/* Dynamically populated with enrolled personnel cards */}
        </div>
      </div>
    </section>
  );
}
