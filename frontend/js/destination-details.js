// Visakha Tourism Static Destination Details Controller (100% Client-Side)
// Features: Place guide, adaptive uncropped photo, Leaflet mini-map, Haversine nearby places,
//           Save Favorite button, Personal Trip Notes, and dynamic SEO schema. No booking/backend calls.

import { showToast } from './api.js';
import { FALLBACK_DESTINATIONS } from './destinations-data.js';
import { escapeHtml, safeUrl, isFavorite, toggleFavorite } from './utils.js';

let detailMap = null;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');

  if (!slug) {
    showErrorState('No destination specified', 'Please select a destination from our catalog.');
    return;
  }

  const dest = FALLBACK_DESTINATIONS.find(d => d.slug === slug);
  if (!dest) {
    showErrorState('Destination Not Found', 'The requested place could not be found in our Visakhapatnam guide.');
    return;
  }

  renderDestinationData(dest);
  initShareButton();
  initLightbox();
});

function updateDestinationSeo(dest) {
  const title = `${dest.name} – Visakhapatnam (Vizag) Guide, Timings & Directions | Visakha Tourism`;
  const desc = `${dest.shortDescription || ''} Address: ${dest.address || 'Visakhapatnam'}. Hours: ${dest.openingHours || 'Open daily'}. Entry: ${dest.ticketPrice || 'Free / Nominal'}.`.trim().slice(0, 160);
  const pageUrl = `https://visakhatourism.in/destination-details.html?slug=${encodeURIComponent(dest.slug)}`;
  const absImg = (dest.primaryImageUrl || '').startsWith('http')
    ? dest.primaryImageUrl
    : `https://visakhatourism.in${dest.primaryImageUrl || '/images/destinations/rushikonda-beach.jpg'}`;

  document.title = title;
  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  setMeta('link[rel="canonical"]', 'href', pageUrl);
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', desc);
  setMeta('meta[property="og:url"]', 'content', pageUrl);
  setMeta('meta[property="og:image"]', 'content', absImg);
  setMeta('meta[name="twitter:image"]', 'content', absImg);

  let script = document.getElementById('vt-dest-jsonld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'vt-dest-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TouristAttraction',
        name: dest.name,
        description: dest.fullDescription || dest.shortDescription,
        url: pageUrl,
        image: absImg,
        isAccessibleForFree: (dest.ticketPrice || '').toLowerCase().includes('free'),
        address: {
          '@type': 'PostalAddress',
          streetAddress: dest.address || 'Visakhapatnam',
          addressLocality: 'Visakhapatnam',
          addressRegion: 'Andhra Pradesh',
          addressCountry: 'IN'
        },
        ...(dest.latitude && dest.longitude ? {
          geo: { '@type': 'GeoCoordinates', latitude: dest.latitude, longitude: dest.longitude }
        } : {})
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://visakhatourism.in/' },
          { '@type': 'ListItem', position: 2, name: 'Destinations', item: 'https://visakhatourism.in/destinations.html' },
          { '@type': 'ListItem', position: 3, name: dest.name, item: pageUrl }
        ]
      }
    ]
  });
}

function renderDestinationData(dest) {
  updateDestinationSeo(dest);

  const heroImg = document.getElementById('detail-hero-img');
  if (heroImg) {
    heroImg.src = safeUrl(dest.primaryImageUrl);
    heroImg.alt = dest.name || 'Destination image';
  }
  const backdrop = document.getElementById('detail-hero-backdrop');
  if (backdrop && dest.primaryImageUrl) {
    backdrop.style.backgroundImage = `url("${safeUrl(dest.primaryImageUrl)}")`;
  }

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text || '';
  };

  setText('detail-title', dest.name);
  setText('detail-category-badge', dest.categoryName || 'Attraction');
  setText('detail-address', dest.address);
  setText('detail-description', dest.fullDescription || dest.shortDescription);
  setText('fact-hours', dest.openingHours || 'Open daily');
  setText('fact-price', dest.ticketPrice || 'Free entry / Nominal');
  setText('fact-best-time', dest.bestTimeToVisit || 'October to March');
  setText('fact-coords', (dest.latitude && dest.longitude) ? `${dest.latitude}° N, ${dest.longitude}° E (Verified GPS)` : '17.7° N, 83.3° E');

  const dirUrl = safeUrl(dest.directionsUrl || (`https://www.google.com/maps/dir/?api=1&destination=${dest.latitude},${dest.longitude}`));
  const directionsBtn = document.getElementById('detail-directions-btn');
  if (directionsBtn) directionsBtn.href = dirUrl;
  const sideBtn = document.getElementById('sidebar-directions-btn');
  if (sideBtn) sideBtn.href = dirUrl;

  const favBtn = document.getElementById('detail-fav-btn');
  if (favBtn) {
    const key = dest.slug || dest.id;
    const syncFavBtn = () => {
      const saved = isFavorite(key);
      favBtn.classList.toggle('saved', saved);
      favBtn.textContent = saved ? '♥ Saved' : '♡ Save';
    };
    syncFavBtn();
    favBtn.onclick = () => {
      const added = toggleFavorite(key);
      syncFavBtn();
      showToast(added ? 'Saved to your wishlist!' : 'Removed from saved places.', 'info', 2500);
    };
  }

  const thingsCard = document.getElementById('things-to-do-card');
  const thingsText = document.getElementById('detail-things-to-do');
  if (thingsCard && thingsText) {
    thingsCard.style.display = dest.thingsToDo ? 'block' : 'none';
    if (dest.thingsToDo) thingsText.textContent = dest.thingsToDo;
  }

  const tipsCard = document.getElementById('travel-tips-card');
  const tipsText = document.getElementById('detail-travel-tips');
  if (tipsCard && tipsText) {
    tipsCard.style.display = dest.travelTips ? 'block' : 'none';
    if (dest.travelTips) tipsText.textContent = dest.travelTips;
  }

  renderGallery(dest.primaryImageUrl, dest.name);
  renderDetailMiniMap(dest);
  initPersonalTripNotes(dest.slug || dest.id);
  renderNearbyAttractions(dest.id, dest.latitude, dest.longitude);
}

