// Visakha Tourism Destination Details Page Controller
// Features: Instant cache-first render, Save Favorite button, Embedded Leaflet Map, Personal Trip Notes, XSS-safe rendering.

import { api, showToast } from './api.js';
import { FALLBACK_DESTINATIONS } from './destinations-data.js';
import { escapeHtml, safeUrl, isFavorite, toggleFavorite } from './utils.js';

let currentDestination = null;
let detailMap = null;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');

  if (!slug) {
    showErrorState('No destination specified', 'Please select a destination from the catalog.');
    return;
  }

  loadDestinationDetails(slug);
  initShareButton();
  initLightbox();
});

function findLocalDestination(slug) {
  try {
    const cached = localStorage.getItem('vt_cached_destinations_v5');
    if (cached) {
      const list = JSON.parse(cached);
      const found = list.find(d => d.slug === slug);
      if (found) return found;
    }
  } catch (e) {}
  return FALLBACK_DESTINATIONS.find(d => d.slug === slug);
}

function updateDestinationSeo(dest) {
  const title = `${dest.name} – Visakhapatnam (Vizag) Guide, Timings & Directions | Visakha Tourism`;
  const desc = `${dest.shortDescription || ''} Address: ${dest.address || 'Visakhapatnam'}. Hours: ${dest.openingHours || 'Open daily'}. Entry: ${dest.ticketPrice || 'Check counter'}.`.trim().slice(0, 160);
  const pageUrl = `https://visakhatourism.in/destination-details.html?slug=${encodeURIComponent(dest.slug)}`;
  const absImg = (dest.primaryImageUrl || '').startsWith('http')
    ? dest.primaryImageUrl
    : `https://visakhatourism.in${dest.primaryImageUrl || '/images/destinations/rushikonda-beach.jpg'}`;

  document.title = title;

  const setMeta = (selector, attr, val) => {
    let el = document.querySelector(selector);
    if (!el) return;
    el.setAttribute(attr, val);
  };
  setMeta('link[rel="canonical"]', 'href', pageUrl);
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', desc);
  setMeta('meta[property="og:url"]', 'content', pageUrl);
  setMeta('meta[property="og:image"]', 'content', absImg);
  setMeta('meta[name="twitter:image"]', 'content', absImg);

  const schemaId = 'vt-dest-jsonld';
  let script = document.getElementById(schemaId);
  if (!script) {
    script = document.createElement('script');
    script.id = schemaId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  const graph = {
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
          geo: {
            '@type': 'GeoCoordinates',
            latitude: dest.latitude,
            longitude: dest.longitude
          }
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
  };
  script.textContent = JSON.stringify(graph);
}

function renderDestinationData(dest) {
  currentDestination = dest;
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
  setText('detail-category-badge', dest.categoryName || dest.category?.name || 'Attraction');
  setText('detail-address', dest.address);
  setText('detail-description', dest.fullDescription || dest.shortDescription);
  setText('fact-hours', dest.openingHours || 'Open daily');
  setText('fact-price', dest.ticketPrice || 'Free entry / Nominal');
  setText('fact-best-time', dest.bestTimeToVisit || 'October to March');
  setText('fact-coords', (dest.latitude && dest.longitude) ? `${dest.latitude}° N, ${dest.longitude}° E (Verified GPS)` : '17.7° N, 83.3° E');

  const dirUrl = safeUrl(dest.directionsUrl || (`https://www.google.com/maps/dir/?api=1&destination=${dest.latitude},${dest.longitude}`));
  const directionsBtn = document.getElementById('detail-directions-btn');
  if (directionsBtn) {
    directionsBtn.href = dirUrl;
    directionsBtn.title = `Get directions to ${dest.name} on Google Maps`;
  }
  const sideBtn = document.getElementById('sidebar-directions-btn');
  if (sideBtn) sideBtn.href = dirUrl;

  // Favorite button wiring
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
      showToast(added ? 'Saved to your trip wishlist!' : 'Removed from saved places.', 'info', 2500);
    };
  }

  // Things to Do
  const thingsCard = document.getElementById('things-to-do-card');
  const thingsText = document.getElementById('detail-things-to-do');
  if (thingsCard && thingsText) {
    thingsCard.style.display = dest.thingsToDo ? 'block' : 'none';
    if (dest.thingsToDo) thingsText.textContent = dest.thingsToDo;
  }

  // Travel Tips
  const tipsCard = document.getElementById('travel-tips-card');
  const tipsText = document.getElementById('detail-travel-tips');
  if (tipsCard && tipsText) {
    tipsCard.style.display = dest.travelTips ? 'block' : 'none';
    if (dest.travelTips) tipsText.textContent = dest.travelTips;
  }

  renderGallery(dest.photos, dest.primaryImageUrl, dest.name);
  renderTourPackages(dest);
  renderDetailMiniMap(dest);
  initPersonalTripNotes(dest.slug || dest.id);
  loadNearbyAttractions(dest.id, dest.latitude, dest.longitude);
}

