// Content script: scans LinkedIn feed and hides/blurs non-technical content.

let currentSettings = {
  blockedKeywords: [...(window.LinkedInFilter?.defaultBlockedKeywords || [])],
  techKeywords: [...(window.LinkedInFilter?.defaultTechKeywords || [])],
  filterMode: 'remove', // 'remove' | 'blur'
  strictMode: false,
  enabled: true
};

function loadSettingsAnd(fn) {
  try {
    chrome.storage.sync.get(['enabled','blockedKeywords','techKeywords','filterMode','strictMode'], (data) => {
      if (typeof data.enabled === 'boolean') currentSettings.enabled = data.enabled;
      if (Array.isArray(data.blockedKeywords) && data.blockedKeywords.length) currentSettings.blockedKeywords = data.blockedKeywords;
      if (Array.isArray(data.techKeywords) && data.techKeywords.length) currentSettings.techKeywords = data.techKeywords;
      if (typeof data.filterMode === 'string') currentSettings.filterMode = data.filterMode;
      if (typeof data.strictMode === 'boolean') currentSettings.strictMode = data.strictMode;
      fn && fn();
    });
  } catch (e) {
    // In case storage isn't available, continue with defaults
    fn && fn();
  }
}

function markFiltered(post) {
  post.dataset.filtered = '1';
}

function isAlreadyFiltered(post) {
  return post.dataset.filtered === '1';
}

function getPostText(post) {
  const nodes = post.querySelectorAll('.update-components-text, .feed-shared-update-v2__description, span, p');
  let full = '';
  nodes.forEach(n => {
    if (n && n.innerText) full += n.innerText + ' ';
  });
  return full.trim();
}

function shouldHideText(text) {
  if (!text) return false;
  const isBlocked = window.LinkedInFilter?.matchesAny(text, currentSettings.blockedKeywords);
  const isTechnical = window.LinkedInFilter?.matchesAny(text, currentSettings.techKeywords);
  return currentSettings.strictMode ? (isBlocked || !isTechnical) : isBlocked;
}

function hideOrBlur(post) {
  if (currentSettings.filterMode === 'remove') {
    post.style.display = 'none';
  } else {
    post.style.filter = 'blur(6px)';
    post.style.cursor = 'pointer';
    post.addEventListener('click', function onClick() {
      post.style.filter = 'none';
      post.removeEventListener('click', onClick);
    }, { once: true });
  }
}

function scanFeedAndFilter() {
  try {
  if (!currentSettings.enabled) return;
    const posts = document.querySelectorAll('.scaffold-finite-scroll__content > .feed-shared-update-v2, [data-urn]');
    posts.forEach(post => {
      try {
        if (isAlreadyFiltered(post)) return;
        const text = getPostText(post);
        if (!text) return;
        if (shouldHideText(text)) {
          hideOrBlur(post);
          markFiltered(post);
        }
      } catch (err) {
        // Keep going even if a post fails
      }
    });
  } catch (e) {
    // swallow
  }
}

// Debounce utility
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}
const debouncedScan = debounce(scanFeedAndFilter, 300);

let feedObserver;
function observeFeed(retries = 10) {
  const feedContainer = document.querySelector('.scaffold-finite-scroll__content');
  if (!feedContainer) {
    if (retries > 0) setTimeout(() => observeFeed(retries - 1), 500);
    return;
  }
  if (feedObserver) {
    try { feedObserver.disconnect(); } catch {}
  }
  feedObserver = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.type === 'childList' && (m.addedNodes?.length || 0) > 0) {
        if (currentSettings.enabled) debouncedScan();
        break;
      }
    }
  });
  feedObserver.observe(feedContainer, { childList: true, subtree: true });
}

// React to setting changes
try {
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace !== 'sync') return;
    Object.keys(changes).forEach(k => {
      currentSettings[k] = changes[k].newValue;
    });
    if (changes.enabled) {
      if (changes.enabled.newValue === false) {
        // Unfilter: show hidden posts and remove blur
        const posts = document.querySelectorAll('.scaffold-finite-scroll__content > .feed-shared-update-v2, [data-urn]');
        posts.forEach(p => {
          if (p.style.display === 'none') p.style.display = '';
          if (p.style.filter) p.style.filter = '';
          delete p.dataset.filtered;
        });
      } else {
        debouncedScan();
      }
    } else {
      debouncedScan();
    }
  });
} catch {}

// Initialize
window.addEventListener('load', () => loadSettingsAnd(() => {
  scanFeedAndFilter();
  observeFeed();
}));
