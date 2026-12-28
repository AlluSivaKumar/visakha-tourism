// Google AdSense Integration & Cookie Consent Manager
// - Loads AdSense ONLY when SITE_CONFIG.adsenseClientId is a valid 'ca-pub-...' ID
//   AND the visitor has accepted advertising cookies (or before choice for non-rejected).
// - When adsenseClientId is empty, slots stay cleanly hidden so users never see broken boxes.
// - Append ?adPreview=1 to any URL to inspect exact ad placement zones during design/review.

import { SITE_CONFIG } from './site-config.js';

const CONSENT_KEY = 'vt_cookie_consent_v1';
const isPreviewMode = typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('adPreview') === '1';

export function getConsentStatus() {
  try {
    return localStorage.getItem(CONSENT_KEY); // 'accepted' | 'essential' | null
  } catch (e) {
    return null;
  }
}

export function setConsentStatus(status) {
  try {
    localStorage.setItem(CONSENT_KEY, status);
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('vt:consent-changed', { detail: { status } }));
  if (status === 'accepted') {
    initAdSense();
  }
}

function hasValidPublisherId() {
  return Boolean(
    SITE_CONFIG.adsenseClientId &&
    /^ca-pub-\d{10,20}$/.test(SITE_CONFIG.adsenseClientId.trim())
  );
}

let adsenseScriptLoaded = false;

function loadAdSenseScript() {
  if (adsenseScriptLoaded || !hasValidPublisherId()) return;
  adsenseScriptLoaded = true;

  const clientId = SITE_CONFIG.adsenseClientId.trim();
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  document.head.appendChild(script);
}

function renderAdSlots() {
  const containers = document.querySelectorAll('[data-ad-slot-name]');
  if (containers.length === 0) return;

  const consent = getConsentStatus();
  const validClient = hasValidPublisherId();

  containers.forEach((el) => {
    const slotName = el.dataset.adSlotName;
    const format = el.dataset.adFormat || 'auto';
    const slotId = (SITE_CONFIG.adsenseSlots && SITE_CONFIG.adsenseSlots[slotName]) || '';

    if (isPreviewMode) {
      el.classList.add('ad-slot-active', 'ad-slot-preview');
      el.innerHTML = `
        <div class="ad-label">Advertisement Preview • ${slotName}</div>
        <div class="ad-preview-box">
          Responsive Google AdSense Unit (${format})<br>
          <small>Paste your real <code>ca-pub-...</code> ID in <code>/js/site-config.js</code> to go live.</small>
        </div>
      `;
      return;
    }

    if (!validClient || !slotId || consent === 'essential') {
      el.classList.remove('ad-slot-active', 'ad-slot-preview');
      el.innerHTML = '';
      return;
    }

    // Avoid initializing the same slot twice
    if (el.dataset.adInitialized === 'true') return;
    el.dataset.adInitialized = 'true';
    el.classList.add('ad-slot-active');

    const label = document.createElement('div');
    label.className = 'ad-label';
    label.textContent = 'Advertisement';

    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', SITE_CONFIG.adsenseClientId.trim());
    ins.setAttribute('data-ad-slot', slotId);
    ins.setAttribute('data-ad-format', format);
    ins.setAttribute('data-full-width-responsive', 'true');

    el.innerHTML = '';
    el.appendChild(label);
    el.appendChild(ins);

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.debug('AdSense push deferred:', err);
    }
  });
}

export function initAdSense() {
  const consent = getConsentStatus();
  if (hasValidPublisherId() && consent === 'accepted') {
    loadAdSenseScript();
  }
  renderAdSlots();
}

export function showCookieBannerIfNeeded() {
  if (getConsentStatus() !== null) return;
  if (document.getElementById('vt-cookie-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'vt-cookie-banner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-live', 'polite');
  banner.setAttribute('aria-label', 'Cookie and privacy preferences');
  banner.innerHTML = `
    <div class="cookie-banner-content">
      <div class="cookie-banner-text">
        <strong>We value your privacy</strong>
        <p>
          Visakha Tourism uses essential cookies for theme/preferences and may use third-party cookies (including Google AdSense) to show relevant ads and improve our travel guides. Read our
          <a href="/privacy-policy.html">Privacy Policy</a>.
        </p>
      </div>
      <div class="cookie-banner-actions">
        <button type="button" id="cookie-essential-btn" class="btn btn-sm btn-outline">Essential Only</button>
        <button type="button" id="cookie-accept-btn" class="btn btn-sm btn-primary">Accept All</button>
      </div>
    </div>
  `;

  document.body.appendChild(banner);

  document.getElementById('cookie-essential-btn')?.addEventListener('click', () => {
    setConsentStatus('essential');
    banner.remove();
  });

  document.getElementById('cookie-accept-btn')?.addEventListener('click', () => {
    setConsentStatus('accepted');
    banner.remove();
  });
}

// Allow Privacy Policy page to reopen preferences
window.vtOpenCookieSettings = () => {
  try { localStorage.removeItem(CONSENT_KEY); } catch (e) {}
  showCookieBannerIfNeeded();
};

document.addEventListener('DOMContentLoaded', () => {
  // Never show ads or cookie ad banners on admin pages
  if (window.location.pathname.includes('admin-')) return;
  initAdSense();
  showCookieBannerIfNeeded();
});