async function loadDestinationDetails(slug) {
  const localDest = findLocalDestination(slug);
  if (localDest) {
    renderDestinationData(localDest);
  }

  try {
    const res = await api.get(`/destinations/${encodeURIComponent(slug)}`);
    const serverDest = res.data;
    if (serverDest) {
      if (localDest && localDest.primaryImageUrl && localDest.primaryImageUrl.startsWith('/images/')) {
        serverDest.primaryImageUrl = localDest.primaryImageUrl;
      } else if (serverDest.primaryImageUrl && (serverDest.primaryImageUrl.includes('sl.bing.net') || serverDest.primaryImageUrl.includes('wikimedia.org'))) {
        serverDest.primaryImageUrl = localDest?.primaryImageUrl || '/images/destinations/rushikonda-beach.jpg';
      }
      renderDestinationData(serverDest);
    } else if (!localDest) {
      showErrorState('Destination Not Found', 'The requested travel destination could not be found.');
    }
  } catch (err) {
    if (!localDest) {
      showErrorState('Failed to Load Destination', 'We could not connect to the server. Please try again later.');
    }
  }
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
      showToast('Personal trip note saved!', 'success', 2000);
    } catch (e) {
      showToast('Could not save note in browser storage.', 'error');
    }
  };
}

function renderTourPackages(dest) {
  const container = document.getElementById('packages-list');
  if (!container) return;

  const adminWhatsApp = '916281429422';
  const adminEmails = 'sivakumarallu4@gmail.com,rakeshparagada2004@gmail.com';

  const packages = [
    {
      badge: 'Popular Day Tour',
      badgeClass: 'package-badge-popular',
      title: 'Vizag City Heritage & Coastal Day Tour',
      duration: '1 Full Day (8:00 AM – 7:30 PM)',
      price: '₹1,499',
      priceSub: 'est. per person (Private AC Cab)',
      highlights: [
        'Explore Ramakrishna Beach, Submarine Museum & Aircraft Museum',
        'Panoramic views from Kailasagiri Hill via passenger ropeway',
        'Visit ancient Buddhist monastery Thotlakonda & Rushikonda Beach',
        'All entry passes, AC private transport & coastal lunch included'
      ],
      whatsappMsg: `Hello Visakha Tourism, I want to inquire about the "Vizag City Heritage & Coastal Day Tour" including ${dest.name}.`
    },
    {
      badge: 'Hill Station & Nature',
      badgeClass: 'package-badge-adventure',
      title: 'Araku Valley & Borra Caves Mountain Expedition',
      duration: '2 Days / 1 Night Hill Resort Stay',
      price: '₹3,999',
      priceSub: 'est. per person (Train + Stay)',
      highlights: [
        'Scenic Vistadome glass-ceiling train through 58 mountain tunnels',
        'Explore million-year-old Borra Caves and Katiki forest waterfalls',
        'Coffee plantation walk, Padmapuram Botanical Gardens & Tribal Museum',
        'Hilltop resort stay with authentic Andhra meals'
      ],
      whatsappMsg: `Hello Visakha Tourism, I am interested in the 2-Day "Araku Valley & Borra Caves Expedition" related to ${dest.name}.`
    },
    {
      badge: 'Winter Special',
      badgeClass: 'package-badge-special',
      title: 'Eastern Ghats Mist & Lambasingi Winter Circuit',
      duration: '3 Days / 2 Nights Scenic Adventure',
      price: '₹6,499',
      priceSub: 'est. per person (Valley Cottages + Trek)',
      highlights: [
        'Experience Lambasingi mist orchards ("Kashmir of Andhra Pradesh")',
        'Vanjangi cloud-ocean sunrise trek with experienced guide',
        'Visit sacred Sri Varaha Lakshmi Narasimha Temple at Simhachalam',
        'Private SUV transfers and valley cottage stay'
      ],
      whatsappMsg: `Hello Visakha Tourism, I want to inquire about the 3-Day "Eastern Ghats Mist & Lambasingi Tour" including ${dest.name}.`
    }
  ];

  container.innerHTML = packages.map(pkg => `
    <div class="package-card">
      <div class="package-header">
        <div>
          <span class="package-badge ${pkg.badgeClass}">${escapeHtml(pkg.badge)}</span>
          <h3 class="package-title">${escapeHtml(pkg.title)}</h3>
          <div class="package-duration">⏱ ${escapeHtml(pkg.duration)}</div>
        </div>
        <div class="package-price">
          <div class="package-price-val">${escapeHtml(pkg.price)}</div>
          <div class="package-price-sub">${escapeHtml(pkg.priceSub)}</div>
        </div>
      </div>

      <ul class="package-highlights">
        ${pkg.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('')}
      </ul>

      <div class="package-actions" style="flex-wrap:wrap;">
        <a href="https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(pkg.whatsappMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary" style="background:#16a34a; border-color:#16a34a;">
          💬 Inquire via WhatsApp
        </a>
        <a href="mailto:${adminEmails}?subject=${encodeURIComponent('Tour Package Inquiry: ' + pkg.title)}&body=${encodeURIComponent(pkg.whatsappMsg)}" class="btn btn-sm btn-outline">
          ✉ Email
        </a>
        <a href="tel:+916281429422" class="btn btn-sm btn-outline">
          📞 +91 6281429422
        </a>
      </div>
    </div>
  `).join('');
}

