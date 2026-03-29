import React, { useState } from "react";

export default function SettingsPanel({ apiKey, onSave, onBack }) {
  const [key, setKey] = useState(apiKey);
  const [saved, setSaved] = useState(false);
  const [show, setShow] = useState(false);

  const handleSave = () => {
    onSave(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    setKey("");
    onSave("");
  };

  return (
    <div className="settings-panel">
      <button className="back-btn" onClick={onBack}>
        ← Back
      </button>

      <h2 className="settings-title">Settings</h2>

      <div className="settings-section">
        <label className="settings-label">OpenAI API Key</label>
        <p className="settings-hint">
          Required for AI summaries. Your key is stored locally and never shared.
        </p>
        <div className="key-input-wrap">
          <input
            className="key-input"
            type={show ? "text" : "password"}
            placeholder="sk-..."
            value={key}
            onChange={(e) => setKey(e.target.value)}
            spellCheck={false}
          />
          <button
            className="toggle-vis-btn"
            onClick={() => setShow((p) => !p)}
            title={show ? "Hide" : "Show"}
          >
            {show ? "🙈" : "👁"}
          </button>
        </div>
        <div className="settings-btn-row">
          <button className="save-btn" onClick={handleSave}>
            {saved ? "✓ Saved!" : "Save Key"}
          </button>
          {key && (
            <button className="clear-key-btn" onClick={handleClear}>
              Remove Key
            </button>
          )}
        </div>
      </div>

      <div className="settings-section">
        <label className="settings-label">About</label>
        <p className="settings-hint">
          HighlightSaver v1.0.0 — Select text on any webpage to save highlights. Click
          the extension icon to view, search, and manage them. Optionally
          generate AI summaries using your OpenAI key.
        </p>
      </div>
    </div>
  );
}
