// Background service worker
// Minimal – storage is handled by content + popup directly

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["highlights"], (result) => {
    if (!result.highlights) {
      chrome.storage.local.set({ highlights: [] });
    }
  });
  console.log("HighlightSaver extension installed.");
});
