// Shared Security, Favorites & UI Utilities for Visakha Tourism

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(url, fallback = '#') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return fallback;
}

// ---------- Saved Favorites / Trip Wishlist (localStorage) ----------
const FAVORITES_KEY = 'vt_saved_destinations_v1';

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch (e) {
    return [];
  }
}

export function isFavorite(idOrSlug) {
  const key = String(idOrSlug);
  return getFavorites().includes(key);
}

export function toggleFavorite(idOrSlug) {
  const key = String(idOrSlug);
  const current = new Set(getFavorites());
  let added = false;
  if (current.has(key)) {
    current.delete(key);
  } else {
    current.add(key);
    added = true;
  }
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(current)));
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('vt:favorites-changed', { detail: { id: key, added, count: current.size } }));
  return added;
}

// ---------- Global UI Enhancements (Back-to-Top, Active Links) ----------
export function initBackToTop() {
  if (document.getElementById('vt-back-to-top')) return;
  const btn = document.createElement('button');
  btn.id = 'vt-back-to-top';
  btn.className = 'back-to-top-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Back to top');
  btn.title = 'Back to top';
  btn.innerHTML = '↑';
  document.body.appendChild(btn);

  const onScroll = () => {
    btn.classList.toggle('visible', window.scrollY > 360);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initBackToTop();
});
