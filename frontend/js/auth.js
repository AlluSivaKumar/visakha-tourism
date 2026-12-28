// Static Site Navigation Helper (No User/Admin Login UI)

document.addEventListener('DOMContentLoaded', () => {
  const navActions = document.querySelector('.nav-actions');
  if (navActions) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    navActions.innerHTML = `
      <button class="theme-toggle-btn" id="nav-theme-toggle-btn" type="button" aria-label="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}" title="${isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}">
        <span class="theme-icon">${isDark ? '&#x2600;&#xFE0F;' : '&#x1F319;'}</span>
      </button>
    `;
  }

  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }
});
