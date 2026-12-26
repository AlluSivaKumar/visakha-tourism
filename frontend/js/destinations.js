// Visakha Tourism Destination Catalog Controller
// Features: Instant cache-first grid, Saved Favorites filter, Interactive Leaflet Map view, XSS-safe rendering.

import { api, showToast } from './api.js';
import { FALLBACK_CATEGORIES } from './categories-data.js';
import { FALLBACK_DESTINATIONS } from './destinations-data.js';
import { escapeHtml, safeUrl, getFavorites, isFavorite, toggleFavorite } from './utils.js';

let allDestinations = loadInitialDestinations();
let currentFilteredList = [];
let currentPage = 0;
const pageSize = 18;
let currentCategory = null;
let currentSearch = '';
let currentSort = 'name';
let onlySaved = false;
let currentView = 'grid'; // 'grid' | 'map'
const loadedIds = new Set();

let leafletMap = null;
let mapMarkersLayer = null;

function loadInitialDestinations() {
  try {
    const cached = localStorage.getItem('vt_cached_destinations_v3');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length >= FALLBACK_DESTINATIONS.length) {
        return parsed;
      }
    }
  } catch (e) {}
  return [...FALLBACK_DESTINATIONS];
}

document.addEventListener('DOMContentLoaded', () => {
  readUrlParams();
  loadCategoriesFilter();
  initSearchAndFilterListeners();
  initViewToggle();
  initLoadMoreListener();

  applyFiltersAndRender(false);
  syncWithBackend();

  window.addEventListener('vt:favorites-changed', () => {
    updateSavedPillCount();
    if (onlySaved) {
      currentPage = 0;
      applyFiltersAndRender(false);
    }
  });
});

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const searchParam = params.get('search');
  const catParam = params.get('category');
  const savedParam = params.get('saved');
  const viewParam = params.get('view');

  if (searchParam) {
    currentSearch = searchParam.trim();
    const searchInput = document.getElementById('catalog-search-input');
    if (searchInput) searchInput.value = currentSearch;
  }
  if (catParam) currentCategory = catParam;
  if (savedParam === '1') onlySaved = true;
  if (viewParam === 'map') currentView = 'map';
}

function updateSavedPillCount() {
  const savedBtn = document.getElementById('saved-filter-pill');
  if (savedBtn) {
    const count = getFavorites().length;
    savedBtn.textContent = `♥ Saved (${count})`;
  }
}

function renderCategoryPills(categories, container) {
  if (!container || !categories) return;
  container.innerHTML = '';

  const allPill = document.createElement('button');
  allPill.type = 'button';
  allPill.className = `filter-pill ${!currentCategory && !onlySaved ? 'active' : ''}`;
  allPill.textContent = 'All Destinations';
  allPill.dataset.catId = '';
  allPill.addEventListener('click', () => {
    onlySaved = false;
    selectCategory(null);
  });
  container.appendChild(allPill);

  const savedPill = document.createElement('button');
  savedPill.type = 'button';
  savedPill.id = 'saved-filter-pill';
  savedPill.className = `filter-pill filter-pill-saved ${onlySaved ? 'active' : ''}`;
  savedPill.textContent = `♥ Saved (${getFavorites().length})`;
  savedPill.addEventListener('click', () => {
    onlySaved = !onlySaved;
    if (onlySaved) currentCategory = null;
    currentPage = 0;
    syncPillActiveStates();
    updateUrl();
    applyFiltersAndRender(false);
  });
  container.appendChild(savedPill);

  categories.forEach(cat => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `filter-pill ${!onlySaved && String(currentCategory) === String(cat.id) ? 'active' : ''}`;
    pill.textContent = cat.name;
    pill.dataset.catId = String(cat.id);
    pill.addEventListener('click', () => {
      onlySaved = false;
      selectCategory(cat.id);
    });
    container.appendChild(pill);
  });
}

