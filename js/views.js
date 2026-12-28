// Saphaya Sri Lanka — Storefront Page Views

import { SaphayaStore } from './store.js';
import { icon, renderStars, escapeHtml, formatUSD, buildWhatsAppUrl } from './icons.js';
import {
  openBookingModal,
  openQuoteModal,
  openGalleryLightbox,
  openWriteReviewModal,
  showToast
} from './booking.js';
import { renderAtlasMarkup, mountIslandAtlas } from './atlas.js';

let heroTimer = null;
let heroCleanup = null;
let atlasCleanup = null;

function stopHeroTimer() {
  if (heroTimer) {
    clearTimeout(heroTimer);
    heroTimer = null;
  }
}

export function clearViewTimers() {
  stopHeroTimer();
  if (heroCleanup) {
    heroCleanup();
    heroCleanup = null;
  }
  if (atlasCleanup) {
    atlasCleanup();
    atlasCleanup = null;
  }
}

function renderTourCard(tour) {
  return `
    <article class="tour-card">
      <a href="#tour/${escapeHtml(tour.slug)}" class="tour-card__media" aria-label="${escapeHtml(tour.title)}">
        <img src="${escapeHtml(tour.image)}" alt="${escapeHtml(tour.title)}" loading="lazy" />
        ${tour.badge ? `<span class="tour-card__badge">${escapeHtml(tour.badge)}</span>` : ''}
      </a>
      <div class="tour-card__body">
        <div class="tour-card__meta">
          <span>${escapeHtml(tour.duration)}</span>
          <span>${escapeHtml(tour.category)}</span>
        </div>
        <h3 class="tour-card__title">
          <a href="#tour/${escapeHtml(tour.slug)}">${escapeHtml(tour.title)}</a>
        </h3>
        <div class="tour-card__route">
          ${icon('map-pin', 14)}
          <span>${escapeHtml(tour.routeSummary)}</span>
        </div>
        <p class="tour-card__summary">${escapeHtml(tour.summary)}</p>
        <div class="tour-card__footer">
          <div class="price-block">
            <span class="price-block__label">From</span>
            <span class="price-block__amount">${formatUSD(tour.pricePerPerson)}</span>
            <span class="price-block__unit">/ guest</span>
          </div>
          <div class="tour-card__actions">
            <a href="#tour/${escapeHtml(tour.slug)}" class="btn btn--outline btn--sm">Details</a>
            <button type="button" class="btn btn--primary btn--sm" data-book-tour="${escapeHtml(tour.id)}">Book</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function bindTourCardButtons(container) {
  container.querySelectorAll('[data-book-tour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBookingModal({ type: 'tour', itemId: btn.dataset.bookTour });
    });
  });
}

function computeReviewStats(reviews) {
  const count = reviews.length;
  const avg = count ? reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / count : 0;
  const dist = [5, 4, 3, 2, 1].map((star) => {
    const n = reviews.filter((r) => Math.round(r.rating) === star).length;
    return { star, count: n, pct: count ? Math.round((n / count) * 100) : 0 };
  });
  return { count, avg: avg.toFixed(1), dist };
}

/* =========================================================================
   HOME VIEW
   ========================================================================= */
export function renderHome(root, query = null) {
  clearViewTimers();
  const data = SaphayaStore.get();
  const s = data.settings;
  const slides = data.heroSlides;
  const publishedReviews = SaphayaStore.getReviews(true);
  const reviewStats = computeReviewStats(publishedReviews);
  const featuredReviews = publishedReviews.slice(0, 3);
  void featuredReviews;

  let initialAct = 0;
  let initialRouteId = null;
  let initialPlaceId = null;
  let storedReturn = null;
  try {
    const raw = sessionStorage.getItem('saphaya_atlas_return');
    if (raw) storedReturn = JSON.parse(raw);
    sessionStorage.removeItem('saphaya_atlas_return');
  } catch {}

  const queryAct = query?.get('act');
  if (queryAct !== null && queryAct !== '' && Number.isFinite(Number(queryAct))) {
    initialAct = Number(queryAct);
    initialRouteId = query.get('route') || null;
    initialPlaceId = query.get('place') || null;
  } else if (storedReturn && Number.isFinite(Number(storedReturn.act))) {
    initialAct = Number(storedReturn.act);
    initialRouteId = storedReturn.routeId || null;
    initialPlaceId = storedReturn.placeId || null;
  }

  root.innerHTML = `
    <!-- 1. Unified 6-Act Opening: Hero → World Map → Sri Lanka Journeys → Heritage Gallery → Saphaya Promise → World Guest Voices -->
    <section class="opening-track" id="homeOpening" aria-label="Saphaya Sri Lanka showcase, interactive route map, heritage gallery, promise standards, and guest voices">
      <div class="opening-stage" id="openingStage">
        <div class="hero-cinema" id="heroWrap">
          <div class="hero-cinema__slides" id="heroSlides">
            ${slides
              .map((sl, idx) => {
                const mobileImg = sl.mobileImage || sl.image;
                const mobilePos = sl.mobilePosition || '50% 50%';
                const titleText = (sl.shortName || sl.region || '').toUpperCase();
                const titleY = sl.mobileTitleY || '32%';
                const titleSize = sl.mobileTitleSize || 'clamp(3.4rem, 19vw, 6rem)';
                const cutoutMarkup = sl.mobileCutout
                  ? `<picture class="hero-cinema__cutout-picture">
                      <source media="(max-width: 900px)" srcset="${escapeHtml(sl.mobileCutout)}" />
                      <img class="hero-cinema__cutout" style="--hero-mobile-pos: ${escapeHtml(mobilePos)};" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" aria-hidden="true" decoding="async" />
                    </picture>`
                  : '';
                const depthTitleMarkup = `<span class="hero-cinema__depth-title" aria-hidden="true" style="--hero-title-y: ${escapeHtml(titleY)}; --hero-title-size: ${escapeHtml(titleSize)};">${escapeHtml(titleText)}</span>`;
                return idx === 0
                  ? `<div class="hero-cinema__slide sigiriya-hero is-active" aria-label="Sigiriya Lion Rock">
                      <picture class="hero-cinema__picture">
                        <source media="(max-width: 900px)" srcset="${escapeHtml(mobileImg)}" />
                        <img class="sigiriya-hero__backdrop" style="--hero-mobile-pos: ${escapeHtml(mobilePos)};" src="${escapeHtml(sl.image)}" alt="Sigiriya Lion Rock rising above the central jungle" fetchpriority="high" decoding="async" />
                      </picture>
                      ${depthTitleMarkup}
                      ${cutoutMarkup}
                    </div>`
                  : `<div class="hero-cinema__slide destination-hero" aria-label="${escapeHtml(sl.title || sl.region)}">
                      <picture class="hero-cinema__picture">
                        <source media="(max-width: 900px)" srcset="${escapeHtml(mobileImg)}" />
                        <img class="destination-hero__backdrop" style="--hero-mobile-pos: ${escapeHtml(mobilePos)};" src="${escapeHtml(sl.image)}" alt="${escapeHtml(sl.title || sl.region)}" />
                      </picture>
                      ${depthTitleMarkup}
                      ${cutoutMarkup}
                    </div>`;
              })
              .join('')}
          </div>
          <div class="hero-cinema__top-scrim"></div>
          <div class="hero-cinema__bottom-scrim"></div>

          <div class="hero-cinema__overlay container">
            <div class="hero-cinema__main">
              <div class="hero-cinema__heading">
                <span class="hero-cinema__region" id="heroBadge">${escapeHtml(slides[0].region || slides[0].badge || '')}</span>
                <h1 class="hero-cinema__title" id="heroTitle">${escapeHtml(slides[0].title)}</h1>
                <p class="hero-cinema__subtitle" id="heroSubtitle">${escapeHtml(slides[0].highlight || '')}</p>
              </div>
              <div class="hero-cinema__cta">
                <a href="#tour/${escapeHtml(slides[0].tourSlug || '7-day-classic-ceylon')}" class="btn btn--brass" id="heroRouteLink">Explore This Route ${icon('arrow-right', 15)}</a>
              </div>
            </div>

            <div class="hero-cinema__bar">
              <div class="hero-pills" role="tablist" aria-label="Select Sri Lanka location">
                ${slides
                  .map(
                    (sl, idx) => `
                    <button type="button" class="hero-pill ${idx === 0 ? 'is-active' : ''}" data-hero-thumb="${idx}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-label="Show ${escapeHtml(sl.title)}">
                      <span class="hero-pill__name">${escapeHtml(sl.shortName || sl.region)}</span>
                      <span class="hero-pill__progress"></span>
                    </button>
                  `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>

        ${renderAtlasMarkup(data.tours, data.gallery, data.promisePillars, publishedReviews, reviewStats, initialRouteId)}
      </div>
    </section>

    <!-- 2. Tailor-Made CTA Band -->
    <section class="cta-band">
      <div class="cta-band__bg" style="background-image:url('images/backgrounds/customize-bg.jpg');"></div>
      <div class="cta-band__inner container">
        <div style="max-width:620px;">
          <span class="eyebrow eyebrow--light">Tailor-Made Planning</span>
          <h2 class="section-heading section-heading--light" style="margin:0.85rem 0 1rem;">Ready to design your <em>private</em> Sri Lanka route?</h2>
          <p style="color:rgba(247,243,236,0.84);line-height:1.7;">
            Share your dates and travel style with <strong>${escapeHtml(s.ownerName)}</strong>. We reply with a clear day-by-day route and transparent USD quote within hours.
          </p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.85rem;">
          <button type="button" class="btn btn--brass" id="ctaQuoteBtn">Request Free Quote</button>
          <a href="${buildWhatsAppUrl(s.whatsappNumber, 'Hello Saphaya Sri Lanka! I would love help planning a private Sri Lanka trip.')}" target="_blank" rel="noopener" class="btn btn--outline-light">
            ${icon('whatsapp', 15)} Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  `;

  // Full-bleed curved cinema hero + dynamic editorial spotlight logic
  let activeSlide = 0;
  const nSlides = slides.length;
  const stageImgs = root.querySelectorAll('.hero-cinema__slide');
  const pillBtns = root.querySelectorAll('[data-hero-thumb]');
  const badgeEl = document.getElementById('heroBadge');
  const counterEl = document.getElementById('heroCounter');
  const titleEl = document.getElementById('heroTitle');
  const subtitleEl = document.getElementById('heroSubtitle');
  const routeLinkEl = document.getElementById('heroRouteLink');
  const heroWrapEl = document.getElementById('heroWrap');

  function replayHeroCopy(el) {
    if (!el) return;
    el.classList.remove('hero-copy-enter');
    void el.offsetWidth;
    el.classList.add('hero-copy-enter');
  }

  function setHeroSlide(i) {
    activeSlide = ((i % nSlides) + nSlides) % nSlides;
    const cur = slides[activeSlide];
    heroWrapEl?.classList.toggle('is-sigiriya', activeSlide === 0);
    stageImgs.forEach((el, idx) => el.classList.toggle('is-active', idx === activeSlide));
    pillBtns.forEach((btn, idx) => {
      const active = idx === activeSlide;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        btn.classList.remove('is-active');
        void btn.offsetWidth;
        btn.classList.add('is-active');
      }
    });
    if (badgeEl) badgeEl.textContent = cur.region || cur.badge || '';
    if (counterEl) counterEl.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(nSlides).padStart(2, '0')}`;
    if (titleEl) titleEl.textContent = cur.title || cur.region;
    if (subtitleEl) subtitleEl.textContent = cur.highlight || '';
    if (routeLinkEl) routeLinkEl.href = `#tour/${cur.tourSlug || '7-day-classic-ceylon'}`;
    [badgeEl, titleEl, subtitleEl, routeLinkEl].forEach(replayHeroCopy);
  }

  function startHeroTimer() {
    stopHeroTimer();
    // The active progress bar's animation-end event advances the hero.
    heroTimer = null;
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setHeroSlide(Number(btn.dataset.heroThumb));
      startHeroTimer();
    });

    btn.querySelector('.hero-pill__progress')?.addEventListener('animationend', () => {
      if (btn.classList.contains('is-active')) {
        setHeroSlide(activeSlide + 1);
        startHeroTimer();
      }
    });
  });

  document.getElementById('heroPrev')?.addEventListener('click', () => setHeroSlide(activeSlide - 1));
  document.getElementById('heroNext')?.addEventListener('click', () => setHeroSlide(activeSlide + 1));

  if (heroWrapEl) {
    heroWrapEl.classList.toggle('is-sigiriya', activeSlide === 0);
    [badgeEl, titleEl, subtitleEl, routeLinkEl].forEach(replayHeroCopy);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let parallaxFrame = 0;
    let dragStartY = 0;
    let dragDelta = 0;
    let isDraggingHero = false;

    const applyParallaxVars = (scrollProgress = 0, dragProgress = 0) => {
      if (reducedMotion.matches) {
        heroWrapEl.style.setProperty('--hero-photo-y', '0px');
        heroWrapEl.style.setProperty('--hero-text-y', '0px');
        heroWrapEl.style.setProperty('--hero-copy-y', '0px');
        heroWrapEl.style.setProperty('--sigiriya-text-y', '0px');
        heroWrapEl.style.setProperty('--sigiriya-rock-y', '0px');
        heroWrapEl.style.setProperty('--sigiriya-backdrop-y', '0px');
        return;
      }
      const combined = Math.max(-1, Math.min(1, scrollProgress + dragProgress));
      // Backdrop & cutout stay locked to --hero-photo-y so edges never separate.
      heroWrapEl.style.setProperty('--hero-photo-y', `${(combined * -12).toFixed(2)}px`);
      heroWrapEl.style.setProperty('--hero-text-y', `${(combined * 36).toFixed(2)}px`);
      heroWrapEl.style.setProperty('--hero-copy-y', `${(combined * 14).toFixed(2)}px`);
      // Keep desktop Sigiriya variables synced.
      heroWrapEl.style.setProperty('--sigiriya-text-y', `${(scrollProgress * 18).toFixed(2)}px`);
      heroWrapEl.style.setProperty('--sigiriya-rock-y', `${(scrollProgress * -10).toFixed(2)}px`);
      heroWrapEl.style.setProperty('--sigiriya-backdrop-y', `${(scrollProgress * 7).toFixed(2)}px`);
    };

    const updateHeroParallax = () => {
      parallaxFrame = 0;
      const rect = heroWrapEl.getBoundingClientRect();
      const scrollProgress = Math.max(-1, Math.min(1, (-rect.top) / Math.max(1, window.innerHeight)));
      applyParallaxVars(scrollProgress, dragDelta);
    };

    const requestHeroParallax = () => {
      if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateHeroParallax);
    };

    const onHeroTouchStart = (e) => {
      if (reducedMotion.matches || e.touches.length !== 1) return;
      if (e.target && e.target.closest && e.target.closest('.hero-pills')) return;
      isDraggingHero = true;
      dragStartY = e.touches[0].clientY;
      heroWrapEl.classList.remove('is-parallax-settling');
    };

    const onHeroTouchMove = (e) => {
      if (!isDraggingHero || reducedMotion.matches || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - dragStartY;
      dragDelta = Math.max(-1, Math.min(1, -dy / 180));
      requestHeroParallax();
    };

    const onHeroTouchEnd = () => {
      if (!isDraggingHero) return;
      isDraggingHero = false;
      dragDelta = 0;
      heroWrapEl.classList.add('is-parallax-settling');
      requestHeroParallax();
    };

    window.addEventListener('scroll', requestHeroParallax, { passive: true });
    window.addEventListener('resize', requestHeroParallax);
    heroWrapEl.addEventListener('touchstart', onHeroTouchStart, { passive: true });
    heroWrapEl.addEventListener('touchmove', onHeroTouchMove, { passive: true });
    heroWrapEl.addEventListener('touchend', onHeroTouchEnd, { passive: true });
    heroWrapEl.addEventListener('touchcancel', onHeroTouchEnd, { passive: true });
    requestHeroParallax();

    heroCleanup = () => {
      if (parallaxFrame) {
        cancelAnimationFrame(parallaxFrame);
        parallaxFrame = 0;
      }
      window.removeEventListener('scroll', requestHeroParallax);
      window.removeEventListener('resize', requestHeroParallax);
      heroWrapEl.removeEventListener('touchstart', onHeroTouchStart);
      heroWrapEl.removeEventListener('touchmove', onHeroTouchMove);
      heroWrapEl.removeEventListener('touchend', onHeroTouchEnd);
      heroWrapEl.removeEventListener('touchcancel', onHeroTouchEnd);
    };
  }
  startHeroTimer();

  // Section CTA buttons
  document.getElementById('ctaQuoteBtn').addEventListener('click', () => openQuoteModal());

  atlasCleanup = mountIslandAtlas(root, data.tours, {
    gallery: data.gallery,
    reviews: publishedReviews,
    initialAct,
    initialRouteId,
    initialPlaceId,
    onActChange: (act) => {
      if (act === 0) {
        startHeroTimer();
      } else {
        stopHeroTimer();
      }
    }
  });

  return initialAct > 0;
}

