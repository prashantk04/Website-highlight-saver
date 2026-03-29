// Content script – injected into every page
// Listens for text selection and shows a "Save Highlight?" popup

(function () {
  "use strict";

  let popup = null;
  let hideTimeout = null;

  // ── Create the floating popup element ──────────────────────────────────────
  function createPopup() {
    const el = document.createElement("div");
    el.id = "__highlightsaver_popup__";
    el.innerHTML = `
      <span class="tm-icon">✦</span>
      <span class="tm-label">Save Highlight</span>
    `;
    el.addEventListener("mousedown", (e) => e.stopPropagation());
    el.addEventListener("click", onSaveClick);
    document.body.appendChild(el);
    return el;
  }

  // ── Position the popup near the selection ──────────────────────────────────
  function positionPopup(rect) {
    if (!popup) popup = createPopup();
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    const top = rect.top + scrollY - popup.offsetHeight - 10;
    const left =
      rect.left + scrollX + rect.width / 2 - popup.offsetWidth / 2;

    popup.style.top = `${Math.max(scrollY + 4, top)}px`;
    popup.style.left = `${Math.max(4, Math.min(left, document.body.clientWidth - 180))}px`;
    popup.classList.remove("tm-hidden");
  }

  function hidePopup() {
    if (popup) popup.classList.add("tm-hidden");
  }

  // ── Save the selected text ─────────────────────────────────────────────────
  function onSaveClick(e) {
    e.preventDefault();
    e.stopPropagation();

    const selection = window.getSelection();
    const text = selection ? selection.toString().trim() : "";
    if (!text) return;

    const highlight = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      url: window.location.href,
      title: document.title,
      timestamp: Date.now(),
    };

    chrome.storage.local.get(["highlights"], (result) => {
      const existing = result.highlights || [];
      // Deduplicate by text + url
      const isDup = existing.some((h) => h.text === text && h.url === highlight.url);
      if (!isDup) {
        chrome.storage.local.set({ highlights: [highlight, ...existing] });
      }
    });

    // Visual feedback
    popup.innerHTML = `<span class="tm-icon">✓</span><span class="tm-label">Saved!</span>`;
    popup.classList.add("tm-saved");

    // Deselect & hide after a moment
    setTimeout(() => {
      window.getSelection()?.removeAllRanges();
      hidePopup();
      // Reset popup content
      setTimeout(() => {
        if (popup) {
          popup.innerHTML = `<span class="tm-icon">✦</span><span class="tm-label">Save Highlight</span>`;
          popup.classList.remove("tm-saved");
        }
      }, 400);
    }, 900);
  }

  // ── Selection change handler ───────────────────────────────────────────────
  document.addEventListener("mouseup", (e) => {
    // Don't trigger on our own popup
    if (e.target && e.target.closest && e.target.closest("#__highlightsaver_popup__")) return;

    clearTimeout(hideTimeout);
    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection ? selection.toString().trim() : "";
      if (text.length < 3) {
        hidePopup();
        return;
      }
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      positionPopup(rect);
    }, 10);
  });

  document.addEventListener("mousedown", (e) => {
    if (e.target && e.target.closest && e.target.closest("#__highlightsaver_popup__")) return;
    hideTimeout = setTimeout(hidePopup, 500);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hidePopup();
  });
  
  window.addEventListener("scroll", hidePopup, { passive: true });
})();
