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
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  const qIdx = rawHash.indexOf('?');
  const path = qIdx >= 0 ? rawHash.slice(0, qIdx) : rawHash;
  const queryStr = qIdx >= 0 ? rawHash.slice(qIdx + 1) : '';
  const query = new URLSearchParams(queryStr);
  if (!path) return { name: 'home', param: null, query };
  const [name, ...rest] = path.split('/');
  return { name: name || 'home', param: rest.join('/') || null, query };
}

let headerSolidOverride = null;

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
      <a href="#home" data-reset-atlas aria-label="${escapeHtml(s.brandName)} Home">
        ${renderBrandMark(logoVariant, true, s.brandName, s.subtitle)}
      </a>
      <nav class="site-nav" aria-label="Primary">
        ${NAV_ITEMS.map((item) => {
          const active = routeName === item.route || (item.route === 'tours' && routeName === 'tour');
          return `<a href="#${item.route}" class="${active ? 'is-active' : ''}">${item.label}</a>`;
        }).join('')}
      </nav>
      <div class="header-actions">
        <button type="button" class="btn ${header.classList.contains('is-solid') ? 'btn--primary' : 'btn--outline-light'} btn--sm btn--desktop" id="hdrBookBtn">Book Now</button>
        <button type="button" class="nav-toggle" id="navToggle" aria-label="Open menu">${icon('menu', 20)}</button>
      </div>
    </div>
  `;

  document.getElementById('hdrBookBtn').addEventListener('click', () => openBookingModal({ type: 'tour' }));
  document.getElementById('navToggle').addEventListener('click', openMobileDrawer);

  footer.style.display = routeName === 'admin' ? 'none' : 'block';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="#home" data-reset-atlas aria-label="${escapeHtml(s.brandName)} Home">${renderBrandMark('light', true, s.brandName, s.subtitle)}</a>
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
        <span class="footer-credit">
          <span>Designed &amp; Developed by</span>
          <img src="assets/ceylonforce-logo.png" alt="Ceylonforce" class="footer-credit__logo" loading="lazy" decoding="async" />
        </span>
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
          <a href="#home" data-reset-atlas data-close-drawer aria-label="${escapeHtml(s.brandName)} Home">
            ${renderBrandMark('dark', true, s.brandName, s.subtitle)}
          </a>
          <button type="button" class="modal-close" data-close-drawer aria-label="Close menu">${icon('x', 18)}</button>
        </div>
        <nav class="mobile-drawer__links">
          <a href="#home" data-reset-atlas class="${routeName === 'home' ? 'is-active' : ''}" data-close-drawer>Home</a>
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
  const { name, param, query } = getRoute();
  const app = document.getElementById('app');
  headerSolidOverride = null;
  closeModal();
  clearViewTimers();
  renderShell(name);

  if (name !== 'home' && name !== 'tour') {
    try { sessionStorage.removeItem('saphaya_atlas_return'); } catch {}
  }

  let handledScroll = false;

  switch (name) {
    case 'tours':
      renderTours(app);
      break;
    case 'tour':
      renderTourDetail(app, param, query);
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
      handledScroll = !!renderHome(app, query);
  }

  if (!handledScroll) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

window.addEventListener('hashchange', navigate);
document.addEventListener('click', (e) => {
  const link = e.target.closest?.('[data-reset-atlas]');
  if (!link) return;
  try { sessionStorage.removeItem('saphaya_atlas_return'); } catch {}
  if (getRoute().name === 'home') {
    e.preventDefault();
    if (window.location.hash !== '#home') {
      history.replaceState(null, '', '#home');
    }
    navigate();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});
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

function dismissPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader || loader.dataset.dismissed === 'true') return;
  loader.dataset.dismissed = 'true';
  loader.classList.add('is-leaving');
  document.body.classList.remove('is-loading');
  window.setTimeout(() => {
    loader.remove();
  }, 760);
}

function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) {
    document.body.classList.remove('is-loading');
    return;
  }

  const minDisplayMs = 1350;
  const maxWaitMs = 3800;
  const startedAt = performance.now();

  const waitForLoad = new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve();
    } else {
      window.addEventListener('load', resolve, { once: true });
    }
  });

  const waitForFonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const waitMinTime = new Promise((resolve) => {
    const elapsed = performance.now() - startedAt;
    window.setTimeout(resolve, Math.max(0, minDisplayMs - elapsed));
  });

  const fallbackTimer = window.setTimeout(dismissPageLoader, maxWaitMs);

  Promise.all([waitForLoad, waitForFonts, waitMinTime]).then(() => {
    window.clearTimeout(fallbackTimer);
    dismissPageLoader();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  navigate();
  initPageLoader();
});