/* =========================================================================
   TOURS CATALOGUE
   ========================================================================= */
export function renderTours(root) {
  clearViewTimers();
  const tours = SaphayaStore.getTours();
  const categories = ['All', ...new Set(tours.map((t) => t.category))];
  let selectedCat = 'All';

  function draw() {
    const filtered = selectedCat === 'All' ? tours : tours.filter((t) => t.category === selectedCat);
    root.innerHTML = `
      <section class="page-hero">
        <div class="page-hero__bg" style="background-image:url('images/destinations/sigiriya-panorama.jpg');"></div>
        <div class="page-hero__scrim"></div>
        <div class="page-hero__inner container">
          <span class="eyebrow eyebrow--light">Curated Private Itineraries</span>
          <h1 class="page-hero__title">Sri Lanka tour packages</h1>
          <p class="page-hero__lead">All multi-day circuits include a private air-conditioned vehicle, English-speaking chauffeur-guide, fuel, tolls, and airport transfers. Hotels can be bundled or booked independently.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-tabs">
              ${categories
                .map(
                  (c) =>
                    `<button type="button" class="filter-tab ${c === selectedCat ? 'is-active' : ''}" data-tour-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
                )
                .join('')}
            </div>
            <button type="button" class="btn btn--outline btn--sm" id="toursCustomBtn">Need a custom route? Request Quote</button>
          </div>

          <div class="tours-grid">
            ${filtered.map(renderTourCard).join('')}
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-tour-cat]').forEach((btn) => {
      btn.addEventListener('click', () => { selectedCat = btn.dataset.tourCat; draw(); });
    });
    document.getElementById('toursCustomBtn').addEventListener('click', () => openQuoteModal());
    bindTourCardButtons(root);
  }

  draw();
}

