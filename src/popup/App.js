import React, { useState, useEffect, useCallback } from "react";
import HighlightCard from "./HighlightCard";
import SettingsPanel from "./SettingsPanel";

export default function App() {
  const [highlights, setHighlights] = useState([]);
  const [view, setView] = useState("list"); // 'list' | 'settings'
  const [apiKey, setApiKey] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  useEffect(() => {
    chrome.storage.local.get(["highlights", "openaiApiKey"], (result) => {
      setHighlights(result.highlights || []);
      setApiKey(result.openaiApiKey || "");
    });

    const listener = (changes) => {
      if (changes.highlights) {
        setHighlights(changes.highlights.newValue || []);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, []);

  const deleteHighlight = useCallback(
    (id) => {
      const updated = highlights.filter((h) => h.id !== id);
      chrome.storage.local.set({ highlights: updated });
      setHighlights(updated);
    },
    [highlights]
  );

  const summarizeHighlight = useCallback(
    async (id) => {
      if (!apiKey) {
        alert("Please add your OpenAI API key in Settings.");
        return;
      }
      const highlight = highlights.find((h) => h.id === id);
      if (!highlight) return;

      setHighlights((prev) =>
        prev.map((h) => (h.id === id ? { ...h, summarizing: true, summary: null } : h))
      );

      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
              {
                role: "system",
                content:
                  "You are a helpful assistant. Summarize the following text in 1-2 concise sentences, capturing the core idea.",
              },
              { role: "user", content: highlight.text },
            ],
            max_tokens: 120,
          }),
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        const summary = data.choices[0].message.content.trim();

        const updatedHighlights = highlights.map((h) =>
          h.id === id ? { ...h, summary, summarizing: false } : h
        );
        chrome.storage.local.set({ highlights: updatedHighlights });
        setHighlights(updatedHighlights);
      } catch (err) {
        setHighlights((prev) =>
          prev.map((h) =>
            h.id === id ? { ...h, summarizing: false, summaryError: err.message } : h
          )
        );
      }
    },
    [highlights, apiKey]
  );

  const saveApiKey = (key) => {
    setApiKey(key);
    chrome.storage.local.set({ openaiApiKey: key });
  };

  const clearAll = () => {
    if (window.confirm("Delete all highlights?")) {
      chrome.storage.local.set({ highlights: [] });
      setHighlights([]);
    }
  };

  const filtered = highlights
    .filter((h) =>
      searchQuery
        ? h.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (h.url && h.url.toLowerCase().includes(searchQuery.toLowerCase()))
        : true
    )
    .sort((a, b) =>
      sortOrder === "newest"
        ? b.timestamp - a.timestamp
        : a.timestamp - b.timestamp
    );

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <span className="header-icon">✦</span>
          <h1 className="header-title">HighlightSaver</h1>
        </div>
        <div className="header-actions">
          <button
            className={`icon-btn ${view === "list" ? "active" : ""}`}
            onClick={() => setView("list")}
            title="Highlights"
          >
            ☰
          </button>
          <button
            className={`icon-btn ${view === "settings" ? "active" : ""}`}
            onClick={() => setView("settings")}
            title="Settings"
          >
            ⚙
          </button>
        </div>
      </header>

      {view === "settings" ? (
        <SettingsPanel apiKey={apiKey} onSave={saveApiKey} onBack={() => setView("list")} />
      ) : (
        <div className="list-view">
          <div className="toolbar">
            <div className="search-wrap">
              <span className="search-icon">⌕</span>
              <input
                className="search-input"
                type="text"
                placeholder="Search highlights…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              className="sort-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>

          <div className="count-bar">
            <span className="count-label">
              {filtered.length} highlight{filtered.length !== 1 ? "s" : ""}
            </span>
            {highlights.length > 0 && (
              <button className="clear-btn" onClick={clearAll}>
                Clear all
              </button>
            )}
          </div>

          <div className="highlights-list">
            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✦</div>
                <p className="empty-title">
                  {searchQuery ? "No matches found" : "No highlights yet"}
                </p>
                <p className="empty-sub">
                  {searchQuery
                    ? "Try a different search term."
                    : "Select text on any webpage and click 'Save Highlight' to get started."}
                </p>
              </div>
            ) : (
              filtered.map((h) => (
                <HighlightCard
                  key={h.id}
                  highlight={h}
                  onDelete={deleteHighlight}
                  onSummarize={summarizeHighlight}
                  hasApiKey={!!apiKey}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