function renderDetailMiniMap(dest) {
  const mapEl = document.getElementById('detail-mini-map');
  if (!mapEl) return;

  const lat = parseFloat(dest.latitude);
  const lng = parseFloat(dest.longitude);
  if (Number.isNaN(lat) || Number.isNaN(lng) || typeof window.L === 'undefined') {
    mapEl.style.display = 'none';
    return;
  }

  mapEl.style.display = 'block';
  if (detailMap) {
    detailMap.remove();
    detailMap = null;
  }

  detailMap = window.L.map(mapEl, { scrollWheelZoom: false }).setView([lat, lng], 13);
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap'
  }).addTo(detailMap);

  window.L.marker([lat, lng])
    .addTo(detailMap)
    .bindPopup(`<strong>${escapeHtml(dest.name)}</strong><br>${escapeHtml(dest.address || '')}`)
    .openPopup();
}

function initPersonalTripNotes(slugKey) {
  const textarea = document.getElementById('personal-trip-note');
  const saveBtn = document.getElementById('save-trip-note-btn');
  const statusEl = document.getElementById('trip-note-status');
  if (!textarea || !saveBtn) return;

  const storageKey = `vt_note_${slugKey}`;
  try {
    textarea.value = localStorage.getItem(storageKey) || '';
  } catch (e) {}

  saveBtn.onclick = () => {
    try {
      localStorage.setItem(storageKey, textarea.value.trim());
      if (statusEl) {
        statusEl.textContent = 'Saved privately on this device.';
        setTimeout(() => { statusEl.textContent = ''; }, 2500);
      }
      showToast('Personal note saved!', 'success', 2000);
    } catch (e) {
      showToast('Could not save note in browser storage.', 'error');
    }
  };
}

function renderGallery(primaryUrl, destName) {
  const galleryContainer = document.getElementById('detail-gallery-grid');
  const galleryCard = document.getElementById('gallery-card');
  if (!galleryContainer || !primaryUrl) {
    if (galleryCard) galleryCard.style.display = 'none';
    return;
  }

  if (galleryCard) galleryCard.style.display = 'block';
  galleryContainer.innerHTML = `
    <div class="gallery-item" data-img-url="${safeUrl(primaryUrl)}">
      <img src="${safeUrl(primaryUrl)}" alt="${escapeHtml(destName)}" loading="lazy" onerror="this.src='/images/destinations/rushikonda-beach.jpg'">
    </div>
  `;

  galleryContainer.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => window.openLightbox(item.dataset.imgUrl));
  });
}

function renderNearbyAttractions(destinationId, currentLat, currentLng) {
  const container = document.getElementById('nearby-grid');
  if (!container) return;

  const others = FALLBACK_DESTINATIONS.filter(d => d.id !== destinationId).map(d => ({ ...d }));
  if (currentLat && currentLng) {
    others.forEach(d => {
      d._dist = haversineDistance(currentLat, currentLng, d.latitude, d.longitude);
      d._distFormatted = d._dist < 1 ? `${Math.round(d._dist * 1000)} m away` : `${d._dist.toFixed(1)} km away`;
    });
    others.sort((a, b) => a._dist - b._dist);
  }

  container.innerHTML = others.slice(0, 4).map(item => `
    <div class="nearby-card">
      <div class="nearby-media">
        <img src="${safeUrl(item.primaryImageUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" onerror="this.src='/images/destinations/rushikonda-beach.jpg'">
        <span class="nearby-distance-badge">📍 ${escapeHtml(item._distFormatted || 'Nearby')}</span>
      </div>
      <div class="nearby-body">
        <h4 class="nearby-title">
          <a href="/destination-details.html?slug=${encodeURIComponent(item.slug)}">${escapeHtml(item.name)}</a>
        </h4>
        <p class="nearby-desc">${escapeHtml(item.shortDescription)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;">
          <a href="${safeUrl(item.directionsUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;font-weight:600;color:var(--primary);">
            🗺️ Directions
          </a>
          <a href="/destination-details.html?slug=${encodeURIComponent(item.slug)}" class="btn btn-sm btn-outline">
            View
          </a>
        </div>
      </div>
    </div>
  `).join('');
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function initShareButton() {
  document.getElementById('share-btn')?.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: document.title,
          text: `Explore ${document.title} on Visakha Tourism!`,
          url: window.location.href
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Destination link copied to clipboard!', 'success');
      }
    } catch (e) {}
  });
}

function initLightbox() {
  window.openLightbox = function(imageUrl) {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    if (modal && img) {
      img.src = safeUrl(imageUrl);
      modal.classList.add('active');
    }
  };

  const closeBtn = document.getElementById('lightbox-close');
  const modal = document.getElementById('lightbox-modal');
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }
}

function showErrorState(title, message) {
  const main = document.querySelector('main');
  if (main) {
    main.innerHTML = `
      <div class="container" style="padding: 80px 20px;">
        <div class="state-message">
          <div class="state-icon">🏖️</div>
          <h2 class="state-title">${escapeHtml(title)}</h2>
          <p class="state-desc">${escapeHtml(message)}</p>
          <a href="/destinations.html" class="btn btn-primary">Browse All Destinations</a>
        </div>
      </div>
    `;
  }
}
