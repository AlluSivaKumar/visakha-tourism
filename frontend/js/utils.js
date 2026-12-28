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


// ---------- Dynamic Adaptive Image Aspect-Ratio Framing ----------
// Prevents portrait or ultra-wide real Vizag photos from getting awkwardly cropped
// across phones, tablets, laptops, and wide PC monitors.
export function applyAdaptiveFitToImage(img) {
  if (!img || img.dataset.vtFitBound === 'true') return;
  img.dataset.vtFitBound = 'true';

  const evaluate = () => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    const isExtreme = ratio < 1.15 || ratio > 2.05;
    const parent = img.parentElement;

    if (img.id === 'detail-hero-img') {
      const backdrop = document.getElementById('detail-hero-backdrop');
      if (backdrop && img.currentSrc) {
        backdrop.style.backgroundImage = `url("${img.currentSrc}")`;
      }
      img.classList.toggle('img-fit-contain', isExtreme);
      return;
    }

    if (parent && (parent.classList.contains('card-media') || parent.classList.contains('nearby-media') || parent.classList.contains('gallery-item'))) {
      if (isExtreme) {
        parent.classList.add('media-adaptive', 'has-ambient');
        parent.style.setProperty('--ambient-bg', `url("${img.currentSrc || img.src}")`);
        img.classList.add('img-fit-contain');
      } else {
        parent.classList.remove('has-ambient');
        img.classList.remove('img-fit-contain');
      }
    }
  };

  img.addEventListener('load', evaluate);
  if (img.complete && img.naturalWidth > 0) evaluate();
}

export function scanAdaptiveImages(root = document) {
  const selector = '.card-img, .nearby-media img, .gallery-item img, #detail-hero-img';
  root.querySelectorAll(selector).forEach(applyAdaptiveFitToImage);
}

document.addEventListener('DOMContentLoaded', () => {
  scanAdaptiveImages(document);
  const mo = new MutationObserver(() => scanAdaptiveImages(document));
  mo.observe(document.body, { childList: true, subtree: true });
});
