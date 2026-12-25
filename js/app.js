// Saphaya Sri Lanka — App Router & Shell Controller

import { SaphayaStore } from './store.js';
import { renderBrandMark, icon, buildWhatsAppUrl, escapeHtml } from './icons.js';
import { openBookingModal, closeModal } from './booking.js';
import {
  renderHome,
  renderTours,
  renderTourDetail,
  renderTransfers,
  renderGallery,
  renderReviews,
  renderAbout,
  renderContact,
  clearViewTimers
} from './views.js';
import { renderAdminView } from './admin.js';

const NAV_ITEMS = [
  { route: 'tours', label: 'Tours' },
  { route: 'transfers', label: 'Transfers' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'reviews', label: 'Reviews' },
  { route: 'about', label: 'About' },
  { route: 'contact', label: 'Contact' }
];

function getRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { name: 'home', param: null };
  const [name, ...rest] = raw.split('/');
  return { name: name || 'home', param: rest.join('/') || null };
}

let headerSolidOverride = null;
let pendingAmbientStart = null;
let ambientMuted = localStorage.getItem('saphaya_ambient_muted') === 'true';
let ambientFadeTimer = null;
let ambientFadeInterval = null;

function syncHomeAmbient(routeName) {
  const audio = document.getElementById('homeAmbientAudio');
  if (!audio) return;
  audio.muted = ambientMuted;

  if (pendingAmbientStart) {
    window.removeEventListener('pointerdown', pendingAmbientStart);
    window.removeEventListener('keydown', pendingAmbientStart);
    pendingAmbientStart = null;
  }

  if (routeName === 'admin') {
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 1;
    clearTimeout(ambientFadeTimer);
    clearInterval(ambientFadeInterval);
    ambientFadeTimer = null;
    ambientFadeInterval = null;
    return;
  }

  const start = () => {
    audio.play().then(() => {
      if (ambientFadeTimer || ambientFadeInterval) return;
      audio.volume = 1;
      ambientFadeTimer = window.setTimeout(() => {
        ambientFadeTimer = null;
        const fadeStarted = Date.now();
        const fadeDuration = 2000;
        ambientFadeInterval = window.setInterval(() => {
          const progress = Math.min(1, (Date.now() - fadeStarted) / fadeDuration);
          audio.volume = 1 - progress;
          if (progress >= 1) {
            clearInterval(ambientFadeInterval);
            ambientFadeInterval = null;
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 1;
          }
        }, 50);
      }, 10000);
    }).catch(() => {});
  };
  start();
  pendingAmbientStart = () => {
    start();
    window.removeEventListener('pointerdown', pendingAmbientStart);
    window.removeEventListener('keydown', pendingAmbientStart);
    pendingAmbientStart = null;
  };
  window.addEventListener('pointerdown', pendingAmbientStart, { once: true });
  window.addEventListener('keydown', pendingAmbientStart, { once: true });
}

