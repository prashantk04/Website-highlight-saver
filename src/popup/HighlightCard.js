import React, { useState } from "react";

const COLORS = [
  "#FFD600",
  "#FF6B6B",
  "#69DB7C",
  "#74C0FC",
  "#DA77F2",
  "#FFA94D",
];

function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export default function HighlightCard({ highlight, onDelete, onSummarize, hasApiKey }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = highlight.text.length > 180;
  const displayText =
    isLong && !expanded ? highlight.text.slice(0, 180) + "…" : highlight.text;

  const color = COLORS[parseInt(highlight.id, 36) % COLORS.length];

  return (
    <div className="card" style={{ "--card-accent": color }}>
      <div className="card-accent-bar" />
      <div className="card-body">
        <p className="card-text">
          {displayText}
          {isLong && (
            <button
              className="expand-btn"
              onClick={() => setExpanded((p) => !p)}
            >
              {expanded ? " Show less" : " Show more"}
            </button>
          )}
        </p>

        {highlight.summary && (
          <div className="summary-box">
            <span className="summary-label">✦ AI Summary</span>
            <p className="summary-text">{highlight.summary}</p>
          </div>
        )}

        {highlight.summaryError && (
          <div className="error-box">
            <span>⚠ {highlight.summaryError}</span>
          </div>
        )}

        <div className="card-meta">
          {highlight.url && (
            <a
              className="card-url"
              href={highlight.url}
              target="_blank"
              rel="noreferrer"
              title={highlight.url}
            >
              ⌖ {getDomain(highlight.url)}
            </a>
          )}
          <span className="card-date">{formatDate(highlight.timestamp)}</span>
        </div>

        <div className="card-actions">
          {hasApiKey && (
            <button
              className="action-btn summarize-btn"
              onClick={() => onSummarize(highlight.id)}
              disabled={highlight.summarizing}
            >
              {highlight.summarizing ? (
                <span className="spinner" />
              ) : (
                "✦ Summarize"
              )}
            </button>
          )}
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(highlight.id)}
          >
            ✕ Delete
          </button>
        </div>
      </div>
    </div>
  );
}
