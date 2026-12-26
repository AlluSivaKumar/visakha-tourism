# Visakha Tourism (`visakhatourism.in`)

A full-stack travel guide for **Visakhapatnam (Vizag)**, Bheemunipatnam, Araku Valley, Borra Caves, and the Eastern Ghats — built with **Java 21 + Spring Boot 3.3.4 + MySQL 8.0 + Flyway** on the backend and fast, cache-first **Vanilla HTML5/CSS3/ES6 JS** on the frontend.

---

## Key Features

### Public Website (`frontend/`)
- **Instant Cache-First Experience**: Homepage, 55+ destinations catalog, destination details, and 2–5 day itineraries render immediately in 0 ms from verified local fallbacks and silently sync with the backend API when available.
- **Interactive Leaflet Maps (No API Key Required)**: Switch between Grid View and interactive OpenStreetMap View on `destinations.html`, plus an embedded GPS mini-map on every destination page.
- **Saved Favorites & Personal Trip Notes**: Bookmark destinations (heart button) with a dedicated **Saved** filter and jot down private per-place trip notes stored locally in the browser (`localStorage`).
- **Smart Itinerary & Budget Planner (`itineraries.html`)**: Linear geographically sequenced 2, 3, 4, and 5-day routes with budget/mid-range/luxury tiers, custom group size (1–20 travelers), shareable link, and print/PDF stylesheet.
- **Editorial Travel Guides (`guides.html`)**: Original local articles covering the Vistadome train, best seasons, coastal food & bamboo chicken, transport tips, safety checklist, and hidden gems.
- **Dark / Light Mode**: Instant theme bootstrapping with persistent preference and OS-preference fallback.
- **Monetization & AdSense Readiness**: Configurable AdSense loader (`js/ads.js`), cookie consent banner, `?adPreview=1` placement preview mode, `ads.txt`, `robots.txt`, `sitemap.xml`, and full trust/policy pages (`about.html`, `contact.html`, `privacy-policy.html`, `terms.html`).

### Admin Portal (`frontend/admin-*.html` + `/api/admin/**`)
- Role-protected (`ROLE_ADMIN`) JWT dashboard with live metrics, destination CRUD, publish status toggles, and photo uploads/URL management.
- Public traveler signup/OTP pages have been redirected away so the public site remains frictionless while keeping admin authentication locked down.

---

## Project Structure

```text
visakha-tourism/
├── backend/                  # Spring Boot 3.3.4 API (Java 21, MySQL, Flyway)
│   └── src/main/
│       ├── java/com/visakhatourism/
│       └── resources/        # application.yml & db/migration/ (V1, V2)
├── frontend/                 # Static frontend deployed on Netlify
│   ├── index.html
│   ├── destinations.html     # Grid + Interactive Leaflet Map + Saved Filter
│   ├── destination-details.html
│   ├── itineraries.html      # 2–5 Day Plans + Custom Budget Calculator + Print
│   ├── guides.html           # Original Vizag & Araku Travel Guides
│   ├── about.html
│   ├── contact.html
│   ├── privacy-policy.html   # AdSense & Cookie Disclosure
│   ├── terms.html            # Terms & Travel Disclaimer
│   ├── ads.txt               # Google AdSense template
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── css/                  # Coastal design system + Dark mode + Print styles
│   └── js/                   # site-config.js, ads.js, utils.js, data fallbacks
├── Dockerfile                # Multi-stage non-root JRE 21 backend image
├── netlify.toml              # Netlify publish config, security headers & API proxy
├── render.yaml               # Render deployment blueprint (env var names only)
└── .env.example              # Environment variable template (no real secrets)
```

---

## Google AdSense Monetization Setup

This website is engineered to be **Google AdSense-ready** without showing broken blank boxes before approval.

1. **Build steady real content & traffic** (verify your domain in Google Search Console and submit `https://visakhatourism.in/sitemap.xml`).
2. **Preview ad placements locally** by appending `?adPreview=1` to any page (for example, `https://visakhatourism.in/destinations.html?adPreview=1`).
3. **Apply for Google AdSense** at [https://www.google.com/adsense/](https://www.google.com/adsense/) using your live custom domain `https://visakhatourism.in`.
4. **Add your real Publisher ID** (after approval):
   - Edit `frontend/js/site-config.js` and set `adsenseClientId: 'ca-pub-XXXXXXXXXXXXXXXX'`.
   - Optionally create responsive display ad units and paste their slot IDs into `adsenseSlots`.
   - Uncomment and update `frontend/ads.txt` with `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`.
5. **Redeploy to Netlify** — ads will load automatically **only** on public pages (never on `admin-*.html`) and respecting each visitor's cookie consent choice.

> **Important Note**: Never click your own ads, avoid placing deceptive ads near navigation/download buttons, and rotate any previously exposed API/mail/admin credentials immediately.

---

## Security & Environment Configuration

All sensitive credentials have been removed from source code defaults. Copy `.env.example` to your local environment (or configure them in Render / your host):

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Yes | MySQL 8.0 connection credentials |
| `JWT_SECRET` | Yes (prod) | Strong random secret (≥ 32 bytes / 64 hex chars) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Bootstrap | Initial `ROLE_ADMIN` account creation (min 12 chars password) |
| `CORS_ALLOWED_ORIGINS` | Yes | Comma-separated origins (no `*` wildcard) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `MAIL_SENDER` | Optional | Gmail/SMTP App Password for OTP emails |
| `OTP_LOG_FALLBACK` | Optional | Keep `false` in production so OTPs are never logged |

### Security Hardening Summary
- Removed plaintext DB, Gmail SMTP App Password, JWT secret, and admin password defaults from `application.yml`, `MailConfig.java`, `EmailService.java`, `DataInitializer.java`, and `.env.example`.
- Disabled the unverified `/api/auth/google` endpoint (which previously allowed issuing JWTs from any unverified email string).
- Restricted `/api/auth/test-email` to `ROLE_ADMIN`.
- Replaced CORS wildcard `"*"` with explicit origin allowlists and changed fallback security rule from `.anyRequest().permitAll()` to `.anyRequest().authenticated()`.
- Added URL scheme validation & path-traversal checks in `PhotoService.java`, XSS escaping (`escapeHtml` / `safeUrl`) across frontend renderers, and Netlify HTTP security headers.

> **Action required on your accounts**: Because credentials were previously committed in plain text, please **rotate** your MySQL password, Gmail App Password, JWT secret, and admin password immediately!

---

## Running Locally

### Backend
```bash
# Set DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, ADMIN_PASSWORD in your environment
mvn -f backend/pom.xml spring-boot:run
```
API & static files serve at `http://localhost:8080/`.

### Frontend Only (Static Preview)
Because all public pages include instant local fallbacks, you can preview `frontend/` with any static server (e.g. VS Code Live Server or `python -m http.server 5500 -d frontend`).

### Production Build & Tests
```bash
mvn -f backend/pom.xml test
mvn -f backend/pom.xml clean package -DskipTests
```
Note: On Render, local `./uploads` storage is ephemeral across container restarts — mount a persistent disk or move uploads to object storage (Cloudinary / S3) for long-term persistence.
