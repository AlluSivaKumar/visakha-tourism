// Visakha Tourism Itineraries & Budget Planner Controller (Instant Cache-First Architecture)

import { api, showToast } from './api.js';
import { FALLBACK_ITINERARIES } from './itineraries-data.js';
import { escapeHtml, safeUrl } from './utils.js';

let allPlans = [...FALLBACK_ITINERARIES];
let selectedDays = 3; // Default to 3 days
let selectedTier = 'mid'; // 'budget', 'mid', 'luxury'
let groupSize = 2; // Default couple (2 persons)

document.addEventListener('DOMContentLoaded', () => {
  readInitialDays();
  renderPlanTabs();
  initBudgetControls();
  initUtilityButtons();

  // Instant 0ms render from verified local itineraries!
  renderCurrentPlan();

  // Non-blocking background sync with live backend
  syncItinerariesWithBackend();
});

function readInitialDays() {
  const params = new URLSearchParams(window.location.search);
  const dayParam = parseInt(params.get('days'), 10);
  if ([2, 3, 4, 5].includes(dayParam)) {
    selectedDays = dayParam;
  }
}

async function syncItinerariesWithBackend() {
  try {
    const res = await api.get('/itineraries');
    const serverPlans = res?.data || [];
    if (Array.isArray(serverPlans) && serverPlans.length > 0) {
      allPlans = serverPlans;
      renderPlanTabs();
      renderCurrentPlan();
    }
  } catch (err) {
    console.debug('Itineraries backend sync skipped, verified fallback active.');
  }
}

function renderPlanTabs() {
  const tabsContainer = document.getElementById('itinerary-tabs');
  if (!tabsContainer) return;

  const tabConfigs = [
    { days: 2, label: '2 Days Weekend', icon: '⚡' },
    { days: 3, label: '3 Days Classic', icon: '🌊' },
    { days: 4, label: '4 Days Coast & Araku', icon: '⛰️' },
    { days: 5, label: '5 Days Grand Expedition', icon: '🌟' }
  ];

  tabsContainer.innerHTML = tabConfigs.map(tab => `
    <button type="button" class="itinerary-tab-btn ${tab.days === selectedDays ? 'active' : ''}" data-days="${tab.days}">
      <span style="font-size:1.2rem;">${tab.icon}</span>
      <span>${tab.label}</span>
    </button>
  `).join('');

  tabsContainer.querySelectorAll('.itinerary-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const days = parseInt(btn.dataset.days, 10);
      if (days !== selectedDays) {
        selectedDays = days;
        tabsContainer.querySelectorAll('.itinerary-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const newUrl = `${window.location.pathname}?days=${days}`;
        window.history.replaceState({}, '', newUrl);
        renderCurrentPlan();
      }
    });
  });
}

function initBudgetControls() {
  document.querySelectorAll('.tier-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tier-toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedTier = btn.dataset.tier;
      updateBudgetDisplay();
    });
  });

  document.querySelectorAll('.group-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.group-size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      groupSize = parseInt(btn.dataset.size, 10);
      const customInput = document.getElementById('custom-group-size-input');
      if (customInput) customInput.value = String(groupSize);
      updateBudgetDisplay();
    });
  });

  const customInput = document.getElementById('custom-group-size-input');
  if (customInput) {
    customInput.addEventListener('input', () => {
      const val = parseInt(customInput.value, 10);
      if (!Number.isNaN(val) && val >= 1 && val <= 20) {
        groupSize = val;
        document.querySelectorAll('.group-size-btn').forEach(b => {
          b.classList.toggle('active', parseInt(b.dataset.size, 10) === val);
        });
        updateBudgetDisplay();
      }
    });
  }
}