function renderShell(routeName) {
  const s = SaphayaStore.getSettings();
  const header = document.getElementById('siteHeader');
  const footer = document.getElementById('siteFooter');
  const waFab = document.getElementById('whatsappFab');
  const shouldSolid =
    routeName === 'admin' ||
    (headerSolidOverride !== null ? headerSolidOverride : window.scrollY > 40);

  header.classList.toggle('is-solid', shouldSolid);
  header.classList.toggle('is-home', routeName === 'home');
  const logoVariant = header.classList.contains('is-solid') ? 'dark' : 'light';

  header.innerHTML = `
    <div class="site-header__inner">
      <a href="#home" aria-label="${escapeHtml(s.brandName)} Home">
        ${renderBrandMark(logoVariant, true, s.brandName, s.subtitle)}
      </a>
      <nav class="site-nav" aria-label="Primary">
        ${NAV_ITEMS.map((item) => {
          const active = routeName === item.route || (item.route === 'tours' && routeName === 'tour');
          return `<a href="#${item.route}" class="${active ? 'is-active' : ''}">${item.label}</a>`;
        }).join('')}
      </nav>
      <div class="header-actions">
        <button type="button" class="header-sound-toggle" id="hdrSoundBtn" aria-label="${ambientMuted ? 'Unmute sound' : 'Mute sound'}" aria-pressed="${ambientMuted}" title="${ambientMuted ? 'Unmute sound' : 'Mute sound'}">${icon(ambientMuted ? 'volume-x' : 'volume', 19)}</button>
        <button type="button" class="btn ${header.classList.contains('is-solid') ? 'btn--primary' : 'btn--outline-light'} btn--sm btn--desktop" id="hdrBookBtn">Book Now</button>
        <button type="button" class="nav-toggle" id="navToggle" aria-label="Open menu">${icon('menu', 20)}</button>
      </div>
    </div>
  `;

  document.getElementById('hdrBookBtn').addEventListener('click', () => openBookingModal({ type: 'tour' }));
  document.getElementById('hdrSoundBtn').addEventListener('click', () => {
    ambientMuted = !ambientMuted;
    localStorage.setItem('saphaya_ambient_muted', String(ambientMuted));
    const audio = document.getElementById('homeAmbientAudio');
    if (audio) {
      audio.muted = ambientMuted;
      if (!ambientMuted && getRoute().name !== 'admin') {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 1;
        clearTimeout(ambientFadeTimer);
        clearInterval(ambientFadeInterval);
        ambientFadeTimer = null;
        ambientFadeInterval = null;
        syncHomeAmbient(getRoute().name);
      }
    }
    const button = document.getElementById('hdrSoundBtn');
    const label = ambientMuted ? 'Unmute sound' : 'Mute sound';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.setAttribute('aria-pressed', String(ambientMuted));
    button.innerHTML = icon(ambientMuted ? 'volume-x' : 'volume', 19);
  });
  document.getElementById('navToggle').addEventListener('click', openMobileDrawer);

  footer.style.display = routeName === 'admin' ? 'none' : 'block';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="#home">${renderBrandMark('light', true, s.brandName, s.subtitle)}</a>
          <p class="footer-bio">
            Private chauffeur-guided Sri Lanka itineraries, fixed-rate airport transfers, and tailor-made island escapes hosted personally by ${escapeHtml(s.ownerName)}.
          </p>
        </div>
        <div>
          <h3 class="footer-heading">Explore</h3>
          <ul class="footer-links">
            <li><a href="#tours">Tour Packages</a></li>
            <li><a href="#transfers">Airport Transfers</a></li>
            <li><a href="#gallery">Photo &amp; Video Gallery</a></li>
            <li><a href="#reviews">Traveler Reviews</a></li>
          </ul>
        </div>
        <div>
          <h3 class="footer-heading">Company</h3>
          <ul class="footer-links">
            <li><a href="#about">About Saphaya</a></li>
            <li><a href="#contact">Custom Trip Quote</a></li>
            <li><a href="#admin">Admin Studio</a></li>
          </ul>
        </div>
        <div>
          <h3 class="footer-heading">Direct Desk</h3>
          <ul class="footer-links">
            <li><a href="tel:${escapeHtml(s.phone)}">${escapeHtml(s.phoneDisplay)}</a></li>
            <li><a href="mailto:${escapeHtml(s.email)}">${escapeHtml(s.email)}</a></li>
            <li>${escapeHtml(s.location)}</li>
            <li>${escapeHtml(s.hours)}</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${escapeHtml(s.brandName)} ${escapeHtml(s.subtitle)}. All rights reserved.</span>
        <a href="#admin" style="color:var(--brass-500);">Admin Panel</a>
      </div>
    </div>
  `;

  if (waFab) {
    waFab.style.display = routeName === 'admin' ? 'none' : 'inline-flex';
    waFab.href = buildWhatsAppUrl(
      s.whatsappNumber,
      'Hello Saphaya Sri Lanka! I would like help planning my trip.'
    );
    waFab.title = 'Chat on WhatsApp';
    waFab.innerHTML = icon('whatsapp', 20);
  }
}

function openMobileDrawer() {
  const s = SaphayaStore.getSettings();
  const routeName = getRoute().name;
  const drawer = document.getElementById('mobileDrawer');
  drawer.innerHTML = `
    <div class="mobile-drawer__backdrop" data-close-drawer></div>
    <div class="mobile-drawer__panel">
      <div>
        <div class="mobile-drawer__head">
          ${renderBrandMark('dark', true, s.brandName, s.subtitle)}
          <button type="button" class="modal-close" data-close-drawer aria-label="Close menu">${icon('x', 18)}</button>
        </div>
        <nav class="mobile-drawer__links">
          <a href="#home" class="${routeName === 'home' ? 'is-active' : ''}" data-close-drawer>Home</a>
          ${NAV_ITEMS.map(
            (i) =>
              `<a href="#${i.route}" class="${routeName === i.route ? 'is-active' : ''}" data-close-drawer>${i.label}</a>`
          ).join('')}
          <a href="#admin" data-close-drawer>Admin Studio</a>
        </nav>
      </div>
      <div class="mobile-drawer__foot">
        <button type="button" class="btn btn--primary btn--block" id="drawerBookBtn">Book Online</button>
        <a href="${buildWhatsAppUrl(s.whatsappNumber, 'Hello Saphaya Sri Lanka!')}" target="_blank" rel="noopener" class="btn btn--outline btn--block">${icon('whatsapp', 15)} WhatsApp Host</a>
      </div>
    </div>
  `;
  drawer.classList.add('is-open');
  drawer.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', () => drawer.classList.remove('is-open'));
  });
  document.getElementById('drawerBookBtn').addEventListener('click', () => {
    drawer.classList.remove('is-open');
    openBookingModal({ type: 'tour' });
  });
}

function syncHeaderScroll() {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const routeName = getRoute().name;
  const shouldSolid =
    routeName === 'admin' ||
    (headerSolidOverride !== null ? headerSolidOverride : window.scrollY > 40);
  const wasSolid = header.classList.contains('is-solid');
  if (wasSolid !== shouldSolid) {
    renderShell(routeName);
  }
}

function navigate() {
  const { name, param } = getRoute();
  syncHomeAmbient(name);
  const app = document.getElementById('app');
  headerSolidOverride = null;
  closeModal();
  clearViewTimers();
  renderShell(name);

  switch (name) {
    case 'tours':
      renderTours(app);
      break;
    case 'tour':
      renderTourDetail(app, param);
      break;
    case 'transfers':
      renderTransfers(app);
      break;
    case 'gallery':
      renderGallery(app);
      break;
    case 'reviews':
      renderReviews(app);
      break;
    case 'about':
      renderAbout(app);
      break;
    case 'contact':
      renderContact(app);
      break;
    case 'admin':
      renderAdminView(app);
      break;
    default:
      renderHome(app);
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', navigate);
window.addEventListener('scroll', syncHeaderScroll, { passive: true });
window.addEventListener('saphaya:header', (e) => {
  const next = e.detail?.solid ?? null;
  if (headerSolidOverride === next) return;
  headerSolidOverride = next;
  syncHeaderScroll();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    document.getElementById('mobileDrawer')?.classList.remove('is-open');
  }
});

// Keep header/footer synced when settings change in Admin
SaphayaStore.subscribe(() => {
  const { name } = getRoute();
  renderShell(name);
});

document.addEventListener('DOMContentLoaded', navigate);
