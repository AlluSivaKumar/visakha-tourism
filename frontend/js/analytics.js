// Privacy-Safe Anonymous Website Visitor Counter
// Sends one lightweight ping per browser session per hour to POST /api/analytics/visit.
// Never sends personal info, emails, or cookies across sites.

const VISITOR_ID_KEY = 'vt_anon_vid_v1';
const LAST_PING_PREFIX = 'vt_visit_hour_';

function getAnonVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id = (crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch (e) {
    return '';
  }
}

function getCurrentHourStamp() {
  return new Date().toISOString().slice(0, 13); // YYYY-MM-DDTHH
}

function recordAnonymousVisit() {
  const path = window.location.pathname || '/';
  if (path.includes('admin-')) return;

  const hourStamp = getCurrentHourStamp();
  const storageKey = `${LAST_PING_PREFIX}${path}`;
  try {
    if (sessionStorage.getItem(storageKey) === hourStamp) return;
    sessionStorage.setItem(storageKey, hourStamp);
  } catch (e) {}

  const apiBase = window.VT_API_BASE || '/api';
  fetch(`${apiBase}/analytics/visit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      path,
      visitorId: getAnonVisitorId()
    }),
    keepalive: true
  }).catch(() => {});
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(recordAnonymousVisit, 800);
});