function initUtilityButtons() {
  document.getElementById('print-itinerary-btn')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('share-itinerary-btn')?.addEventListener('click', async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?days=${selectedDays}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${selectedDays}-Day Visakhapatnam Itinerary`,
          text: `Check out this ${selectedDays}-day Visakha Tourism travel plan!`,
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Itinerary link copied to clipboard!', 'success');
      }
    } catch (e) {}
  });
}

function renderCurrentPlan() {
  const plan = allPlans.find(p => p.days === selectedDays) || allPlans[0];
  if (!plan) return;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text || '';
  };

  setText('plan-title', plan.title);
  setText('plan-tagline', plan.tagline);
  setText('plan-overview', plan.overview);
  setText('plan-audience', plan.targetAudience);

  const transitTipsContainer = document.getElementById('transit-tips-container');
  if (transitTipsContainer && plan.transitSummary) {
    setText('primary-transport-recommendation', plan.transitSummary.primaryTransportRecommendation);
    transitTipsContainer.innerHTML = (plan.transitSummary.travelTips || [])
      .map(tip => `<li style="margin-bottom:6px;">✓ ${escapeHtml(tip)}</li>`)
      .join('');
  }

  updateBudgetDisplay();
  renderDayTimeline(plan.dayPlans || []);
}

function updateBudgetDisplay() {
  const plan = allPlans.find(p => p.days === selectedDays) || allPlans[0];
  if (!plan || !plan.budget) return;

  let tierData = plan.budget.midRangeTier;
  if (selectedTier === 'budget') tierData = plan.budget.budgetTier;
  else if (selectedTier === 'luxury') tierData = plan.budget.luxuryTier;

  const perPerson = tierData.totalPerPerson;
  const totalCost = perPerson * groupSize;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('budget-total-cost', `₹${totalCost.toLocaleString('en-IN')}`);
  setText('budget-per-person', `(Approx. ₹${perPerson.toLocaleString('en-IN')} per person for ${groupSize} ${groupSize === 1 ? 'traveler' : 'travelers'})`);
  setText('cost-stay', `₹${(tierData.stayCost * groupSize).toLocaleString('en-IN')}`);
  setText('cost-transport', `₹${(tierData.transportCost * groupSize).toLocaleString('en-IN')}`);
  setText('cost-food', `₹${(tierData.foodCost * groupSize).toLocaleString('en-IN')}`);
  setText('cost-activities', `₹${(tierData.ticketsAndActivities * groupSize).toLocaleString('en-IN')}`);
  setText('desc-stay', tierData.stayDescription);
  setText('desc-transport', tierData.transportDescription);
}

function renderDayTimeline(dayPlans) {
  const timelineContainer = document.getElementById('day-plans-timeline');
  if (!timelineContainer) return;

  timelineContainer.innerHTML = dayPlans.map(day => `
    <div class="day-plan-card">
      <div class="day-plan-header">
        <div class="day-badge">DAY ${escapeHtml(day.dayNumber)}</div>
        <div style="flex:1;">
          <h3 class="day-title">${escapeHtml(day.title)}</h3>
          <div class="day-zone">🗺️ <strong>Geographic Corridor:</strong> ${escapeHtml(day.geographicZone)}</div>
        </div>
      </div>

      <p class="day-route-desc">${escapeHtml(day.routeDescription)}</p>

      <div class="stops-list">
        <h4 style="font-size:0.92rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--text-muted); margin-bottom:14px;">
          Sequential Visiting Order (Minimizes Driving Time)
        </h4>

        ${(day.stops || []).map(stop => `
          <div class="stop-item">
            <div class="stop-number">${escapeHtml(stop.sequence)}</div>
            <div class="stop-body">
              <div class="stop-top-bar">
                <a href="/destination-details.html?slug=${encodeURIComponent(stop.slug)}" class="stop-name" target="_blank" rel="noopener noreferrer">${escapeHtml(stop.placeName)}</a>
                <span class="stop-time">⏱️ ${escapeHtml(stop.timeSlot)} (${escapeHtml(stop.duration)})</span>
              </div>
              <div class="stop-highlight">${escapeHtml(stop.highlight)}</div>
              <div class="stop-geo-note">
                <span style="color:var(--primary);font-weight:700;">Geographic Strategy:</span> ${escapeHtml(stop.geographicOrderNote)}
              </div>
              <div style="margin-top:8px;">
                <a href="${safeUrl(stop.directionsUrl)}" target="_blank" rel="noopener noreferrer" class="card-directions-btn" style="font-size:0.78rem;padding:4px 10px;">
                  🗺️ Google Maps Navigation
                </a>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="day-transit-card">
        <div style="font-weight:700; color:var(--primary-dark); margin-bottom:6px; display:flex; align-items:center; gap:8px;">
          <span>🚗</span> Best Way to Travel This Day:
        </div>
        <div style="font-size:0.95rem; font-weight:600; color:var(--text-main); margin-bottom:4px;">
          ${escapeHtml(day.transitAdvice?.recommendedMode)}
        </div>
        <p style="font-size:0.88rem; color:var(--text-muted); line-height:1.5; margin-bottom:8px;">
          ${escapeHtml(day.transitAdvice?.routeDirections)}
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:16px; font-size:0.85rem; border-top:1px solid var(--border-color); padding-top:8px;">
          <span style="color:var(--primary);"><strong>Est. Day Transit Cost:</strong> ${escapeHtml(day.transitAdvice?.estimatedTransitCost)}</span>
          <span style="color:var(--secondary);"><strong>Pro Tip:</strong> ${escapeHtml(day.transitAdvice?.proTip)}</span>
        </div>
      </div>

      <div class="day-food-box">
        🍽️ <strong>Cuisine & Dining Recommendation:</strong> ${escapeHtml(day.foodRecommendations)}
      </div>
    </div>
  `).join('');
}
