// Visakha Tourism Auth Helper (Dual Login: Public User + Separate Admin Portal)

import { api, showToast } from './api.js';
import { escapeHtml } from './utils.js';
import './analytics.js';

export function getToken() {
  return localStorage.getItem('vt_token');
}

export function getUser() {
  try {
    const user = localStorage.getItem('vt_user');
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
}

export function isLoggedIn() {
  return !!getToken() && !!getUser();
}

export function isAdmin() {
  const user = getUser();
  return !!getToken() && user && user.role === 'ROLE_ADMIN';
}

export function isRegularUser() {
  const user = getUser();
  return !!getToken() && user && user.role === 'ROLE_USER';
}

export function setSession(token, user) {
  localStorage.setItem('vt_token', token);
  localStorage.setItem('vt_user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('vt_token');
  localStorage.removeItem('vt_user');
}

export async function logout(redirectTo = '/index.html') {
  try {
    await api.post('/auth/logout', {});
  } catch (err) {
    // Ignore error on logout
  } finally {
    clearSession();
    showToast('Signed out successfully', 'info');
    setTimeout(() => {
      window.location.href = redirectTo;
    }, 450);
  }
}

export function requireUser(returnTo = null) {
  if (!isLoggedIn()) {
    const target = returnTo || `${window.location.pathname}${window.location.search}`;
    window.location.href = `/login.html?redirect=${encodeURIComponent(target)}`;
    return false;
  }
  return true;
}

export function requireAdmin() {
  if (!isAdmin()) {
    window.location.href = '/admin-login.html';
    return false;
  }
  return true;
}

export function getSafeRedirect(fallback = '/profile.html') {
  const params = new URLSearchParams(window.location.search);
  const redir = params.get('redirect');
  if (redir && redir.startsWith('/') && !redir.startsWith('//')) {
    return redir;
  }
  return fallback;
}

export function updateNavAuth() {
  const navActions = document.querySelector('.nav-actions');
  if (!navActions) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const themeToggleHtml = `
    <button class="theme-toggle-btn" id="nav-theme-toggle-btn" type="button" aria-label="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}" title="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}">
      <span class="theme-icon">${isDark ? '&#x2600;&#xFE0F;' : '&#x1F319;'}</span>
    </button>
  `;

  if (isAdmin()) {
    navActions.innerHTML = `
      ${themeToggleHtml}
      <a href="/admin-dashboard.html" class="btn btn-sm btn-primary">⚙ Admin</a>
      <button id="nav-logout-btn" type="button" class="btn btn-sm btn-outline" style="color:var(--danger);">Sign Out</button>
    `;
    document.getElementById('nav-logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      logout('/index.html');
    });
  } else if (isLoggedIn()) {
    const user = getUser();
    const firstName = escapeHtml((user?.name || 'Account').split(' ')[0]);
    navActions.innerHTML = `
      ${themeToggleHtml}
      <a href="/profile.html" class="btn btn-sm btn-outline" title="My Profile & Bookings">👤 ${firstName}</a>
      <button id="nav-logout-btn" type="button" class="btn btn-sm btn-outline" style="color:var(--danger);">Sign Out</button>
    `;
    document.getElementById('nav-logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      logout('/index.html');
    });
  } else {
    navActions.innerHTML = `
      ${themeToggleHtml}
      <a href="/login.html" class="btn btn-sm btn-primary">Sign In</a>
      <a href="/admin-login.html" class="btn btn-sm btn-outline" title="Administrator Portal">Admin</a>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateNavAuth();

  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
});