function renderGallery(photos, primaryUrl, destName) {
  const galleryContainer = document.getElementById('detail-gallery-grid');
  const galleryCard = document.getElementById('gallery-card');
  if (!galleryContainer) return;

  const allPhotos = [...(photos || [])];
  if (allPhotos.length === 0 && primaryUrl) {
    allPhotos.push({ imageUrl: primaryUrl, caption: destName });
  }

  if (allPhotos.length === 0) {
    if (galleryCard) galleryCard.style.display = 'none';
    return;
  }

  if (galleryCard) galleryCard.style.display = 'block';
  galleryContainer.innerHTML = allPhotos.map(photo => `
    <div class="gallery-item" data-img-url="${safeUrl(photo.imageUrl)}">
      <img src="${safeUrl(photo.imageUrl)}" alt="${escapeHtml(photo.altText || destName)}" loading="lazy" onerror="this.src='${safeUrl(primaryUrl)}'">
    </div>
  `).join('');

  galleryContainer.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      window.openLightbox(item.dataset.imgUrl);
    });
  });
}

function loadNearbyAttractions(destinationId, currentLat, currentLng) {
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

  renderNearbyItems(others.slice(0, 4), container);

  api.get(`/destinations/${encodeURIComponent(destinationId)}/nearby?limit=4`).then(res => {
    if (res.data && res.data.length > 0) {
      renderNearbyItems(res.data, container);
    }
  }).catch(() => {});
}

function renderNearbyItems(items, container) {
  container.innerHTML = items.map(item => {
    const localMatch = FALLBACK_DESTINATIONS.find(d => d.slug === item.slug || d.id === item.id);
    const imgUrl = (localMatch && localMatch.primaryImageUrl && localMatch.primaryImageUrl.startsWith('/images/'))
      ? localMatch.primaryImageUrl
      : (item.primaryImageUrl || '/images/destinations/rushikonda-beach.jpg');
    return `
    <div class="nearby-card">
      <div class="nearby-media">
        <img src="${safeUrl(imgUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" onerror="this.src='/images/destinations/rushikonda-beach.jpg'">
        <span class="nearby-distance-badge">📍 ${escapeHtml(item.distanceFormatted || item._distFormatted || 'Nearby')}</span>
      </div>
      <div class="nearby-body">
        <h4 class="nearby-title">
          <a href="/destination-details.html?slug=${encodeURIComponent(item.slug)}">${escapeHtml(item.name)}</a>
        </h4>
        <p class="nearby-desc">${escapeHtml(item.shortDescription)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;">
          <a href="${safeUrl(item.directionsUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;font-weight:600;color:var(--primary);">
            🗺️ Map Directions
          </a>
          <a href="/destination-details.html?slug=${encodeURIComponent(item.slug)}" class="btn btn-sm btn-outline">
            View
          </a>
        </div>
      </div>
    </div>
  `;
  }).join('');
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
  const shareBtn = document.getElementById('share-btn');
  if (!shareBtn) return;

  shareBtn.addEventListener('click', async () => {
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
