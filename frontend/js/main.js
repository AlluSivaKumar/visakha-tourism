// Visakha Tourism Static Homepage Controller (100% Client-Side, 0ms Render)

import { showToast } from './api.js';
import { FALLBACK_CATEGORIES } from './categories-data.js';
import { FALLBACK_DESTINATIONS } from './destinations-data.js';
import { TRAVEL_GUIDES } from './guides-data.js';
import { escapeHtml, safeUrl, isFavorite, toggleFavorite } from './utils.js';

document.addEventListener('DOMContentLoaded', () => {
  initHeroSearch();
  renderHomepageCategories();
  renderFeaturedDestinations();
  renderLatestGuides();
});

function initHeroSearch() {
  const form = document.getElementById('hero-search-form');
  const input = document.getElementById('hero-search-input');

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = input.value.trim();
      window.location.href = query
        ? `/destinations.html?search=${encodeURIComponent(query)}`
        : '/destinations.html';
    });
  }
}

const iconMap = {
  'beaches-coastline': '🏖️',
  'hills-nature': '⛰️',
  'heritage-culture': '🏛️',
  'museums-monuments': '🚢',
  'spiritual-temples': '🛕',
  'waterfalls-adventure': '🌊',
  'parks-wildlife': '🐅'
};

function renderHomepageCategories() {
  const container = document.getElementById('categories-container');
  if (!container) return;

  container.innerHTML = FALLBACK_CATEGORIES.map(cat => {
    const emoji = iconMap[cat.slug] || '📍';
    return `
      <a href="/destinations.html?category=${encodeURIComponent(cat.id)}" class="category-card">
        <div class="category-icon">${emoji}</div>
        <span class="category-name">${escapeHtml(cat.name)}</span>
      </a>
    `;
  }).join('');
}

function renderFeaturedDestinations() {
  const container = document.getElementById('featured-grid');
  if (!container) return;

  const featured = FALLBACK_DESTINATIONS.filter(d => d.featured).slice(0, 6);
  container.innerHTML = featured.map(dest => {
    const fav = isFavorite(dest.slug || dest.id);
    const dirUrl = safeUrl(
      dest.directionsUrl || (`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest.address || dest.name)}`)
    );
    return `
      <div class="destination-card">
        <div class="card-media">
          <img src="${safeUrl(dest.primaryImageUrl)}" alt="${escapeHtml(dest.name)}" class="card-img" loading="lazy" onerror="this.src='/images/destinations/rushikonda-beach.jpg'">
          <span class="card-category-badge">${escapeHtml(dest.categoryName || 'Attraction')}</span>
          <button type="button" class="fav-heart-btn ${fav ? 'saved' : ''}" data-fav-key="${escapeHtml(dest.slug || dest.id)}" aria-label="${fav ? 'Remove from saved places' : 'Save destination'}" title="${fav ? 'Saved' : 'Save for later'}">
            ${fav ? '♥' : '♡'}
          </button>
          <span class="card-featured-badge">★ Featured</span>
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
              Explore →
            </a>
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.fav-heart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const key = btn.dataset.favKey;
      const added = toggleFavorite(key);
      btn.classList.toggle('saved', added);
      btn.textContent = added ? '♥' : '♡';
      showToast(added ? 'Saved to your wishlist!' : 'Removed from saved places.', 'info', 2500);
    });
  });
}

function renderLatestGuides() {
  const container = document.getElementById('home-guides-grid');
  if (!container || !TRAVEL_GUIDES) return;

  container.innerHTML = TRAVEL_GUIDES.slice(0, 3).map(g => `
    <article class="destination-card guide-card">
      <div class="card-media">
        <img src="${safeUrl(g.coverImage)}" alt="${escapeHtml(g.title)}" class="card-img" loading="lazy">
        <span class="card-category-badge">${escapeHtml(g.category)}</span>
      </div>
      <div class="card-body">
        <div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:6px; font-weight:600;">${escapeHtml(g.readTime)}</div>
        <h3 class="card-title">
          <a href="/guides.html?article=${encodeURIComponent(g.slug)}">${escapeHtml(g.title)}</a>
        </h3>
        <p class="card-desc">${escapeHtml(g.excerpt)}</p>
        <div class="card-footer">
          <a href="/guides.html?article=${encodeURIComponent(g.slug)}" class="btn btn-sm btn-outline">Read Guide →</a>
        </div>
      </div>
    </article>
  `).join('');
}