function syncPillActiveStates() {
  document.querySelectorAll('#category-filter-pills .filter-pill').forEach(btn => {
    if (btn.id === 'saved-filter-pill') {
      btn.classList.toggle('active', onlySaved);
    } else if (btn.dataset.catId === '') {
      btn.classList.toggle('active', !onlySaved && !currentCategory);
    } else {
      btn.classList.toggle('active', !onlySaved && String(currentCategory) === btn.dataset.catId);
    }
  });
}

async function loadCategoriesFilter() {
  const container = document.getElementById('category-filter-pills');
  if (!container) return;

  renderCategoryPills(FALLBACK_CATEGORIES, container);

  try {
    const res = await api.get('/categories');
    const categories = res.data || [];
    if (categories.length > 0) {
      renderCategoryPills(categories, container);
    }
  } catch (err) {}
}

function selectCategory(catId) {
  currentCategory = catId;
  currentPage = 0;
  syncPillActiveStates();
  updateUrl();
  applyFiltersAndRender(false);
}

function initSearchAndFilterListeners() {
  const searchInput = document.getElementById('catalog-search-input');
  const sortSelect = document.getElementById('catalog-sort-select');

  let debounceTimer;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        currentSearch = e.target.value.trim();
        currentPage = 0;
        updateUrl();
        applyFiltersAndRender(false);
      }, 100);
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      currentPage = 0;
      applyFiltersAndRender(false);
    });
  }
}

function initViewToggle() {
  const gridBtn = document.getElementById('view-grid-btn');
  const mapBtn = document.getElementById('view-map-btn');
  if (!gridBtn || !mapBtn) return;

  const setView = (view) => {
    currentView = view;
    gridBtn.classList.toggle('active', view === 'grid');
    mapBtn.classList.toggle('active', view === 'map');

    const gridEl = document.getElementById('destinations-grid');
    const loadMoreEl = document.getElementById('load-more-container');
    const mapWrap = document.getElementById('destinations-map-wrapper');

    if (view === 'map') {
      if (gridEl) gridEl.style.display = 'none';
      if (loadMoreEl) loadMoreEl.style.display = 'none';
      if (mapWrap) mapWrap.style.display = 'block';
      renderInteractiveMap();
    } else {
      if (mapWrap) mapWrap.style.display = 'none';
      if (gridEl) gridEl.style.display = 'grid';
      applyFiltersAndRender(false);
    }
    updateUrl();
  };

  gridBtn.addEventListener('click', () => setView('grid'));
  mapBtn.addEventListener('click', () => setView('map'));

  if (currentView === 'map') {
    setView('map');
  }
}

function initLoadMoreListener() {
  const loadMoreBtn = document.getElementById('load-more-btn');
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      currentPage++;
      applyFiltersAndRender(true);
    });
  }
}

function updateUrl() {
  const params = new URLSearchParams();
  if (currentSearch) params.set('search', currentSearch);
  if (currentCategory) params.set('category', currentCategory);
  if (onlySaved) params.set('saved', '1');
  if (currentView === 'map') params.set('view', 'map');

  const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
  window.history.replaceState({}, '', newUrl);
}

function getFilteredList() {
  let list = allDestinations.filter(d => d.published !== false);

  if (onlySaved) {
    const favSet = new Set(getFavorites());
    list = list.filter(d => favSet.has(String(d.slug)) || favSet.has(String(d.id)));
  }

  if (currentCategory) {
    list = list.filter(d => String(d.categoryId) === String(currentCategory));
  }

  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    list = list.filter(d =>
      (d.name && d.name.toLowerCase().includes(q)) ||
      (d.shortDescription && d.shortDescription.toLowerCase().includes(q)) ||
      (d.address && d.address.toLowerCase().includes(q)) ||
      (d.categoryName && d.categoryName.toLowerCase().includes(q))
    );
  }

  if (currentSort === 'name') {
    list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  } else if (currentSort === 'name_desc') {
    list.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
  } else if (currentSort === 'updated_desc') {
    list.sort((a, b) => String(b.updatedAt || b.id || '').localeCompare(String(a.updatedAt || a.id || '')));
  }

  return list;
}