/* =========================================================================
   TOUR DETAIL PAGE
   ========================================================================= */
export function renderTourDetail(root, slug, query = null) {
  clearViewTimers();
  const data = SaphayaStore.get();
  let storedReturn = null;
  try {
    const raw = sessionStorage.getItem('saphaya_atlas_return');
    if (raw) storedReturn = JSON.parse(raw);
  } catch {}
  const fromAtlas = query?.get('from') === 'atlas' || (!query?.get('from') && !!storedReturn);
  const returnRoute = query?.get('route') || storedReturn?.routeId || slug || '';
  const returnPlace = query?.get('place') || storedReturn?.placeId || '';
  const backHref = fromAtlas
    ? `#home?act=2&route=${encodeURIComponent(returnRoute)}${returnPlace ? `&place=${encodeURIComponent(returnPlace)}` : ''}`
    : '#tours';
  const backLabel = fromAtlas ? 'Back to Journeys' : 'All Tours';

  const tour = SaphayaStore.getTourBySlug(slug);
  if (!tour) {
    root.innerHTML = `
      <div class="container" style="padding:10rem 0 6rem;text-align:center;">
        <h1 style="font-size:2.6rem;">Itinerary not found</h1>
        <p style="margin:1rem 0 2rem;color:var(--ink-muted);">That package may have been updated or removed.</p>
        <a href="${escapeHtml(backHref)}" class="btn btn--primary">${escapeHtml(fromAtlas ? 'Back to Journeys' : 'Browse All Tours')}</a>
      </div>
    `;
    return;
  }

  const s = data.settings;
  let guests = 2;
  let hotelTierId = 'transport-only';

  function calcTotal() {
    const tier = data.hotelTiers.find((h) => h.id === hotelTierId) || data.hotelTiers[0];
    const transport = tour.pricePerPerson * guests;
    const hotel = tier.perNightPerPerson * tour.nightsCount * guests;
    return { transport, hotel, total: transport + hotel };
  }

  root.innerHTML = `
    <section class="page-hero">
      <div class="page-hero__bg" style="background-image:url('${escapeHtml(tour.image)}');"></div>
      <div class="page-hero__scrim"></div>
      <div class="page-hero__inner container">
        <a href="${escapeHtml(backHref)}" style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.75rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--brass-500);margin-bottom:0.4rem;">${icon('arrow-left', 14)} ${escapeHtml(backLabel)}</a>
        <h1 class="page-hero__title">${escapeHtml(tour.title)}</h1>
        <p class="page-hero__lead">${escapeHtml(tour.summary)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:1.25rem;font-size:0.82rem;letter-spacing:0.08em;text-transform:uppercase;color:rgba(247,243,236,0.85);margin-top:0.35rem;">
          <span>${icon('clock', 14)} ${escapeHtml(tour.duration)}</span>
          <span>${icon('map-pin', 14)} ${escapeHtml(tour.routeSummary)}</span>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container detail-layout">
        <div>
          <div class="detail-section">
            <h2 class="detail-h2">Journey Highlights</h2>
            <ul class="check-list check-list--yes">
              ${tour.highlights.map((h) => `<li>${icon('check', 16)} <span>${escapeHtml(h)}</span></li>`).join('')}
            </ul>
          </div>

          <div class="detail-section">
            <h2 class="detail-h2">Day-by-Day Itinerary</h2>
            <div class="itinerary-list">
              ${tour.days
                .map(
                  (d) => `
                <article class="day-card">
                  <div class="day-card__badge"><span>Day</span>${String(d.day).padStart(2, '0')}</div>
                  <div>
                    <h3 class="day-card__title">${escapeHtml(d.title)}</h3>
                    <div class="day-card__route">${escapeHtml(d.route)}</div>
                    <p class="day-card__summary">${escapeHtml(d.summary)}</p>
                    <span class="day-card__stay">${icon('compass', 13)} Overnight: ${escapeHtml(d.overnight)}</span>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="detail-section">
            <h2 class="detail-h2">What’s Included & Excluded</h2>
            <div class="inc-exc-grid">
              <div class="inc-exc-card">
                <h3 style="color:var(--success);">Included</h3>
                <ul class="check-list check-list--yes">
                  ${tour.inclusions.map((i) => `<li>${icon('check', 15)} <span>${escapeHtml(i)}</span></li>`).join('')}
                </ul>
              </div>
              <div class="inc-exc-card">
                <h3 style="color:var(--danger);">Excluded (Clear Upfront)</h3>
                <ul class="check-list check-list--no">
                  ${tour.exclusions.map((x) => `<li>${icon('x', 15)} <span>${escapeHtml(x)}</span></li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <aside class="booking-sidebar">
          <div class="booking-sidebar__price">
            <span class="price-block__amount" style="font-size:2.3rem;">${formatUSD(tour.pricePerPerson)}</span>
            <span class="price-block__unit">/ guest (transport & guide)</span>
          </div>

          <div class="field">
            <label for="tdGuests">Number of Travelers</label>
            <input id="tdGuests" type="number" min="1" max="18" value="2" />
          </div>

          <div class="field">
            <label for="tdTier">Hotel Option</label>
            <select id="tdTier">
              ${data.hotelTiers
                .map(
                  (h) =>
                    `<option value="${escapeHtml(h.id)}">${escapeHtml(h.label)}${h.perNightPerPerson > 0 ? ` (+${formatUSD(h.perNightPerPerson)}/n)` : ''}</option>`
                )
                .join('')}
            </select>
          </div>

          <div class="booking-sidebar__total" id="tdEstimate"></div>

          <button type="button" class="btn btn--brass btn--block" id="tdBookBtn">Reserve Online ${icon('arrow-right', 15)}</button>
          <button type="button" class="btn btn--outline btn--block" id="tdQuoteBtn">Customize This Route</button>
          <a href="${buildWhatsAppUrl(s.whatsappNumber, `Hello Saphaya! I have a question about the ${tour.title} (${tour.duration}).`)}" target="_blank" rel="noopener" class="btn btn--ghost btn--block">
            ${icon('whatsapp', 15)} Ask Host on WhatsApp
          </a>
        </aside>
      </div>
    </section>
  `;

  function updateEstimate() {
    const est = calcTotal();
    const dep = Math.round((est.total * (s.depositPercent || 20)) / 100);
    document.getElementById('tdEstimate').innerHTML = `
      <div class="summary-line"><span>Transport & Guide (${guests})</span><span>${formatUSD(est.transport)}</span></div>
      ${est.hotel > 0 ? `<div class="summary-line"><span>Hotels (${tour.nightsCount} nights)</span><span>${formatUSD(est.hotel)}</span></div>` : ''}
      <div class="summary-line summary-line--strong"><span>Total Estimate</span><span>${formatUSD(est.total)}</span></div>
      <div class="summary-line" style="color:var(--brass-600);font-weight:600;"><span>Reserve with ${s.depositPercent || 20}%</span><span>${formatUSD(dep)}</span></div>
    `;
  }

  updateEstimate();
  document.getElementById('tdGuests').addEventListener('change', (e) => {
    guests = Math.max(1, Math.min(18, Number(e.target.value || 2)));
    updateEstimate();
  });
  document.getElementById('tdTier').addEventListener('change', (e) => {
    hotelTierId = e.target.value;
    updateEstimate();
  });
  document.getElementById('tdBookBtn').addEventListener('click', () => {
    openBookingModal({ type: 'tour', itemId: tour.id, guests, hotelTierId });
  });
  document.getElementById('tdQuoteBtn').addEventListener('click', () => {
    openQuoteModal({ days: tour.daysCount, guests, notes: `Interested in customizing the "${tour.title}" itinerary.` });
  });
}

/* =========================================================================
   AIRPORT TRANSFERS (24 Fixed Destinations)
   ========================================================================= */
export function renderTransfers(root) {
  clearViewTimers();
  const data = SaphayaStore.get();
  const regions = ['All', ...new Set(data.transfers.map((t) => t.region))];
  let region = 'All';
  let query = '';
  let vehicleId = 'sedan';

  function draw() {
    const vehicle = data.fleet.find((f) => f.id === vehicleId) || data.fleet[0];
    const rows = data.transfers.filter((tr) => {
      const matchRegion = region === 'All' || tr.region === region;
      const matchQuery = !query || tr.destination.toLowerCase().includes(query.toLowerCase()) || tr.region.toLowerCase().includes(query.toLowerCase());
      return matchRegion && matchQuery;
    });

    root.innerHTML = `
      <section class="page-hero">
        <div class="page-hero__bg" style="background-image:url('images/destinations/colombo.jpg');"></div>
        <div class="page-hero__scrim"></div>
        <div class="page-hero__inner container">
          <span class="eyebrow eyebrow--light">24/7 Private Pickups · CMB</span>
          <h1 class="page-hero__title">Fixed-rate airport transfers</h1>
          <p class="page-hero__lead">Door-to-door private transfers from Bandaranaike International Airport (CMB) across 24 Sri Lankan destinations. Prices include driver, fuel, expressway tolls, and flight-delay waiting.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="transfers-toolbar">
            <div class="search-input">
              ${icon('search', 16)}
              <input id="trSearch" type="search" value="${escapeHtml(query)}" placeholder="Search destination (e.g., Galle, Ella, Yala)..." />
            </div>
            <div class="filter-tabs">
              ${data.fleet
                .map(
                  (v) =>
                    `<button type="button" class="filter-tab ${v.id === vehicleId ? 'is-active' : ''}" data-tr-veh="${escapeHtml(v.id)}">${escapeHtml(v.name.split(' ')[0] === 'Toyota' ? 'KDH Van' : v.name.split(' ')[1] || v.name)}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="filter-tabs" style="margin-bottom:1.5rem;">
            ${regions
              .map(
                (r) =>
                  `<button type="button" class="filter-tab ${r === region ? 'is-active' : ''}" data-tr-reg="${escapeHtml(r)}">${escapeHtml(r)}</button>`
              )
              .join('')}
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Region</th>
                  <th>Approx. Drive</th>
                  <th>${escapeHtml(vehicle.name)} (${escapeHtml(vehicle.passengers)})</th>
                  <th style="text-align:right;">Reserve</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map((tr) => {
                    const price = Math.round(tr.sedanPrice * vehicle.rateMultiplier);
                    return `
                      <tr>
                        <td><strong>${escapeHtml(tr.destination)}</strong></td>
                        <td>${escapeHtml(tr.region)}</td>
                        <td>${escapeHtml(tr.driveTime)}</td>
                        <td class="price-cell">${formatUSD(price)}</td>
                        <td style="text-align:right;">
                          <button type="button" class="btn btn--primary btn--sm" data-book-tr="${escapeHtml(tr.id)}">Book</button>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `;

    document.getElementById('trSearch').addEventListener('input', (e) => {
      query = e.target.value;
      const pos = e.target.selectionStart;
      draw();
      const inp = document.getElementById('trSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    root.querySelectorAll('[data-tr-reg]').forEach((b) => {
      b.addEventListener('click', () => { region = b.dataset.trReg; draw(); });
    });
    root.querySelectorAll('[data-tr-veh]').forEach((b) => {
      b.addEventListener('click', () => { vehicleId = b.dataset.trVeh; draw(); });
    });
    root.querySelectorAll('[data-book-tr]').forEach((b) => {
      b.addEventListener('click', () => openBookingModal({ type: 'transfer', itemId: b.dataset.bookTr, vehicleId }));
    });
  }

  draw();
}

/* =========================================================================
   PHOTO & VIDEO GALLERY
   ========================================================================= */
export function renderGallery(root) {
  clearViewTimers();
  const gallery = SaphayaStore.getGallery();
  const cats = ['All', 'Heritage', 'Highlands', 'Wildlife', 'Coast', 'Culture', 'Videos'];
  let activeCat = 'All';

  function draw() {
    const items = activeCat === 'All' ? gallery : gallery.filter((g) => g.category === activeCat || (activeCat === 'Videos' && g.type === 'video'));
    root.innerHTML = `
      <section class="page-hero">
        <div class="page-hero__bg" style="background-image:url('images/gallery/tea-hills.jpg');"></div>
        <div class="page-hero__scrim"></div>
        <div class="page-hero__inner container">
          <span class="eyebrow eyebrow--light">Visual Journal</span>
          <h1 class="page-hero__title">Photo &amp; video gallery</h1>
          <p class="page-hero__lead">Curated moments captured across Sri Lanka’s heritage cities, tea-clad highlands, wildlife parks, and coastlines. Click any frame to expand.</p>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="filter-bar">
            <div class="filter-tabs">
              ${cats.map((c) => `<button type="button" class="filter-tab ${c === activeCat ? 'is-active' : ''}" data-gal-cat="${c}">${c}</button>`).join('')}
            </div>
            <span style="font-size:0.82rem;color:var(--ink-muted);">${items.length} item${items.length === 1 ? '' : 's'}</span>
          </div>

          <div class="gallery-grid">
            ${items
              .map(
                (item, idx) => `
              <button type="button" class="gallery-card" data-gal-idx="${idx}">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
                ${item.type === 'video' ? `<span class="gallery-card__play">${icon('play', 20)}</span><span class="gallery-card__dur">${escapeHtml(item.duration || '02:00')}</span>` : ''}
                <span class="gallery-card__overlay">
                  <span class="gallery-card__cat">${escapeHtml(item.category)} · ${escapeHtml(item.location || 'Sri Lanka')}</span>
                  <span class="gallery-card__title">${escapeHtml(item.title)}</span>
                </span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-gal-cat]').forEach((b) => {
      b.addEventListener('click', () => { activeCat = b.dataset.galCat; draw(); });
    });
    root.querySelectorAll('[data-gal-idx]').forEach((b) => {
      b.addEventListener('click', () => openGalleryLightbox(items, Number(b.dataset.galIdx)));
    });
  }

  draw();
}

/* =========================================================================
   REVIEWS WIDGET PAGE
   ========================================================================= */
export function renderReviews(root) {
  clearViewTimers();
  const reviews = SaphayaStore.getReviews(true);
  const stats = computeReviewStats(reviews);

  root.innerHTML = `
    <section class="page-hero">
      <div class="page-hero__bg" style="background-image:url('images/destinations/galle.jpg');"></div>
      <div class="page-hero__scrim"></div>
      <div class="page-hero__inner container">
        <span class="eyebrow eyebrow--light">Traveler Reviews</span>
        <h1 class="page-hero__title">Stories from past guests</h1>
        <p class="page-hero__lead">Honest impressions from international travelers who explored Sri Lanka with Saphaya’s private chauffeur-guides.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="reviews-summary">
          <div>
            <div class="rating-big__score">${stats.avg}</div>
            ${renderStars(Number(stats.avg), 18)}
            <div class="rating-big__meta">Based on ${stats.count} published reviews</div>
          </div>
          <div class="rating-bars">
            ${stats.dist
              .map(
                (row) => `
              <div class="rating-bar-row">
                <span>${row.star} ★</span>
                <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${row.pct}%;"></div></div>
                <span style="text-align:right;">${row.count}</span>
              </div>
            `
              )
              .join('')}
          </div>
          <div>
            <button type="button" class="btn btn--primary" id="writeReviewBtn">Write a Review</button>
          </div>
        </div>

        <div class="reviews-grid">
          ${reviews
            .map(
              (r) => `
            <article class="review-card">
              <div class="review-card__top">
                ${renderStars(r.rating, 14)}
                <span class="review-card__date">${escapeHtml(r.date)}</span>
              </div>
              <p class="review-card__text">“${escapeHtml(r.comment)}”</p>
              <div class="review-card__author">
                <div class="review-card__name">${escapeHtml(r.name)}</div>
                <div class="review-card__meta">${escapeHtml(r.country)} · ${escapeHtml(r.tourTitle || '')}</div>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  document.getElementById('writeReviewBtn').addEventListener('click', () => {
    openWriteReviewModal(() => renderReviews(root));
  });
}

/* =========================================================================
   ABOUT PAGE
   ========================================================================= */
export function renderAbout(root) {
  clearViewTimers();
  const s = SaphayaStore.getSettings();
  const pillars = SaphayaStore.get().promisePillars;

  root.innerHTML = `
    <section class="page-hero">
      <div class="page-hero__bg" style="background-image:url('images/destinations/kandy-panorama.jpg');"></div>
      <div class="page-hero__scrim"></div>
      <div class="page-hero__inner container">
        <span class="eyebrow eyebrow--light">About Saphaya</span>
        <h1 class="page-hero__title">Calm, thoughtful hospitality across Sri Lanka</h1>
        <p class="page-hero__lead">Founded locally to give international visitors an unhurried, transparent, and deeply personal way to experience Ceylon.</p>
      </div>
    </section>

    <section class="section">
      <div class="container split-editorial">
        <div>
          <span class="eyebrow">Our Philosophy</span>
          <h2 class="section-heading" style="margin:0.75rem 0 1.25rem;">Named for <em>Ceylon sapphire</em> clarity</h2>
          <p style="margin-bottom:1rem;line-height:1.78;">
            Sri Lanka has been celebrated for millennia as the island of sapphires and warm hospitality. At <strong>Saphaya</strong>, that heritage shapes how we travel: clear pricing without hidden detours, quiet early-morning arrivals at sacred landmarks, and genuine connections with local families, tea makers, and wildlife trackers.
          </p>
          <p style="line-height:1.78;">
            Whether you need a punctual 2 AM airport transfer from Colombo or a bespoke 15-day coast-to-coast journey, every itinerary is personally reviewed and supported around the clock.
          </p>
          <div class="host-card">
            <div class="eyebrow eyebrow--plain">Lead Host &amp; Founder</div>
            <div style="font-family:var(--font-display);font-size:1.7rem;color:var(--sapphire-900);margin:0.35rem 0;">${escapeHtml(s.ownerName)}</div>
            <p style="font-size:0.88rem;color:var(--ink-muted);">Direct point of contact for custom itineraries, boutique stay curation, and real-time trip support via WhatsApp (${escapeHtml(s.phoneDisplay)}).</p>
          </div>
        </div>
        <div class="split-editorial__media">
          <img src="images/destinations/sigiriya-lotus.jpg" alt="Sigiriya Lion Rock rising above the central jungle" />
        </div>
      </div>
    </section>

    <section class="section section--ivory">
      <div class="container">
        <div class="pillars-grid">
          ${pillars
            .map(
              (p) => `
            <div class="pillar">
              <div class="pillar__num">${escapeHtml(p.num)}</div>
              <h3 class="pillar__title">${escapeHtml(p.title)}</h3>
              <p class="pillar__desc">${escapeHtml(p.description)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

/* =========================================================================
   CONTACT & CUSTOM QUOTE FORM PAGE
   ========================================================================= */
export function renderContact(root) {
  clearViewTimers();
  const s = SaphayaStore.getSettings();
  const interests = ['Culture & Heritage', 'Scenic Train', 'Wildlife Safari', 'Southern Beaches', 'East Coast', 'Honeymoon Pace', 'Family Friendly', 'Wellness & Ayurveda'];

  root.innerHTML = `
    <section class="page-hero">
      <div class="page-hero__bg" style="background-image:url('images/destinations/down-south-panorama.jpg');"></div>
      <div class="page-hero__scrim"></div>
      <div class="page-hero__inner container">
        <span class="eyebrow eyebrow--light">Inquiries &amp; Quotes</span>
        <h1 class="page-hero__title">Start planning with us</h1>
        <p class="page-hero__lead">Send your travel dates and wishlist below. Our team will craft a clear route and honest USD quote — zero obligation.</p>
      </div>
    </section>

    <section class="section">
      <div class="container contact-grid">
        <div class="contact-card">
          <span class="eyebrow eyebrow--plain">Custom Trip Quote Form</span>
          <h2 style="font-size:2.1rem;margin:0.4rem 0 1.4rem;">Tell us about your Sri Lanka trip</h2>
          <form id="contactQuoteForm" class="form-grid">
            <div class="field"><label for="cqName">Full Name *</label><input id="cqName" required placeholder="Your full name" /></div>
            <div class="field"><label for="cqEmail">Email Address *</label><input id="cqEmail" type="email" required placeholder="you@example.com" /></div>
            <div class="field"><label for="cqPhone">WhatsApp / Phone *</label><input id="cqPhone" type="tel" required placeholder="+44 / +49 / +94..." /></div>
            <div class="field"><label for="cqCountry">Country</label><input id="cqCountry" placeholder="United Kingdom" /></div>
            <div class="field"><label for="cqDate">Arrival Date</label><input id="cqDate" type="date" /></div>
            <div class="field"><label for="cqDays">Number of Days</label><input id="cqDays" type="number" min="2" max="30" value="10" /></div>
            <div class="field"><label for="cqGuests">Travelers</label><input id="cqGuests" type="number" min="1" max="20" value="2" /></div>
            <div class="field">
              <label for="cqBudget">Hotel Style</label>
              <select id="cqBudget">
                <option>Transport & Guide Only</option>
                <option>Comfort 3–4★ Hotels</option>
                <option selected>Boutique 4★ Villas</option>
                <option>Luxury 5★ Retreats</option>
              </select>
            </div>
            <div class="field field--full">
              <label>Interests</label>
              <div class="chip-group">
                ${interests.map((i) => `<label class="chip-check"><input type="checkbox" name="cqInterests" value="${escapeHtml(i)}" /><span>${escapeHtml(i)}</span></label>`).join('')}
              </div>
            </div>
            <div class="field field--full">
              <label for="cqMsg">Route Ideas or Questions</label>
              <textarea id="cqMsg" placeholder="Share preferred stops, hotel style, special celebrations, or airport arrival time..."></textarea>
            </div>
            <div class="field field--full" style="display:flex;flex-wrap:wrap;flex-direction:row;gap:0.75rem;margin-top:0.35rem;">
              <button type="submit" class="btn btn--primary">Send Quote Inquiry ${icon('arrow-right', 15)}</button>
              <button type="button" class="btn btn--outline" id="cqBookBtn">Book Directly Online</button>
            </div>
          </form>
          <div id="cqSuccess" style="display:none;margin-top:1.5rem;padding:1.25rem;background:var(--success-bg);border:1px solid rgba(31,111,84,0.25);"></div>
        </div>

        <div style="display:flex;flex-direction:column;gap:1.5rem;">
          <div class="contact-card">
            <span class="eyebrow eyebrow--plain">Direct Contact</span>
            <h2 style="font-size:1.75rem;margin-top:0.35rem;">Reach Saphaya directly</h2>
            <div class="contact-info-list">
              <div class="contact-info-item">
                ${icon('users', 18)}
                <div>
                  <div class="contact-info-item__label">Owner / Lead Host</div>
                  <div class="contact-info-item__val">${escapeHtml(s.ownerName)}</div>
                </div>
              </div>
              <div class="contact-info-item">
                ${icon('phone', 18)}
                <div>
                  <div class="contact-info-item__label">Phone &amp; WhatsApp</div>
                  <a href="tel:${escapeHtml(s.phone)}" class="contact-info-item__val">${escapeHtml(s.phoneDisplay)}</a>
                </div>
              </div>
              <div class="contact-info-item">
                ${icon('mail', 18)}
                <div>
                  <div class="contact-info-item__label">Email</div>
                  <a href="mailto:${escapeHtml(s.email)}" class="contact-info-item__val">${escapeHtml(s.email)}</a>
                </div>
              </div>
              <div class="contact-info-item">
                ${icon('map-pin', 18)}
                <div>
                  <div class="contact-info-item__label">Base &amp; Island Coverage</div>
                  <div class="contact-info-item__val">${escapeHtml(s.location)}<br><small style="color:var(--ink-muted);">${escapeHtml(s.hours)}</small></div>
                </div>
              </div>
            </div>
            <a href="${buildWhatsAppUrl(s.whatsappNumber, 'Hello Saphaya Sri Lanka! I would like to discuss a Sri Lanka tour.')}" target="_blank" rel="noopener" class="btn btn--brass btn--block" style="margin-top:1.5rem;">
              ${icon('whatsapp', 15)} Open WhatsApp Chat
            </a>
          </div>

          <div class="contact-card" style="padding:0;overflow:hidden;">
            <img src="images/sri-lanka-illustrated-map.jpg" alt="Sri Lanka travel map" style="width:100%;aspect-ratio:4/3;object-fit:cover;" />
            <div style="padding:1rem 1.25rem;font-size:0.82rem;color:var(--ink-muted);">
              Serving Bandaranaike International Airport (CMB), Cultural Triangle, Hill Country, South Coast &amp; East Coast.
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById('cqBookBtn').addEventListener('click', () => openBookingModal({ type: 'tour' }));

  document.getElementById('contactQuoteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const chosen = Array.from(root.querySelectorAll('input[name="cqInterests"]:checked')).map((el) => el.value);
    const rec = SaphayaStore.addQuote({
      customerName: document.getElementById('cqName').value.trim(),
      email: document.getElementById('cqEmail').value.trim(),
      whatsapp: document.getElementById('cqPhone').value.trim(),
      country: document.getElementById('cqCountry').value.trim(),
      arrivalDate: document.getElementById('cqDate').value,
      days: Number(document.getElementById('cqDays').value || 10),
      guests: Number(document.getElementById('cqGuests').value || 2),
      budgetTier: document.getElementById('cqBudget').value,
      interests: chosen,
      message: document.getElementById('cqMsg').value.trim()
    });
    const waText = `Hello Saphaya! Custom quote inquiry ${rec.id} for ${rec.days} days, ${rec.guests} guests (${rec.budgetTier}). Interests: ${chosen.join(', ')}. ${rec.message}`;
    const box = document.getElementById('cqSuccess');
    box.style.display = 'block';
    box.innerHTML = `
      <strong style="color:var(--success);display:block;margin-bottom:0.35rem;">Inquiry ${escapeHtml(rec.id)} received!</strong>
      <p style="font-size:0.88rem;margin-bottom:0.85rem;">Saved directly to Saphaya Studio. We will reply to <strong>${escapeHtml(rec.email)}</strong> shortly.</p>
      <a href="${buildWhatsAppUrl(s.whatsappNumber, waText)}" target="_blank" rel="noopener" class="btn btn--primary btn--sm">${icon('whatsapp', 14)} Send Copy via WhatsApp</a>
    `;
    e.target.reset();
    showToast(`Quote inquiry ${rec.id} saved!`);
  });
}
