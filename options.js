document.addEventListener('DOMContentLoaded', () => {
  try {
    chrome.storage.sync.get(['enabled','blockedKeywords','techKeywords','filterMode','strictMode'], (data) => {
      document.getElementById('enabled').checked = data.enabled !== false; // default true
  const blocked = (data.blockedKeywords && data.blockedKeywords.length ? data.blockedKeywords : (window.LinkedInFilter?.defaultBlockedKeywords || [])).join(', ');
  const tech = (data.techKeywords && data.techKeywords.length ? data.techKeywords : (window.LinkedInFilter?.defaultTechKeywords || [])).join(', ');
      document.getElementById('blockedKeywords').value = blocked;
      document.getElementById('techKeywords').value = tech;
      document.getElementById('filterMode').value = data.filterMode || 'remove';
      document.getElementById('strictMode').checked = !!data.strictMode;
    });
  } catch {}

  document.getElementById('saveBtn').addEventListener('click', () => {
    const enabled = document.getElementById('enabled').checked;
    const blocked = document.getElementById('blockedKeywords').value.split(',').map(s => s.trim()).filter(Boolean);
    const tech = document.getElementById('techKeywords').value.split(',').map(s => s.trim()).filter(Boolean);
    const filterMode = document.getElementById('filterMode').value;
    const strictMode = document.getElementById('strictMode').checked;
    try {
      chrome.storage.sync.set({ enabled, blockedKeywords: blocked, techKeywords: tech, filterMode, strictMode }, () => {
        // No window to close on options, but we can show feedback
        alert('Saved');
      });
    } catch {}
  });
});
