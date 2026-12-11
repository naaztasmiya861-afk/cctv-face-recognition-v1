"use client";

export default function Modals() {
  return (
    <>
      {/* Modal: Enroll New Person with Photo Upload */}
      <div id="enroll-modal" className="modal-overlay" style={{ display: "none" }}>
        <div className="modal-content card">
          <div className="panel-header">
            <h3>Enroll Authorized Individual</h3>
            <button type="button" id="btn-close-modal" className="btn-close">
              &times;
            </button>
          </div>
          <form id="enroll-form">
            {/* Photo Upload & Preview Row */}
            <div className="enroll-photo-section">
              <div className="photo-preview-box">
                <img id="enroll-photo-preview" alt="Photo Preview" style={{ display: "none" }} />
                <div id="enroll-photo-placeholder" className="photo-placeholder">
                  <svg width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Upload Photo</span>
                </div>
              </div>
              <div className="photo-input-group">
                <label>Reference Photos (up to 5):</label>
                <input type="file" id="enroll-photo-file" accept="image/*" multiple className="file-input-styled" />
                <span className="subtext">Select several clear photos of the same person: front, slight left and right, different light.</span>
                <span className="subtext" id="enroll-photo-count" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Full Name:</label>
                <input type="text" id="enroll-name" className="text-input" placeholder="e.g. Dr. Jane Smith" required />
              </div>
              <div className="form-group">
                <label>Person / Badge ID:</label>
                <input type="text" id="enroll-badge" className="text-input" placeholder="e.g. AUTH-0492" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Department / Division:</label>
                <input type="text" id="enroll-dept" className="text-input" placeholder="e.g. Core Facilities" required />
              </div>
              <div className="form-group">
                <label>Clearance Level:</label>
                <select id="enroll-clearance" className="select-input">
                  <option value="Level 1">Level 1 - General Access</option>
                  <option value="Level 2">Level 2 - Engineering</option>
                  <option value="Level 3">Level 3 - Secure Vault</option>
                  <option value="Level 4">Level 4 - High Security</option>
                  <option value="Level 5">Level 5 - Director Cleared</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Avatar / Accent Border:</label>
              <div className="color-picker-row">
                <label>
                  <input type="radio" name="avatar-color" value="#3b82f6" defaultChecked /> Blue
                </label>
                <label>
                  <input type="radio" name="avatar-color" value="#10b981" /> Emerald
                </label>
                <label>
                  <input type="radio" name="avatar-color" value="#8b5cf6" /> Purple
                </label>
                <label>
                  <input type="radio" name="avatar-color" value="#f59e0b" /> Amber
                </label>
                <label>
                  <input type="radio" name="avatar-color" value="#ec4899" /> Rose
                </label>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" id="btn-cancel-enroll" className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Generate 512-D Embedding & Enroll
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Modal: Add Officer Account */}
      <div id="add-officer-modal" className="modal-overlay" style={{ display: "none" }}>
        <div className="modal-content card">
          <div className="panel-header">
            <h3>Add Authorized Officer</h3>
            <button type="button" id="btn-close-officer-modal" className="btn-close">
              &times;
            </button>
          </div>
          <form id="add-officer-form">
            <div className="form-row">
              <div className="form-group">
                <label>Officer ID:</label>
                <input type="text" id="new-officer-id" className="text-input" placeholder="e.g. OFF-40120" required />
              </div>
              <div className="form-group">
                <label>Officer Name:</label>
                <input type="text" id="new-officer-name" className="text-input" placeholder="e.g. Officer Name" required />
              </div>
            </div>
            <div className="form-group">
              <label>Password:</label>
              <input type="password" id="new-officer-pass" className="text-input" placeholder="Leave blank for Vision@2026" />
            </div>
            <div className="modal-actions">
              <button type="button" id="btn-cancel-officer" className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Add officer
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