function applyFiltersAndRender(isAppend = false) {
  const grid = document.getElementById('destinations-grid');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const loadMoreContainer = document.getElementById('load-more-container');
  const countIndicator = document.getElementById('results-count-text');

  if (!isAppend) {
    loadedIds.clear();
    currentFilteredList = getFilteredList();
    if (grid) grid.innerHTML = '';
  }

  if (currentView === 'map') {
    if (countIndicator) {
      countIndicator.textContent = `Showing ${currentFilteredList.length} destinations on map`;
    }
    renderInteractiveMap();
    return;
  }

  if (currentFilteredList.length === 0) {
    if (grid) {
      const emptyMsg = onlySaved
        ? 'You have not saved any destinations yet. Tap the heart icon on any place to build your Vizag shortlist!'
        : `We couldn't find any destinations matching "${escapeHtml(currentSearch || 'your filter')}".`;
      grid.innerHTML = `
        <div class="state-message" style="grid-column: 1/-1;">
          <div class="state-icon">${onlySaved ? '♡' : '🔍'}</div>
          <h3 class="state-title">${onlySaved ? 'No saved destinations yet' : 'No destinations found'}</h3>
          <p class="state-desc">${emptyMsg}</p>
          <button id="reset-filters-btn" class="btn btn-outline">Show all destinations</button>
        </div>
      `;
      document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
        currentSearch = '';
        currentCategory = null;
        onlySaved = false;
        const searchInput = document.getElementById('catalog-search-input');
        if (searchInput) searchInput.value = '';
        selectCategory(null);
      });
    }

    if (countIndicator) countIndicator.textContent = 'Showing 0 destinations';
    if (loadMoreContainer) loadMoreContainer.style.display = 'none';
    return;
  }

  const start = currentPage * pageSize;
  const end = start + pageSize;
  const slice = currentFilteredList.slice(start, end);

  slice.forEach(dest => {
    if (!loadedIds.has(dest.id)) {
      loadedIds.add(dest.id);
      grid?.appendChild(createDestinationCard(dest));
    }
  });

  if (countIndicator) {
    countIndicator.textContent = `Showing ${loadedIds.size} of ${currentFilteredList.length} destinations`;
  }

  if (loadMoreContainer && loadMoreBtn) {
    const remaining = currentFilteredList.length - loadedIds.size;
    if (remaining <= 0) {
      loadMoreContainer.style.display = 'none';
    } else {
      loadMoreContainer.style.display = 'block';
      loadMoreBtn.disabled = false;
      loadMoreBtn.textContent = `Load More Destinations (${remaining} remaining)`;
    }
  }
}

function createDestinationCard(dest) {
  const card = document.createElement('div');
  card.className = 'destination-card';
  const favKey = dest.slug || dest.id;
  const fav = isFavorite(favKey);
  const dirUrl = safeUrl(
    dest.directionsUrl || (`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest.address || dest.name)}`)
  );

  card.innerHTML = `
    <div class="card-media">
      <img src="${safeUrl(dest.primaryImageUrl)}" alt="${escapeHtml(dest.name)}" class="card-img" loading="lazy" onerror="this.src='/images/destinations/rushikonda-beach.jpg'">
      <span class="card-category-badge">${escapeHtml(dest.categoryName || 'Attraction')}</span>
      <button type="button" class="fav-heart-btn ${fav ? 'saved' : ''}" data-fav-key="${escapeHtml(favKey)}" aria-label="${fav ? 'Remove from saved places' : 'Save destination'}" title="${fav ? 'Saved' : 'Save for later'}">
        ${fav ? '♥' : '♡'}
      </button>
      ${dest.featured ? '<span class="card-featured-badge">★ Featured</span>' : ''}
    </div>
    <div class="card-body">
      <h3 class="card-title">
        <a href="/destination-details.html?slug=${encodeURIComponent(dest.slug)}">${escapeHtml(dest.name)}</a>
      </h3>
      <div class="card-location">
        <span>📍</span>
        <span>${escapeHtml(dest.address)}</span>
      </div>
      <p class="card-desc">${escapeHtml(dest.shortDescription)}</p>
      <div class="card-footer">
        <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" class="card-directions-btn" title="Open Google Maps directions">
          🗺️ Directions
        </a>
        <a href="/destination-details.html?slug=${encodeURIComponent(dest.slug)}" class="btn btn-sm btn-outline">
          View Details →
        </a>
      </div>
    </div>
  `;

  const favBtn = card.querySelector('.fav-heart-btn');
  favBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleFavorite(favKey);
    favBtn.classList.toggle('saved', added);
    favBtn.textContent = added ? '♥' : '♡';
    showToast(added ? 'Saved to your trip wishlist!' : 'Removed from saved places.', 'info', 2500);
  });

  return card;
}

