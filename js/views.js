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

let heroTimer = null;

export function clearViewTimers() {
  if (heroTimer) {
    clearInterval(heroTimer);
    heroTimer = null;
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
export function renderHome(root) {
  clearViewTimers();
  const data = SaphayaStore.get();
  const s = data.settings;
  const slides = data.heroSlides;
  const featuredTours = data.tours.slice(0, 3);
  const chapters = data.islandChapters;
  const galleryStrip = data.gallery.slice(0, 4);
  const publishedReviews = SaphayaStore.getReviews(true);
  const reviewStats = computeReviewStats(publishedReviews);
  const featuredReviews = publishedReviews.slice(0, 3);
  const quickTransfers = [
    data.transfers.find((t) => t.id === 'negombo'),
    data.transfers.find((t) => t.id === 'colombo'),
    data.transfers.find((t) => t.id === 'kandy'),
    data.transfers.find((t) => t.id === 'galle'),
    data.transfers.find((t) => t.id === 'sigiriya'),
    data.transfers.find((t) => t.id === 'mirissa'),
    data.transfers.find((t) => t.id === 'ella'),
    data.transfers.find((t) => t.id === 'yala')
  ].filter(Boolean);

  root.innerHTML = `
    <!-- 1. Full-Bleed Sculpted Cinema Hero with Inside Editorial Spotlight -->
    <section class="hero-cinema-wrap" id="heroWrap" aria-label="Saphaya Sri Lanka showcase">
      <div class="hero-cinema">
        <div class="hero-cinema__slides" id="heroSlides">
          ${slides
            .map(
              (sl, idx) =>
                `<img class="hero-cinema__img ${idx === 0 ? 'is-active' : ''}" src="${escapeHtml(sl.image)}" alt="${escapeHtml(sl.title || sl.region)}" />`
            )
            .join('')}
        </div>
        <div class="hero-cinema__top-scrim"></div>
        <div class="hero-cinema__bottom-scrim"></div>

        <div class="hero-cinema__overlay container">
          <div class="hero-editorial__grid">
            <div class="hero-editorial__left">
              <div class="hero-editorial__meta">
                <span class="eyebrow eyebrow--light" id="heroBadge">${escapeHtml(slides[0].badge || slides[0].region)}</span>
                <span class="hero-editorial__counter" id="heroCounter">01 / ${String(slides.length).padStart(2, '0')}</span>
              </div>
              <h1 class="hero-editorial__title" id="heroTitle">${escapeHtml(slides[0].title)}</h1>
            </div>

            <div class="hero-editorial__right">
              <p class="hero-editorial__desc" id="heroDesc">${escapeHtml(slides[0].description)}</p>
              <div class="hero-editorial__facts">
                <div class="hero-editorial__fact">
                  <span class="hero-editorial__fact-label">Signature</span>
                  <strong class="hero-editorial__fact-value" id="heroHighlight">${escapeHtml(slides[0].highlight || slides[0].region)}</strong>
                </div>
                <div class="hero-editorial__fact">
                  <span class="hero-editorial__fact-label">Best Season</span>
                  <strong class="hero-editorial__fact-value" id="heroSeason">${escapeHtml(slides[0].bestSeason || 'Year-Round')}</strong>
                </div>
              </div>
              <div class="hero-editorial__actions">
                <a href="#tour/${escapeHtml(slides[0].tourSlug || '7-day-classic-ceylon')}" class="btn btn--brass" id="heroRouteLink">Explore This Route ${icon('arrow-right', 15)}</a>
                <button type="button" class="btn btn--outline-light" id="heroBookBtn">Book Online</button>
                <button type="button" class="btn btn--ghost hero-ghost-light" id="heroQuoteBtn">Custom Quote</button>
              </div>
            </div>
          </div>

          <div class="hero-cinema__bar">
            <div class="hero-pills" role="tablist" aria-label="Select Sri Lanka location">
              ${slides
                .map(
                  (sl, idx) => `
                  <button type="button" class="hero-pill ${idx === 0 ? 'is-active' : ''}" data-hero-thumb="${idx}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-label="Show ${escapeHtml(sl.title)}">
                    <span>${escapeHtml(sl.shortName || sl.region)}</span>
                  </button>
                `
                )
                .join('')}
            </div>
            <div class="hero-cinema__controls">
              <button type="button" class="hero-deck__nav" id="heroPrev" aria-label="Previous destination">${icon('chevron-left', 18)}</button>
              <button type="button" class="hero-deck__nav" id="heroNext" aria-label="Next destination">${icon('chevron-right', 18)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Promise Strip -->
    <section class="section--compact section--ivory">
      <div class="container">
        <div class="pillars-grid">
          ${data.promisePillars
            .map(
              (p) => `
            <div class="pillar">
              <div class="pillar__num">${escapeHtml(p.num)}</div>
              <h2 class="pillar__title">${escapeHtml(p.title)}</h2>
              <p class="pillar__desc">${escapeHtml(p.description)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- 4. Signature Journeys -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-header__stack">
            <span class="eyebrow">Signature Circuits</span>
            <h2 class="section-heading">Curated private <em>itineraries</em></h2>
            <p class="section-lead">Every route is private, flexible, and published with honest inclusions and exclusions — upgrade accommodation tiers or adjust pacing freely.</p>
          </div>
          <a href="#tours" class="btn btn--outline">View All ${data.tours.length} Tours ${icon('arrow-right', 14)}</a>
        </div>
        <div class="tours-grid tours-grid--home" id="homeToursGrid">
          ${featuredTours.map(renderTourCard).join('')}
        </div>
      </div>
    </section>

    <!-- 5. Interactive 4-Chapter Island Arc -->
    <section class="section section--ivory">
      <div class="container">
        <div class="section-header">
          <div class="section-header__stack">
            <span class="eyebrow">Across the Teardrop Island</span>
            <h2 class="section-heading">Four landscapes, one <em>unhurried</em> arc</h2>
          </div>
        </div>
        <div class="island-arc">
          <div class="chapter-list" role="tablist" aria-label="Sri Lanka journey chapters">
            ${chapters
              .map(
                (ch, idx) => `
              <button type="button" class="chapter-item ${idx === 0 ? 'is-active' : ''}" data-chapter-idx="${idx}">
                <span class="chapter-item__num">${escapeHtml(ch.num)}</span>
                <span>
                  <div class="chapter-item__days">${escapeHtml(ch.days)}</div>
                  <div class="chapter-item__title">${escapeHtml(ch.title)}</div>
                  <div class="chapter-item__region">${escapeHtml(ch.region)}</div>
                </span>
              </button>
            `
              )
              .join('')}
          </div>
          <div class="chapter-stage" id="chapterStage">
            <img src="${escapeHtml(chapters[0].image)}" alt="${escapeHtml(chapters[0].title)}" />
            <div class="chapter-stage__overlay">
              <div class="chapter-stage__region">${escapeHtml(chapters[0].region)}</div>
              <h3 class="chapter-stage__title">${escapeHtml(chapters[0].title)}</h3>
              <p class="chapter-stage__desc">${escapeHtml(chapters[0].description)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. Private Fleet & Fixed-Rate Airport Transfers Spotlight -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-header__stack">
            <span class="eyebrow">Chauffeur Fleet & Transfers</span>
            <h2 class="section-heading">Travel in quiet, air-conditioned <em>comfort</em></h2>
            <p class="section-lead">Direct door-to-door pickup from Colombo Bandaranaike International Airport (CMB) with flight tracking, bottled water, and fixed USD rates.</p>
          </div>
          <a href="#transfers" class="btn btn--outline">All ${data.transfers.length} Airport Rates ${icon('arrow-right', 14)}</a>
        </div>

        <div class="fleet-grid">
          ${data.fleet
            .map(
              (f) => `
            <article class="fleet-card">
              <div class="fleet-card__media">
                <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.name)}" loading="lazy" />
                <span class="fleet-card__cap">${escapeHtml(f.passengers)}</span>
              </div>
              <div class="fleet-card__body">
                <div>
                  <div class="fleet-card__sub">${escapeHtml(f.subtitle)}</div>
                  <h3 class="fleet-card__title">${escapeHtml(f.name)}</h3>
                </div>
                <div class="fleet-card__specs">
                  <div class="fleet-card__spec-row">${icon('luggage', 15)} <span>${escapeHtml(f.luggage)}</span></div>
                  ${f.features.map((feat) => `<div class="fleet-card__spec-row">${icon('check', 14)} <span>${escapeHtml(feat)}</span></div>`).join('')}
                </div>
                <button type="button" class="btn btn--outline btn--sm" data-book-vehicle="${escapeHtml(f.id)}">Reserve Transfer</button>
              </div>
            </article>
          `
            )
            .join('')}
        </div>

        <div class="transfer-spotlight">
          <div>
            <span class="eyebrow eyebrow--light">Fixed Airport Rates · CMB</span>
            <h3 class="section-heading section-heading--light" style="font-size:2.35rem;margin:0.75rem 0;">Transparent fares before you land</h3>
            <p style="color:rgba(247,243,236,0.78);font-size:0.94rem;margin-bottom:1.4rem;">
              Starting from <strong>$15</strong> for a private Executive Sedan to Negombo. Zero night surcharges, zero hidden highway tolls.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:0.7rem;">
              <button type="button" class="btn btn--brass btn--sm" id="spotBookTransfer">Book Airport Pickup</button>
              <a href="#transfers" class="btn btn--outline-light btn--sm">View All 24 Routes</a>
            </div>
          </div>
          <div class="transfer-mini-grid">
            ${quickTransfers
              .map(
                (tr) => `
              <div class="transfer-mini-row">
                <span>${escapeHtml(tr.destination)}</span>
                <strong>${formatUSD(tr.sedanPrice)}</strong>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- 7. Photo & Film Journal Strip -->
    <section class="section section--ivory">
      <div class="container">
        <div class="section-header">
          <div class="section-header__stack">
            <span class="eyebrow">Gallery & Film</span>
            <h2 class="section-heading">Scenes from across the <em>island</em></h2>
          </div>
          <a href="#gallery" class="btn btn--outline">Open Full Gallery ${icon('arrow-right', 14)}</a>
        </div>
        <div class="gallery-strip">
          ${galleryStrip
            .map(
              (item, idx) => `
            <button type="button" class="gallery-card" data-home-gal="${idx}">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
              ${item.type === 'video' ? `<span class="gallery-card__play">${icon('play', 20)}</span><span class="gallery-card__dur">${escapeHtml(item.duration || '02:00')}</span>` : ''}
              <span class="gallery-card__overlay">
                <span class="gallery-card__cat">${escapeHtml(item.category)}</span>
                <span class="gallery-card__title">${escapeHtml(item.title)}</span>
              </span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <!-- 8. Verified Reviews Widget -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="section-header__stack">
            <span class="eyebrow">Guest Voices</span>
            <h2 class="section-heading">Trusted by travelers from <em>abroad</em></h2>
            <p class="section-lead">${reviewStats.avg} / 5 average across ${reviewStats.count} published traveler reviews.</p>
          </div>
          <a href="#reviews" class="btn btn--outline">Read All Reviews ${icon('arrow-right', 14)}</a>
        </div>
        <div class="reviews-grid">
          ${featuredReviews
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

    <!-- 9. Tailor-Made CTA Band -->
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
  const stageImgs = root.querySelectorAll('.hero-cinema__img');
  const pillBtns = root.querySelectorAll('[data-hero-thumb]');
  const badgeEl = document.getElementById('heroBadge');
  const counterEl = document.getElementById('heroCounter');
  const titleEl = document.getElementById('heroTitle');
  const descEl = document.getElementById('heroDesc');
  const highlightEl = document.getElementById('heroHighlight');
  const seasonEl = document.getElementById('heroSeason');
  const routeLinkEl = document.getElementById('heroRouteLink');
  const heroWrapEl = document.getElementById('heroWrap');

  function setHeroSlide(i) {
    activeSlide = ((i % nSlides) + nSlides) % nSlides;
    const cur = slides[activeSlide];
    stageImgs.forEach((el, idx) => el.classList.toggle('is-active', idx === activeSlide));
    pillBtns.forEach((btn, idx) => {
      const active = idx === activeSlide;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (badgeEl) badgeEl.textContent = cur.badge || cur.region;
    if (counterEl) counterEl.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(nSlides).padStart(2, '0')}`;
    if (titleEl) titleEl.textContent = cur.title || cur.region;
    if (descEl) descEl.textContent = cur.description || '';
    if (highlightEl) highlightEl.textContent = cur.highlight || cur.region;
    if (seasonEl) seasonEl.textContent = cur.bestSeason || 'Year-Round';
    if (routeLinkEl) routeLinkEl.href = `#tour/${cur.tourSlug || '7-day-classic-ceylon'}`;
  }

  function startHeroTimer() {
    clearViewTimers();
    heroTimer = setInterval(() => setHeroSlide(activeSlide + 1), 7000);
  }

  pillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setHeroSlide(Number(btn.dataset.heroThumb));
    });
  });

  document.getElementById('heroPrev')?.addEventListener('click', () => setHeroSlide(activeSlide - 1));
  document.getElementById('heroNext')?.addEventListener('click', () => setHeroSlide(activeSlide + 1));

  if (heroWrapEl) {
    heroWrapEl.addEventListener('mouseenter', clearViewTimers);
    heroWrapEl.addEventListener('mouseleave', startHeroTimer);
  }
  startHeroTimer();

  // Island Arc chapter switching
  const chapterBtns = root.querySelectorAll('[data-chapter-idx]');
  const stage = document.getElementById('chapterStage');
  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = chapters[Number(btn.dataset.chapterIdx)];
      chapterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (stage && ch) {
        stage.innerHTML = `
          <img src="${escapeHtml(ch.image)}" alt="${escapeHtml(ch.title)}" />
          <div class="chapter-stage__overlay">
            <div class="chapter-stage__region">${escapeHtml(ch.region)}</div>
            <h3 class="chapter-stage__title">${escapeHtml(ch.title)}</h3>
            <p class="chapter-stage__desc">${escapeHtml(ch.description)}</p>
          </div>
        `;
      }
    });
  });

  // Hero action buttons
  document.getElementById('heroBookBtn').addEventListener('click', () => openBookingModal({ type: 'tour' }));
  document.getElementById('heroQuoteBtn').addEventListener('click', () => openQuoteModal());
  document.getElementById('ctaQuoteBtn').addEventListener('click', () => openQuoteModal());
  document.getElementById('spotBookTransfer').addEventListener('click', () => openBookingModal({ type: 'transfer' }));

  bindTourCardButtons(root);
  root.querySelectorAll('[data-book-vehicle]').forEach((btn) => {
    btn.addEventListener('click', () => openBookingModal({ type: 'transfer', vehicleId: btn.dataset.bookVehicle }));
  });
  root.querySelectorAll('[data-home-gal]').forEach((btn) => {
    btn.addEventListener('click', () => openGalleryLightbox(data.gallery, Number(btn.dataset.homeGal)));
  });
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
export function renderTourDetail(root, slug) {
  clearViewTimers();
  const data = SaphayaStore.get();
  const tour = SaphayaStore.getTourBySlug(slug);
  if (!tour) {
    root.innerHTML = `
      <div class="container" style="padding:10rem 0 6rem;text-align:center;">
        <h1 style="font-size:2.6rem;">Itinerary not found</h1>
        <p style="margin:1rem 0 2rem;color:var(--ink-muted);">That package may have been updated or removed.</p>
        <a href="#tours" class="btn btn--primary">Browse All Tours</a>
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
        <a href="#tours" style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.75rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--brass-500);margin-bottom:0.4rem;">${icon('arrow-left', 14)} All Tours</a>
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
          <img src="images/destinations/sigiriya-lotus.png" alt="Sri Lankan lotus and heritage fortress" />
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
