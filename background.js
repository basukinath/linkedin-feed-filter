// Background service worker: toggle enabled state on icon click and show a badge.

function setBadge(enabled) {
  try {
    chrome.action.setBadgeText({ text: enabled ? '' : 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: enabled ? '#4CAF50' : '#9E9E9E' });
    chrome.action.setTitle({ title: enabled ? 'Filtering enabled (click to disable)' : 'Filtering disabled (click to enable)' });
  } catch {}
}

// Initialize badge from stored state
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['enabled'], (data) => setBadge(data.enabled !== false));
});
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.sync.get(['enabled'], (data) => setBadge(data.enabled !== false));
});

// Keep badge in sync if changed via popup/options
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.enabled) setBadge(changes.enabled.newValue !== false);
});