function renderInteractiveMap() {
  const mapEl = document.getElementById('destinations-map');
  if (!mapEl) return;

  if (typeof window.L === 'undefined') {
    mapEl.innerHTML = `<div class="state-message" style="padding:48px 20px;"><p class="state-desc">Interactive map library could not load. Please check your internet connection or switch back to Grid view.</p></div>`;
    return;
  }

  if (!leafletMap) {
    leafletMap = window.L.map(mapEl).setView([17.7231, 83.3013], 10);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(leafletMap);
    mapMarkersLayer = window.L.layerGroup().addTo(leafletMap);
  }

  mapMarkersLayer.clearLayers();
  const bounds = [];

  currentFilteredList.forEach(d => {
    const lat = parseFloat(d.latitude);
    const lng = parseFloat(d.longitude);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    bounds.push([lat, lng]);
    const marker = window.L.marker([lat, lng]).addTo(mapMarkersLayer);
    const dirUrl = safeUrl(d.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
    marker.bindPopup(`
      <div style="min-width:190px; font-family:inherit;">
        <div style="font-size:0.75rem; font-weight:700; color:#0284c7; margin-bottom:2px;">${escapeHtml(d.categoryName || 'Attraction')}</div>
        <div style="font-weight:800; font-size:0.95rem; margin-bottom:4px;">${escapeHtml(d.name)}</div>
        <div style="font-size:0.8rem; color:#475569; margin-bottom:8px;">${escapeHtml((d.shortDescription || '').slice(0, 95))}...</div>
        <div style="display:flex; gap:8px;">
          <a href="/destination-details.html?slug=${encodeURIComponent(d.slug)}" style="font-weight:700; font-size:0.8rem; color:#0284c7;">Details →</a>
          <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="font-weight:700; font-size:0.8rem; color:#0d9488;">Directions</a>
        </div>
      </div>
    `);
  });

  setTimeout(() => {
    leafletMap.invalidateSize();
    if (bounds.length > 0) {
      leafletMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, 120);
}

async function syncWithBackend() {
  try {
    const res = await api.get('/destinations?page=0&size=100');
    const items = res?.data?.content || [];

    if (items.length > 0) {
      const map = new Map(allDestinations.map(d => [d.id, d]));
      let hasChanges = false;

      items.forEach(item => {
        const existing = map.get(item.id);
        const fallback = FALLBACK_DESTINATIONS.find(d => d.slug === item.slug || d.id === item.id);
        const mergedImg = (fallback && fallback.primaryImageUrl && fallback.primaryImageUrl.startsWith('/images/'))
          ? fallback.primaryImageUrl
          : ((item.primaryImageUrl && !item.primaryImageUrl.includes('sl.bing.net') && !item.primaryImageUrl.includes('wikimedia.org'))
              ? item.primaryImageUrl
              : (fallback?.primaryImageUrl || existing?.primaryImageUrl));
        if (!existing || existing.name !== item.name || existing.updatedAt !== item.updatedAt || existing.primaryImageUrl !== mergedImg) {
          hasChanges = true;
          map.set(item.id, { ...existing, ...item, primaryImageUrl: mergedImg });
        }
      });

      if (hasChanges) {
        allDestinations = Array.from(map.values());
        try {
          localStorage.setItem('vt_cached_destinations_v3', JSON.stringify(allDestinations));
        } catch (e) {}
        applyFiltersAndRender(false);
      }
    }
  } catch (err) {
    console.debug('Background sync postponed, local cache fully operational.');
  }
}
