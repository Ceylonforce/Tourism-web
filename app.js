/* ==========================================================================
   CEYLORA TRAVELS — FULL INTERACTIVE APPLICATION & ROUTER
   ========================================================================== */
(() => {
  'use strict';

  const DATA = window.CEYLORA_DATA;
  if (!DATA) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const refreshIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };

  /* ------------------------------------------------------------------------
     SHARED APP STATE
     ------------------------------------------------------------------------ */
  const state = {
    route: '/',
    heroIdx: 0,
    heroTimer: null,
    heroStart: performance.now(),
    savedSlugs: JSON.parse(localStorage.getItem('ceylora_saved') || '[]'),
    sideIdx: 0,
    mapFilter: 'All',
    mapActiveId: 'sigiriya',
    mapPrevId: null,
    mapAutoPlay: true,
    mapAutoTimer: null,
    galleryFilter: 'All',
    lightboxList: [],
    lightboxIdx: 0,
    audioPlaying: false,
    // Shared 4-step trip builder state
    builder: {
      step: 1,
      destinations: ['Sigiriya', 'Kandy', 'Ella'],
      arrival: '',
      departure: '',
      adults: 2,
      children: 0,
      style: 'Culture & Heritage',
      stay: 'Boutique & 4-Star Stays',
      budget: '$1,000 - $2,000',
      fullName: '',
      email: '',
      phone: '',
      notes: '',
      submitted: false
    }
  };

  /* ------------------------------------------------------------------------
     ROUTER (Hash + Clean Click Interception)
     ------------------------------------------------------------------------ */
  function getRouteFromHash() {
    const h = window.location.hash.replace(/^#/, '');
    if (!h || h === '/') return '/';
    return h.startsWith('/') ? h : `/${h}`;
  }

  function navigateTo(routePath) {
    const clean = routePath.startsWith('/') ? routePath : `/${routePath}`;
    const [basePath, hashAnchor] = clean.split('#');
    const targetRoute = basePath || '/';
    window.location.hash = targetRoute;
    state.route = targetRoute;
    renderCurrentRoute();

    if (hashAnchor) {
      setTimeout(() => {
        const el = document.getElementById(hashAnchor);
        if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'instant' });
    }
  }

  // Delegate clicks on [data-route] links across the whole document
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-route]');
    if (!link) return;
    e.preventDefault();
    const target = link.getAttribute('data-route') || '/';
    closeMenuDrawer();
    navigateTo(target);
  });

  window.addEventListener('hashchange', () => {
    const next = getRouteFromHash();
    if (next !== state.route) {
      state.route = next;
      renderCurrentRoute();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });

  /* ------------------------------------------------------------------------
     1. CLOCKS (COLOMBO IST)
     ------------------------------------------------------------------------ */
  function initClocks() {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const update = () => {
      const nowStr = fmt.format(new Date()).toUpperCase();
      const wc = $('#welcomeClock');
      const fc = $('#footerClock');
      if (wc) wc.textContent = `${nowStr} IST`;
      if (fc) fc.textContent = nowStr;
    };
    update();
    setInterval(update, 15000);
  }

  /* ------------------------------------------------------------------------
     2. BOARDING PASS WELCOME OVERLAY + CEYLON SOUNDSCAPE
     ------------------------------------------------------------------------ */
  function initWelcomeAndSound() {
    const overlay = $('#welcomeOverlay');
    const fill = $('#welcomeFill');
    const pctEl = $('#welcomePercent');
    const altEl = $('#welcomeAltitude');
    const cdEl = $('#welcomeCountdown');
    const skipBtn = $('#skipWelcomeBtn');
    const enterBtn = $('#enterSiteNowBtn');

    const audio = $('#ceylonAudio');
    const soundBtn = $('#soundToggleBtn');
    const drawerSoundBtn = $('#drawerSoundBtn');

    const toggleAudio = () => {
      if (!audio) return;
      if (state.audioPlaying) {
        audio.pause();
        state.audioPlaying = false;
        soundBtn?.classList.remove('is-playing');
      } else {
        audio.volume = 0.35;
        audio.play().catch(() => {});
        state.audioPlaying = true;
        soundBtn?.classList.add('is-playing');
      }
    };

    soundBtn?.addEventListener('click', toggleAudio);
    drawerSoundBtn?.addEventListener('click', () => {
      if (!state.audioPlaying) toggleAudio();
      closeMenuDrawer();
    });

    if (!overlay) return;

    const closeOverlay = () => {
      if (overlay.dataset.closed === '1') return;
      overlay.dataset.closed = '1';
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      setTimeout(() => {
        overlay.style.display = 'none';
      }, 650);
    };

    skipBtn?.addEventListener('click', closeOverlay);
    enterBtn?.addEventListener('click', closeOverlay);

    if (prefersReducedMotion || sessionStorage.getItem('ceylora_welcomed') === '1') {
      overlay.style.display = 'none';
      return;
    }

    sessionStorage.setItem('ceylora_welcomed', '1');
    let pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 5);
      if (fill) fill.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (altEl) altEl.textContent = `${Math.max(0, Math.round(35000 * (1 - pct / 100))).toLocaleString()} ft`;
      if (cdEl) cdEl.textContent = pct >= 100 ? 'Touchdown in Colombo!' : `Auto-landing in ${Math.ceil((100 - pct) / 50)}s`;
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(closeOverlay, 320);
      }
    }, 45);
  }

  /* ------------------------------------------------------------------------
     3. HEADER SCROLL STYLING & MENU DRAWER
     ------------------------------------------------------------------------ */
  function openMenuDrawer() {
    const drawer = $('#menuDrawer');
    const btn = $('#menuDrawerBtn');
    if (!drawer) return;
    drawer.classList.remove('opacity-0', 'pointer-events-none');
    drawer.setAttribute('aria-hidden', 'false');
    btn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenuDrawer() {
    const drawer = $('#menuDrawer');
    const btn = $('#menuDrawerBtn');
    if (!drawer) return;
    drawer.classList.add('opacity-0', 'pointer-events-none');
    drawer.setAttribute('aria-hidden', 'true');
    btn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function initHeaderAndDrawer() {
    const logoPill = $('#headerLogoPill');
    const actionPill = $('#headerActionPill');
    const centerNav = $('#desktopCenterNav');

    $('#menuDrawerBtn')?.addEventListener('click', openMenuDrawer);
    $('#closeMenuDrawerBtn')?.addEventListener('click', closeMenuDrawer);
    $('#backToTopBtn')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    window.addEventListener(
      'scroll',
      () => {
        const scrolled = window.scrollY > 80;
        [logoPill, actionPill, centerNav].forEach((el) => {
          if (!el) return;
          if (scrolled) {
            el.classList.remove('bg-brand-deep-dark/45', 'border-white/15', 'text-white');
            el.classList.add('bg-white/90', 'border-brand-sand-200', 'text-brand-deep');
          } else {
            el.classList.add('bg-brand-deep-dark/45', 'border-white/15', 'text-white');
            el.classList.remove('bg-white/90', 'border-brand-sand-200', 'text-brand-deep');
          }
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     4. SEARCH MODAL (CTRL + K)
     ------------------------------------------------------------------------ */
  function initSearchModal() {
    const modal = $('#searchModal');
    const card = $('#searchModalCard');
    const input = $('#searchInput');
    const body = $('#searchResultsBody');
    const openBtn = $('#openSearchBtn');
    const closeBtn = $('#closeSearchBtn');
    let activeKind = 'all';

    const items = [
      ...DATA.destinations.map((d) => ({
        kind: 'destination',
        title: d.name,
        sub: d.region,
        meta: d.categoryTag,
        image: d.image,
        blurb: d.shortDescription,
        route: `/destinations/${d.slug}`,
        hay: `${d.name} ${d.region} ${d.categoryTag} ${d.highlights.join(' ')}`.toLowerCase()
      })),
      ...DATA.tours.map((t) => ({
        kind: 'tour',
        title: t.title,
        sub: t.destinationsCovered.slice(0, 3).join(' → '),
        meta: t.duration,
        image: t.image,
        blurb: t.tagline,
        route: `/tours/${t.slug}`,
        hay: `${t.title} ${t.tagline} ${t.travelStyle} ${t.destinationsCovered.join(' ')}`.toLowerCase()
      })),
      ...DATA.experiences.map((x) => ({
        kind: 'experience',
        title: x.title,
        sub: x.location,
        meta: x.duration,
        image: x.image,
        blurb: x.tagline,
        route: '/experiences',
        hay: `${x.title} ${x.category} ${x.location} ${x.tagline}`.toLowerCase()
      }))
    ];

    const renderResults = () => {
      if (!body || !input) return;
      const q = input.value.trim().toLowerCase();

      if (!q) {
        const starters = DATA.destinations.slice(0, 4);
        body.innerHTML = `
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-deep-muted block mb-3">Popular searches</span>
            <div class="flex flex-wrap gap-2">
              ${['Sigiriya', 'Safari', 'Ella train', 'Beaches', 'Tea', 'Kandy']
                .map(
                  (chip) =>
                    `<button type="button" data-search-chip="${chip}" class="px-3.5 py-1.5 rounded-full bg-brand-sand-100 hover:bg-brand-coral hover:text-white text-xs font-bold text-brand-deep transition cursor-pointer">${chip}</button>`
                )
                .join('')}
            </div>
          </div>

          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-deep-muted block mb-3">Where travellers start</span>
            <div class="grid sm:grid-cols-2 gap-3">
              ${starters
                .map(
                  (s) => `
                <a href="#/destinations/${s.slug}" data-route="/destinations/${s.slug}" class="search-close-link flex items-center gap-3 p-2.5 rounded-2xl border border-brand-sand-200 hover:border-brand-coral transition">
                  <img src="${s.image}" alt="${esc(s.name)}" class="w-14 h-14 rounded-xl object-cover shrink-0" />
                  <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-brand-coral block">${esc(s.region)}</span>
                    <strong class="font-heading font-bold text-sm text-brand-deep">${esc(s.name)}</strong>
                  </div>
                </a>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="flex flex-wrap gap-2 pt-2 border-t border-brand-sand-200">
            <a href="#/plan-your-trip" data-route="/plan-your-trip" class="search-close-link px-4 py-2 rounded-full bg-brand-coral text-white text-xs font-bold">Plan my trip</a>
            <a href="#/map" data-route="/map" class="search-close-link px-4 py-2 rounded-full bg-brand-sand-100 text-brand-deep text-xs font-bold">Explore the map</a>
            <a href="#/contact" data-route="/contact" class="search-close-link px-4 py-2 rounded-full bg-brand-sand-100 text-brand-deep text-xs font-bold">Ask a local</a>
          </div>
        `;
        return;
      }

      const words = q.split(/\s+/);
      const matches = items
        .filter((it) => (activeKind === 'all' || it.kind === activeKind) && words.every((w) => it.hay.includes(w)))
        .slice(0, 12);

      if (!matches.length) {
        body.innerHTML = `<div class="py-10 text-center text-sm text-brand-deep-muted">No matches found for "<strong>${esc(
          q
        )}</strong>". Try "Sigiriya", "Ella", or "Safari".</div>`;
        return;
      }

      body.innerHTML = `
        <div class="space-y-2">
          ${matches
            .map(
              (m) => `
            <a href="#${m.route}" data-route="${m.route}" class="search-close-link flex items-center gap-4 p-3 rounded-2xl hover:bg-brand-sand-50 border border-transparent hover:border-brand-sand-200 transition">
              <img src="${m.image}" alt="${esc(m.title)}" class="w-16 h-14 rounded-xl object-cover shrink-0" />
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-brand-ocean">
                  <span>${esc(m.kind)}</span>
                  <span>·</span>
                  <span>${esc(m.meta)}</span>
                </div>
                <div class="font-heading font-bold text-base text-brand-deep truncate">${esc(m.title)}</div>
                <div class="text-xs text-brand-deep-muted truncate">${esc(m.blurb)}</div>
              </div>
              <i data-lucide="arrow-up-right" class="w-4 h-4 text-brand-coral shrink-0"></i>
            </a>
          `
            )
            .join('')}
        </div>
      `;
      refreshIcons();
    };

    const open = () => {
      if (!modal) return;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      renderResults();
      setTimeout(() => input?.focus(), 40);
    };

    const close = () => {
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    };

    openBtn?.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    modal?.addEventListener('click', (e) => {
      if (card && !card.contains(e.target)) close();
    });

    body?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-search-chip]');
      if (chip && input) {
        input.value = chip.getAttribute('data-search-chip') || '';
        renderResults();
      }
      if (e.target.closest('.search-close-link')) close();
    });

    $$('#searchKindTabs .search-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeKind = tab.getAttribute('data-kind') || 'all';
        $$('#searchKindTabs .search-tab').forEach((t) => {
          const on = t === tab;
          t.className = `search-tab px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
            on ? 'bg-brand-coral text-white' : 'bg-white/10 text-white/80 hover:bg-white/20'
          }`;
        });
        renderResults();
      });
    });

    input?.addEventListener('input', renderResults);

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      } else if (e.key === 'Escape') {
        close();
        closeMenuDrawer();
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. GALLERY LIGHTBOX
     ------------------------------------------------------------------------ */
  function openLightbox(list, index) {
    state.lightboxList = list;
    state.lightboxIdx = index;
    updateLightbox();
    const box = $('#galleryLightbox');
    if (box) {
      box.classList.remove('hidden');
      box.classList.add('flex');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    const box = $('#galleryLightbox');
    if (!box || box.classList.contains('hidden')) return;
    box.classList.add('hidden');
    box.classList.remove('flex');
    document.body.style.overflow = '';
  }

  function updateLightbox() {
    const item = state.lightboxList[state.lightboxIdx];
    if (!item) return;
    const img = $('#lightboxImg');
    if (img) {
      img.src = item.image;
      img.alt = item.title;
    }
    if ($('#lightboxCat')) $('#lightboxCat').textContent = item.category;
    if ($('#lightboxTitle')) $('#lightboxTitle').textContent = item.title;
    if ($('#lightboxLoc')) $('#lightboxLoc').textContent = item.location;
    if ($('#lightboxCaption')) $('#lightboxCaption').textContent = item.caption;
  }

  function initLightbox() {
    $('#closeLightboxBtn')?.addEventListener('click', closeLightbox);
    $('#prevLightboxBtn')?.addEventListener('click', () => {
      if (!state.lightboxList.length) return;
      state.lightboxIdx = (state.lightboxIdx - 1 + state.lightboxList.length) % state.lightboxList.length;
      updateLightbox();
    });
    $('#nextLightboxBtn')?.addEventListener('click', () => {
      if (!state.lightboxList.length) return;
      state.lightboxIdx = (state.lightboxIdx + 1) % state.lightboxList.length;
      updateLightbox();
    });
    document.addEventListener('keydown', (e) => {
      const box = $('#galleryLightbox');
      if (!box || box.classList.contains('hidden')) return;
      if (e.key === 'ArrowRight') $('#nextLightboxBtn')?.click();
      if (e.key === 'ArrowLeft') $('#prevLightboxBtn')?.click();
    });
  }

  /* ------------------------------------------------------------------------
     6. SHARED 4-STEP BOARDING PASS BUILDER HTML & LOGIC
     ------------------------------------------------------------------------ */
  const TRAVEL_STYLES = [
    'Culture & Heritage',
    'Wildlife & Safari',
    'Hill Country & Train',
    'Beaches & Coastal Relaxation',
    'Honeymoon & Romantic Getaway',
    'Active Outdoor Adventure',
    'Complete Island Highlights'
  ];

  const STAY_TIERS = [
    'Boutique & 4-Star Stays',
    '5-Star Luxury & Heritage Resorts',
    'Colonial Tea Bungalows & Eco Lodges',
    'Comfortable 3-Star Guest Houses'
  ];

  const BUDGETS = [
    '$600 - $1,000',
    '$1,000 - $2,000',
    '$2,000 - $3,500',
    '$3,500+ Luxury Experience',
    'Flexible / To Be Quoted'
  ];

  function renderBuilderSectionHTML(standalone = false) {
    const b = state.builder;
    const pct = computeBuilderProgress();
    const routeList = b.destinations.length ? b.destinations.join(' → ') : 'Custom route open';
    const datesSummary =
      b.arrival || b.departure ? `${b.arrival || 'Flexible'} → ${b.departure || 'Flexible'}` : 'Flexible dates';

    const waText = [
      'Hello Ceylora Travels! Here is my tailor-made Sri Lanka trip draft:',
      `• Destinations: ${routeList}`,
      `• Dates: ${datesSummary}`,
      `• Travellers: ${b.adults} Adults, ${b.children} Children`,
      `• Travel Style: ${b.style}`,
      `• Accommodation: ${b.stay}`,
      `• Budget / person: ${b.budget}`,
      b.fullName ? `• Name: ${b.fullName}` : '',
      b.email ? `• Email: ${b.email}` : '',
      b.phone ? `• Phone/WhatsApp: ${b.phone}` : '',
      b.notes ? `• Notes: ${b.notes}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    return `
      <section id="customize" class="py-20 lg:py-28 bg-brand-sand-50 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          ${
            !standalone
              ? `
          <div class="max-w-3xl mb-12">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-coral/15 text-brand-coral-dark text-xs font-bold tracking-wide mb-4">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
              Tailor-Made Travel Inquiry
            </span>
            <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
              Build your dream route <span class="text-gradient-sunset">in four quick steps.</span>
            </h2>
            <p class="text-brand-deep-muted text-sm sm:text-base mt-4 max-w-2xl">
              Watch your boarding pass fill in as you go. Our local specialists turn it into a day-by-day itinerary, with no payment needed.
            </p>
          </div>`
              : ''
          }

          <div class="grid lg:grid-cols-[1.25fr_1fr] gap-8 items-start">
            <!-- Left Interactive 4-Step Card -->
            <div class="rounded-[32px] bg-white border border-brand-sand-200 p-5 sm:p-8 shadow-sm">
              <!-- Step Tabs -->
              <div class="grid grid-cols-4 gap-2 mb-8">
                ${[
                  { n: 1, label: 'Where' },
                  { n: 2, label: 'When & who' },
                  { n: 3, label: 'Style' },
                  { n: 4, label: 'You' }
                ]
                  .map(
                    (s) => `
                  <button
                    type="button"
                    data-bstep="${s.n}"
                    class="py-2.5 px-2 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      b.step === s.n
                        ? 'bg-brand-deep text-white shadow-md'
                        : 'bg-brand-sand-100 text-brand-deep-muted hover:text-brand-deep'
                    }"
                  >
                    <span class="${b.step === s.n ? 'text-brand-sunlight' : 'text-brand-coral'}">0${s.n}</span>
                    <span class="hidden sm:inline">${s.label}</span>
                  </button>`
                  )
                  .join('')}
              </div>

              <!-- Step 1: Where -->
              ${
                b.step === 1
                  ? `
                <div>
                  <h3 class="text-2xl sm:text-3xl font-black font-heading text-brand-deep">Where would you love to go?</h3>
                  <p class="text-sm text-brand-deep-muted mt-1 mb-6">Pick as many as you like, or skip and we’ll suggest a route.</p>
                  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    ${DATA.destinations
                      .map((dest) => {
                        const sel = b.destinations.includes(dest.name);
                        return `
                        <button
                          type="button"
                          data-bdest="${esc(dest.name)}"
                          class="group relative h-28 rounded-2xl overflow-hidden text-left border-2 transition cursor-pointer ${
                            sel ? 'border-brand-coral ring-2 ring-brand-coral/30' : 'border-transparent hover:border-brand-sand-300'
                          }"
                        >
                          <img src="${dest.image}" alt="${esc(dest.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                          <span class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/90 via-brand-deep-dark/20 to-transparent"></span>
                          <span class="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            sel ? 'bg-brand-coral text-white' : 'bg-black/45 text-white/80'
                          }">${sel ? '✓' : '+'}</span>
                          <span class="absolute bottom-2 left-2.5 right-2 text-xs font-bold text-white leading-tight">${esc(dest.name)}</span>
                        </button>`;
                      })
                      .join('')}
                  </div>
                </div>`
                  : ''
              }

              <!-- Step 2: When & Who -->
              ${
                b.step === 2
                  ? `
                <div class="space-y-6">
                  <div>
                    <h3 class="text-2xl sm:text-3xl font-black font-heading text-brand-deep">When, and who’s coming?</h3>
                    <p class="text-sm text-brand-deep-muted mt-1">Rough dates are perfect. We’ll check seasons and availability.</p>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-4">
                    <label class="block">
                      <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-1.5">Arrival</span>
                      <input type="date" id="bArrival" value="${esc(b.arrival)}" class="w-full rounded-2xl border border-brand-sand-300 bg-brand-sand-50 px-4 py-3 text-sm font-semibold text-brand-deep focus:outline-none focus:border-brand-coral" />
                    </label>
                    <label class="block">
                      <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-1.5">Departure</span>
                      <input type="date" id="bDeparture" value="${esc(b.departure)}" class="w-full rounded-2xl border border-brand-sand-300 bg-brand-sand-50 px-4 py-3 text-sm font-semibold text-brand-deep focus:outline-none focus:border-brand-coral" />
                    </label>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-4">
                    <div class="flex items-center justify-between p-4 rounded-2xl bg-brand-sand-50 border border-brand-sand-200">
                      <div>
                        <strong class="block text-sm font-bold text-brand-deep">Adults</strong>
                        <span class="text-xs text-brand-deep-muted">Age 12+</span>
                      </div>
                      <div class="flex items-center gap-3">
                        <button type="button" data-bcount="adults:-1" class="w-8 h-8 rounded-full bg-white border border-brand-sand-300 font-bold text-brand-deep cursor-pointer">−</button>
                        <strong class="text-base font-bold w-4 text-center">${b.adults}</strong>
                        <button type="button" data-bcount="adults:1" class="w-8 h-8 rounded-full bg-brand-deep text-white font-bold cursor-pointer">+</button>
                      </div>
                    </div>
                    <div class="flex items-center justify-between p-4 rounded-2xl bg-brand-sand-50 border border-brand-sand-200">
                      <div>
                        <strong class="block text-sm font-bold text-brand-deep">Children</strong>
                        <span class="text-xs text-brand-deep-muted">Under 12</span>
                      </div>
                      <div class="flex items-center gap-3">
                        <button type="button" data-bcount="children:-1" class="w-8 h-8 rounded-full bg-white border border-brand-sand-300 font-bold text-brand-deep cursor-pointer">−</button>
                        <strong class="text-base font-bold w-4 text-center">${b.children}</strong>
                        <button type="button" data-bcount="children:1" class="w-8 h-8 rounded-full bg-brand-deep text-white font-bold cursor-pointer">+</button>
                      </div>
                    </div>
                  </div>
                  <p class="text-xs text-brand-ocean font-semibold bg-brand-ocean-50 border border-brand-ocean/20 rounded-xl px-4 py-3">
                    Every journey is private: just your group, your own vehicle and chauffeur-guide.
                  </p>
                </div>`
                  : ''
              }

              <!-- Step 3: Style -->
              ${
                b.step === 3
                  ? `
                <div class="space-y-6">
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-2.5">What’s your travel style?</span>
                    <div class="flex flex-wrap gap-2">
                      ${TRAVEL_STYLES.map(
                        (s) => `
                        <button type="button" data-bopt="style:${esc(s)}" class="px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                          b.style === s
                            ? 'bg-brand-deep border-brand-deep text-white'
                            : 'bg-brand-sand-50 border-brand-sand-200 text-brand-deep hover:border-brand-coral'
                        }">${esc(s)}</button>`
                      ).join('')}
                    </div>
                  </div>
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-2.5">Where you’ll stay</span>
                    <div class="grid sm:grid-cols-2 gap-2.5">
                      ${STAY_TIERS.map(
                        (s) => `
                        <button type="button" data-bopt="stay:${esc(s)}" class="p-3.5 rounded-2xl text-left text-xs font-bold border transition cursor-pointer ${
                          b.stay === s
                            ? 'bg-brand-deep border-brand-deep text-white'
                            : 'bg-brand-sand-50 border-brand-sand-200 text-brand-deep hover:border-brand-coral'
                        }">${esc(s)}</button>`
                      ).join('')}
                    </div>
                  </div>
                  <div>
                    <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-2.5">Budget per person</span>
                    <div class="flex flex-wrap gap-2">
                      ${BUDGETS.map(
                        (bg) => `
                        <button type="button" data-bopt="budget:${esc(bg)}" class="px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                          b.budget === bg
                            ? 'bg-brand-coral border-brand-coral text-white'
                            : 'bg-brand-sand-50 border-brand-sand-200 text-brand-deep hover:border-brand-coral'
                        }">${esc(bg)}</button>`
                      ).join('')}
                    </div>
                  </div>
                </div>`
                  : ''
              }

              <!-- Step 4: You -->
              ${
                b.step === 4
                  ? `
                <div class="space-y-5">
                  <div>
                    <h3 class="text-2xl sm:text-3xl font-black font-heading text-brand-deep">Where should we send your plan?</h3>
                    <p class="text-sm text-brand-deep-muted mt-1">We reply with a tailored proposal. No payment, no obligation.</p>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-4">
                    <label class="block">
                      <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-1.5">Full name *</span>
                      <input type="text" id="bFullName" value="${esc(b.fullName)}" placeholder="e.g. Sarah Jenkins" class="w-full rounded-2xl border border-brand-sand-300 bg-brand-sand-50 px-4 py-3 text-sm text-brand-deep focus:outline-none focus:border-brand-coral" />
                    </label>
                    <label class="block">
                      <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-1.5">Email *</span>
                      <input type="email" id="bEmail" value="${esc(b.email)}" placeholder="sarah@example.com" class="w-full rounded-2xl border border-brand-sand-300 bg-brand-sand-50 px-4 py-3 text-sm text-brand-deep focus:outline-none focus:border-brand-coral" />
                    </label>
                    <label class="block sm:col-span-2">
                      <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-1.5">WhatsApp / phone *</span>
                      <input type="tel" id="bPhone" value="${esc(b.phone)}" placeholder="+44 7911 123456" class="w-full rounded-2xl border border-brand-sand-300 bg-brand-sand-50 px-4 py-3 text-sm text-brand-deep focus:outline-none focus:border-brand-coral" />
                    </label>
                    <label class="block sm:col-span-2">
                      <span class="text-xs font-bold uppercase tracking-wider text-brand-deep-muted block mb-1.5">Anything special? (optional)</span>
                      <textarea id="bNotes" rows="3" placeholder="Must-dos, dietary needs, an anniversary surprise..." class="w-full rounded-2xl border border-brand-sand-300 bg-brand-sand-50 px-4 py-3 text-sm text-brand-deep focus:outline-none focus:border-brand-coral">${esc(b.notes)}</textarea>
                    </label>
                  </div>
                  ${
                    b.submitted
                      ? `<div class="rounded-2xl bg-brand-palm-50 border border-brand-palm text-brand-palm-deep p-4 text-sm font-semibold">
                          Your trip draft is ready! Send it directly via WhatsApp or Email below and our Negombo specialists will reply shortly.
                        </div>`
                      : ''
                  }
                </div>`
                  : ''
              }

              <!-- Step Navigation -->
              <div class="mt-8 pt-6 border-t border-brand-sand-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  id="bPrevBtn"
                  ${b.step === 1 ? 'disabled' : ''}
                  class="px-5 py-2.5 rounded-full border border-brand-sand-300 text-xs font-bold text-brand-deep disabled:opacity-40 cursor-pointer"
                >
                  ← Previous
                </button>
                ${
                  b.step < 4
                    ? `<button type="button" id="bNextBtn" class="px-6 py-3 rounded-full bg-brand-coral hover:bg-brand-coral-dark text-white text-xs font-bold tracking-wide transition cursor-pointer">
                        Next step →
                      </button>`
                    : `<button type="button" id="bSubmitBtn" class="px-6 py-3 rounded-full bg-brand-coral hover:bg-brand-coral-dark text-white text-xs font-bold tracking-wide transition cursor-pointer">
                        Send my trip request →
                      </button>`
                }
              </div>
            </div>

            <!-- Right Live Boarding Pass Preview -->
            <aside class="lg:sticky lg:top-24 rounded-[32px] bg-brand-deep-dark text-white p-6 sm:p-7 shadow-[0_30px_80px_-20px_rgba(23,36,46,0.55)] grain">
              <div class="flex items-center justify-between gap-2 pb-4 border-b border-dashed border-white/15">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-sunlight block">Boarding pass · Your trip</span>
                  <strong class="font-heading font-extrabold text-sm">FSL-DRAFT · Live preview</strong>
                </div>
                <span class="px-3 py-1 rounded-full bg-brand-coral/20 border border-brand-coral/40 text-brand-coral-light text-xs font-bold">${pct}%</span>
              </div>

              <div class="py-5 flex items-center justify-between gap-3">
                <div>
                  <div class="font-heading font-black text-3xl text-white">YOU</div>
                  <div class="text-[11px] text-white/55">Home</div>
                </div>
                <div class="flex-1 flex items-center gap-2 px-2">
                  <span class="h-[2px] flex-1 border-t-2 border-dashed border-white/25"></span>
                  <i data-lucide="plane" class="w-4 h-4 text-brand-sunlight"></i>
                  <span class="h-[2px] flex-1 border-t-2 border-dashed border-white/25"></span>
                </div>
                <div class="text-right">
                  <div class="font-heading font-black text-3xl text-brand-coral">CMB</div>
                  <div class="text-[11px] text-white/55">Colombo</div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3 text-xs py-4 border-y border-dashed border-white/15">
                <div>
                  <span class="text-[10px] uppercase tracking-wider text-white/50 block">Traveller</span>
                  <strong class="font-bold text-white">${esc(b.fullName || 'Curious traveller')}</strong>
                </div>
                <div>
                  <span class="text-[10px] uppercase tracking-wider text-white/50 block">Dates</span>
                  <strong class="font-bold text-white">${esc(datesSummary)}</strong>
                </div>
                <div>
                  <span class="text-[10px] uppercase tracking-wider text-white/50 block">Travellers</span>
                  <strong class="font-bold text-white">${b.adults} Adults${b.children ? `, ${b.children} Kids` : ''}</strong>
                </div>
                <div>
                  <span class="text-[10px] uppercase tracking-wider text-white/50 block">Style</span>
                  <strong class="font-bold text-brand-sunlight">${esc(b.style)}</strong>
                </div>
                <div class="col-span-2">
                  <span class="text-[10px] uppercase tracking-wider text-white/50 block">Stay · Budget</span>
                  <strong class="font-bold text-white">${esc(b.stay)} · ${esc(b.budget)}</strong>
                </div>
              </div>

              <div class="py-4">
                <span class="text-[10px] uppercase tracking-wider text-white/50 block mb-2">Your route (${b.destinations.length} stops)</span>
                <div class="flex flex-wrap gap-1.5">
                  ${
                    b.destinations.length
                      ? b.destinations
                          .map(
                            (d) =>
                              `<span class="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold">${esc(d)}</span>`
                          )
                          .join('')
                      : `<span class="text-xs text-white/60">No destinations locked yet — we'll curate a classic route.</span>`
                  }
                </div>
              </div>

              <div class="pt-2 space-y-2.5">
                <a
                  href="https://wa.me/94771234567?text=${encodeURIComponent(waText)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs tracking-wide transition"
                >
                  <i data-lucide="message-circle" class="w-4 h-4"></i>
                  <span>Send Proposal via WhatsApp</span>
                </a>
                <a
                  href="mailto:hello@ceyloratravels.com?subject=${encodeURIComponent(
                    'Tailor-Made Sri Lanka Inquiry (FSL-DRAFT)'
                  )}&body=${encodeURIComponent(waText)}"
                  class="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs tracking-wide transition"
                >
                  <i data-lucide="mail" class="w-4 h-4 text-brand-sunlight"></i>
                  <span>Email Boarding Pass</span>
                </a>
              </div>
              <p class="mt-3 text-center text-[11px] text-white/45">Live preview, updating as you plan</p>
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function computeBuilderProgress() {
    const b = state.builder;
    let score = 14;
    if (b.destinations.length > 0) score += 26;
    if (b.arrival || b.departure) score += 15;
    if (b.style) score += 15;
    if (b.stay) score += 10;
    if (b.fullName && b.email) score += 20;
    return Math.min(100, score);
  }

  function wireBuilderEvents(container, standalone) {
    const rerender = () => {
      const mount = $('#builderMount', container);
      if (mount) {
        mount.innerHTML = renderBuilderSectionHTML(standalone);
        refreshIcons();
        wireBuilderEvents(container, standalone);
      }
    };

    $$('[data-bstep]', container).forEach((btn) =>
      btn.addEventListener('click', () => {
        state.builder.step = Number(btn.getAttribute('data-bstep'));
        rerender();
      })
    );
    $('#bPrevBtn', container)?.addEventListener('click', () => {
      state.builder.step = Math.max(1, state.builder.step - 1);
      rerender();
    });
    $('#bNextBtn', container)?.addEventListener('click', () => {
      state.builder.step = Math.min(4, state.builder.step + 1);
      rerender();
    });
    $('#bSubmitBtn', container)?.addEventListener('click', () => {
      state.builder.submitted = true;
      rerender();
    });

    $$('[data-bdest]', container).forEach((btn) =>
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-bdest');
        const idx = state.builder.destinations.indexOf(name);
        if (idx >= 0) state.builder.destinations.splice(idx, 1);
        else state.builder.destinations.push(name);
        rerender();
      })
    );

    $$('[data-bcount]', container).forEach((btn) =>
      btn.addEventListener('click', () => {
        const [field, deltaStr] = btn.getAttribute('data-bcount').split(':');
        const delta = Number(deltaStr);
        if (field === 'adults') {
          state.builder.adults = Math.max(1, state.builder.adults + delta);
        } else {
          state.builder.children = Math.max(0, state.builder.children + delta);
        }
        rerender();
      })
    );

    $$('[data-bopt]', container).forEach((btn) =>
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-bopt').indexOf(':');
        const key = btn.getAttribute('data-bopt').slice(0, idx);
        const val = btn.getAttribute('data-bopt').slice(idx + 1);
        state.builder[key] = val;
        rerender();
      })
    );

    $('#bArrival', container)?.addEventListener('change', (e) => {
      state.builder.arrival = e.target.value;
      rerender();
    });
    $('#bDeparture', container)?.addEventListener('change', (e) => {
      state.builder.departure = e.target.value;
      rerender();
    });

    const syncLiveField = (sel, key) => {
      $(sel, container)?.addEventListener('input', (e) => {
        state.builder[key] = e.target.value;
      });
      $(sel, container)?.addEventListener('blur', rerender);
    };
    syncLiveField('#bFullName', 'fullName');
    syncLiveField('#bEmail', 'email');
    syncLiveField('#bPhone', 'phone');
    syncLiveField('#bNotes', 'notes');
  }

  /* ------------------------------------------------------------------------
     7. HOME VIEW RENDERER (ALL 13 EXACT CEYLORA SECTIONS)
     ------------------------------------------------------------------------ */
  function renderHomePage() {
    const out = $('#mainOutlet');
    if (!out) return;

    const featuredTours = DATA.tours.slice(0, 4);
    const toneClasses = {
      sand: 'bg-white/10 border-white/15',
      ocean: 'bg-brand-ocean/25 border-brand-turquoise/30',
      ivory: 'bg-brand-ivory text-brand-deep border-transparent',
      coral: 'bg-brand-coral/20 border-brand-coral/35',
      palm: 'bg-brand-palm/20 border-brand-palm/35',
      sunlight: 'bg-brand-sunlight/20 border-brand-sunlight/35'
    };

    out.innerHTML = `
      <!-- SECTION 1: HERO CINEMA -->
      <section id="hero-cinema" class="relative h-[100svh] min-h-[620px] bg-brand-deep-dark text-white overflow-hidden">
        <div id="heroSlidesLayer" class="absolute inset-0"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/95 via-brand-deep-dark/45 to-brand-deep-dark/45 pointer-events-none"></div>
        <div class="absolute inset-0 bg-gradient-to-r from-brand-deep-dark/85 via-brand-deep-dark/30 to-transparent pointer-events-none"></div>

        <!-- Top-Right Slide Index Counter -->
        <div class="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 flex justify-end pointer-events-none">
          <div class="font-heading font-black flex items-baseline gap-1.5">
            <span id="heroCounterNum" class="text-5xl sm:text-7xl text-brand-sunlight leading-none">01</span>
            <span class="text-base sm:text-xl text-white/60">/ 05</span>
          </div>
        </div>

        <!-- Editorial Copy + Bottom Thumbnail Selector Strip -->
        <div class="absolute inset-x-0 bottom-0 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-5 sm:pb-8 flex flex-col gap-6 sm:gap-8">
          <div class="max-w-2xl">
            <div class="flex flex-wrap items-center gap-2.5 mb-3">
              <span id="heroBadge" class="ribbon-notch-left inline-flex items-center gap-2 pl-4 pr-4 py-1.5 bg-brand-sunlight text-brand-deep-dark text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.14em] shadow-md">
                <span class="w-1.5 h-1.5 rounded-full bg-brand-coral"></span>
                <span id="heroBadgeText">UNESCO SKY CITADEL · 5TH CENTURY</span>
              </span>
              <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-deep-dark/65 backdrop-blur-md border border-white/20 text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-white">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-brand-sunlight"></i>
                <span id="heroLocationText">CENTRAL SRI LANKA</span>
              </span>
            </div>

            <h1 id="heroTitle" class="font-heading font-black uppercase text-5xl sm:text-7xl lg:text-8xl tracking-tight leading-[0.92] text-white drop-shadow-md">
              SIGIRIYA
            </h1>

            <p id="heroDesc" class="mt-3 sm:mt-4 text-sm sm:text-lg text-white/90 leading-relaxed max-w-xl">
              Discover the ancient rock fortress rising sheer above tropical forests, with royal water gardens and celestial frescoes.
            </p>

            <div class="mt-5 sm:mt-6 flex flex-wrap items-center gap-3">
              <a
                id="heroExploreLink"
                href="#/destinations/sigiriya"
                data-route="/destinations/sigiriya"
                class="inline-flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-brand-coral hover:bg-brand-coral-dark text-white font-bold text-sm shadow-lg transition"
              >
                <span>Explore destination</span>
                <span class="w-8 h-8 rounded-full bg-white text-brand-coral flex items-center justify-center">
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </span>
              </a>

              <a
                id="heroToursLink"
                href="#/tours"
                data-route="/tours"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-brand-deep-dark/65 hover:bg-brand-deep-dark backdrop-blur-md border border-white/25 text-white font-bold text-sm transition"
              >
                <i data-lucide="compass" class="w-4 h-4 text-brand-sunlight"></i>
                <span>Discover tours</span>
              </a>

              <button
                id="heroBookmarkBtn"
                type="button"
                title="Save destination"
                aria-label="Save destination"
                class="w-11 h-11 rounded-full bg-brand-deep-dark/65 hover:bg-brand-coral backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition cursor-pointer"
              >
                <i data-lucide="bookmark" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- 5-Thumbnail Bottom Selector Strip -->
          <div class="pt-2 border-t border-white/15 pr-16 xl:pr-20">
            <div class="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/60 mb-2.5 font-bold">
              <span>Choose a destination</span>
              <span class="hidden sm:inline">01 — 05</span>
            </div>
            <div id="heroThumbBar" class="grid grid-cols-5 gap-2 sm:gap-3">
              ${DATA.heroSlides
                .map(
                  (sl, idx) => `
                <button
                  type="button"
                  data-hero-idx="${idx}"
                  class="hero-thumb-btn group text-left rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
                    idx === 0
                      ? 'bg-white/15 border-brand-coral/80 backdrop-blur-md'
                      : 'bg-brand-deep-dark/55 border-white/10 hover:bg-white/10'
                  }"
                >
                  <div class="h-1 w-full rounded-full bg-white/15 overflow-hidden mb-1.5">
                    <div class="hero-thumb-fill h-full bg-brand-coral" style="width: 0%;"></div>
                  </div>
                  <div class="flex items-center gap-2">
                    <img src="${sl.thumb}" alt="${esc(sl.name)}" class="w-9 h-8 sm:w-12 sm:h-10 rounded-lg object-cover shrink-0" />
                    <div class="min-w-0 hidden sm:block">
                      <span class="block text-[10px] font-bold text-brand-sunlight leading-none">${sl.num}</span>
                      <strong class="block font-heading font-extrabold text-xs text-white truncate mt-1">${esc(sl.shortName)}</strong>
                    </div>
                  </div>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2: OUR PHILOSOPHY ("DISCOVER THE MANY SIDES OF SRI LANKA") -->
      <section id="about" class="py-24 lg:py-28 bg-white relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-coral/15 text-brand-coral-dark text-xs font-bold tracking-wide mb-4">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                Our Philosophy
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
                Discover the many sides of <span class="text-gradient-sunset">Sri Lanka.</span>
              </h2>
              <p class="text-brand-deep-muted text-sm sm:text-base mt-5 leading-relaxed max-w-xl">
                At Ceylora Travels, travel is about more than beautiful places. It’s the people, culture, flavours and moments in between. Pick a side, or let us weave them all into one journey.
              </p>

              <!-- 01-05 Interactive Selector Buttons -->
              <div id="philosophyList" class="mt-8 space-y-2.5">
                ${DATA.philosophySides
                  .map(
                    (side, idx) => `
                  <button
                    type="button"
                    data-side-idx="${idx}"
                    class="w-full text-left p-4 rounded-2xl border transition flex items-start gap-4 cursor-pointer ${
                      idx === 0
                        ? 'bg-brand-deep text-white border-brand-deep shadow-lg'
                        : 'bg-brand-sand-50 hover:bg-brand-sand-100 text-brand-deep border-brand-sand-200'
                    }"
                  >
                    <span class="font-heading font-black text-sm ${idx === 0 ? 'text-brand-sunlight' : 'text-brand-coral'}">${side.num}</span>
                    <div>
                      <strong class="font-heading font-extrabold text-base block">${esc(side.title)}</strong>
                      <span class="text-xs ${idx === 0 ? 'text-white/75' : 'text-brand-deep-muted'}">${esc(side.description)}</span>
                    </div>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Right Interactive Preview Card -->
            <div class="relative">
              <div class="rounded-[34px] overflow-hidden shadow-2xl border border-brand-sand-200 bg-brand-deep-dark relative aspect-[4/5]">
                <img id="philosophyPreviewImg" src="${DATA.philosophySides[0].image}" alt="Sri Lanka" class="w-full h-full object-cover transition duration-700" />
                <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark via-brand-deep-dark/45 to-black/25"></div>
                <div class="absolute top-6 left-6">
                  <span class="px-4 py-1.5 rounded-full bg-brand-sunlight text-brand-deep-dark font-heading font-extrabold text-xs shadow-md">
                    Ayubowan!
                  </span>
                </div>
                <div class="absolute bottom-6 left-6 right-6 text-white">
                  <span id="philosophyLocTag" class="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-sunlight block mb-1">
                    ${esc(DATA.philosophySides[0].locationTag)}
                  </span>
                  <h3 id="philosophyPreviewTitle" class="text-3xl font-black font-heading">${esc(DATA.philosophySides[0].title)} Sri Lanka</h3>
                </div>
              </div>
            </div>
          </div>

          <!-- Stats & Guarantees Strip -->
          <div class="mt-14 grid grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,0.7fr))_repeat(2,minmax(0,1.3fr))_auto] gap-3 items-center rounded-[28px] bg-brand-deep-dark text-white p-4 sm:p-6 grain">
            <div class="px-3 py-2">
              <strong class="block font-heading font-black text-2xl sm:text-3xl text-brand-sunlight">12</strong>
              <span class="text-xs text-white/70">Destinations</span>
            </div>
            <div class="px-3 py-2">
              <strong class="block font-heading font-black text-2xl sm:text-3xl text-brand-coral">8</strong>
              <span class="text-xs text-white/70">Tour packages</span>
            </div>
            <div class="px-3 py-2">
              <strong class="block font-heading font-black text-2xl sm:text-3xl text-brand-palm">24/7</strong>
              <span class="text-xs text-white/70">Local support</span>
            </div>

            <div class="col-span-3 sm:col-span-1 hidden sm:flex items-center gap-3 px-3">
              <span class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <i data-lucide="compass" class="w-5 h-5 text-brand-coral"></i>
              </span>
              <span class="text-xs">
                <strong class="block font-bold text-sm">Journeys shaped for you</strong>
                <span class="text-white/60">Built around your dates &amp; interests</span>
              </span>
            </div>

            <div class="col-span-3 sm:col-span-1 hidden sm:flex items-center gap-3 px-3">
              <span class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <i data-lucide="shield-check" class="w-5 h-5 text-brand-palm"></i>
              </span>
              <span class="text-xs">
                <strong class="block font-bold text-sm">Local coordination</strong>
                <span class="text-white/60">One point of contact throughout</span>
              </span>
            </div>

            <a
              href="#/about"
              data-route="/about"
              class="col-span-3 lg:col-span-1 inline-flex items-center justify-center gap-3 rounded-2xl bg-brand-coral hover:bg-brand-coral-dark px-6 py-4 font-extrabold text-sm whitespace-nowrap transition"
            >
              <span>Read our story</span>
              <span class="w-7 h-7 rounded-full bg-white text-brand-coral flex items-center justify-center">
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </span>
            </a>
          </div>
        </div>
      </section>

      <!-- SECTION 3: ISLAND HIGHLIGHTS (ILLUSTRATED MAP + PIN EXPLORER) -->
      <section id="destinations" class="py-20 lg:py-24 bg-[#FFF9F0] relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid lg:grid-cols-[1fr_auto] items-end gap-6 mb-8">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-ocean/15 text-brand-ocean text-xs font-bold tracking-wide mb-4">
                <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
                Island Highlights
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
                Explore <span class="text-gradient-sunset">Sri Lanka</span>
              </h2>
              <p class="text-brand-deep-muted text-sm sm:text-base mt-4 max-w-md">
                Take the island tour, or tap any pin on the map to fly there.
              </p>
            </div>
            <a href="#/destinations" data-route="/destinations" class="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-brand-deep text-white font-bold text-sm justify-self-start lg:justify-self-auto">
              <span>All 12 destinations</span>
              <span class="w-9 h-9 rounded-full bg-brand-coral flex items-center justify-center">
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </span>
            </a>
          </div>

          <!-- Filter Tabs -->
          <div id="mapFilterTabs" class="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
            ${['All', 'Culture & Heritage', 'Wildlife', 'Mountains', 'Beaches']
              .map(
                (cat) => `
              <button
                type="button"
                data-map-cat="${cat}"
                class="px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  state.mapFilter === cat
                    ? 'bg-brand-deep text-white'
                    : 'bg-white border border-brand-sand-200 text-brand-deep-muted hover:text-brand-deep'
                }"
              >
                ${cat}
              </button>`
              )
              .join('')}
          </div>

          <!-- Map + Spotlight Card -->
          <div class="grid lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] rounded-[36px] overflow-hidden bg-brand-deep-dark shadow-[0_50px_100px_-40px_rgba(23,36,46,0.6)]">
            <!-- Left Illustrated Map Stage -->
            <div class="relative py-4 px-3 lg:py-5 lg:px-4 bg-[#E2ECF0] flex items-center justify-center">
              <div class="relative w-full max-w-[420px] aspect-[682/1024] mx-auto">
                <img src="images/sri-lanka-illustrated-map.jpg" alt="Illustrated map of Sri Lanka" class="w-full h-full object-cover rounded-2xl" />
                <svg id="mapArcSvg" viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 w-full h-full pointer-events-none z-10"></svg>
                <div id="mapPinsOverlay" class="absolute inset-0 z-20"></div>
              </div>
              <a href="#/map" data-route="/map" class="absolute bottom-4 left-4 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-deep text-white text-xs font-bold shadow-lg hover:bg-brand-coral transition">
                <i data-lucide="compass" class="w-3.5 h-3.5 text-brand-sunlight"></i>
                <span>Full GPS map</span>
              </a>
            </div>

            <!-- Right Destination Spotlight -->
            <div id="mapSpotlightPane" class="flex flex-col justify-between p-6 sm:p-10 text-white"></div>
          </div>

          <!-- Bottom Numbered Quick-Jump Strip -->
          <div id="mapQuickStrip" class="mt-5 flex gap-2 overflow-x-auto no-scrollbar pb-2"></div>
        </div>
      </section>

      <!-- SECTION 4: FEATURED TOUR PACKAGES -->
      <section class="py-20 lg:py-24 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid lg:grid-cols-[1fr_auto] items-end gap-6 mb-10">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-coral/15 text-brand-coral-dark text-xs font-bold tracking-wide mb-4">
                <i data-lucide="compass" class="w-3.5 h-3.5"></i>
                Signature Itineraries
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
                Featured <span class="text-gradient-sunset">Tour Packages</span>
              </h2>
              <p class="text-brand-deep-muted text-sm sm:text-base mt-4 max-w-xl">
                Carefully paced private itineraries with chauffeur-guides, handpicked boutique hotels and seamless local transport.
              </p>
            </div>
            <a href="#/tours" data-route="/tours" class="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-brand-deep text-white font-bold text-sm justify-self-start lg:justify-self-auto">
              <span>View all packages</span>
              <span class="w-9 h-9 rounded-full bg-brand-coral flex items-center justify-center">
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </span>
            </a>
          </div>

          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            ${featuredTours
              .map(
                (t) => `
              <article class="group rounded-[28px] bg-brand-sand-50 border border-brand-sand-200 overflow-hidden flex flex-col hover:shadow-xl transition duration-500">
                <div class="relative h-56 overflow-hidden">
                  <img src="${t.image}" alt="${esc(t.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                  <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/80 via-transparent to-black/25"></div>
                  <div class="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span class="px-3 py-1 rounded-full bg-brand-sunlight text-brand-deep-dark text-[10px] font-extrabold uppercase tracking-wider">${esc(t.badge)}</span>
                    <span class="px-3 py-1 rounded-full bg-brand-deep-dark/75 text-white text-[10px] font-bold">${esc(t.duration)}</span>
                  </div>
                  <div class="absolute bottom-3 left-4 right-4 text-white">
                    <span class="text-[10px] uppercase tracking-wider text-white/75 font-bold block">Sample estimate*</span>
                    <span class="font-heading font-black text-xl">${esc(t.priceEstimate)}</span>
                    <span class="text-[10px] text-white/70"> / person</span>
                  </div>
                </div>
                <div class="p-5 flex-1 flex flex-col">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-brand-ocean">${esc(t.travelStyle)}</span>
                  <h3 class="font-heading font-extrabold text-xl text-brand-deep mt-1">${esc(t.title)}</h3>
                  <p class="text-xs text-brand-coral-dark font-semibold mt-1.5">${esc(t.destinationsCovered.join(' • '))}</p>
                  <ul class="mt-4 space-y-1.5 text-xs text-brand-deep-muted">
                    ${t.highlights
                      .slice(0, 3)
                      .map(
                        (h) => `
                      <li class="flex items-start gap-2">
                        <span class="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-coral shrink-0"></span>
                        <span>${esc(h)}</span>
                      </li>`
                      )
                      .join('')}
                  </ul>
                  <div class="mt-auto pt-5 flex items-center gap-2">
                    <a href="#/tours/${t.slug}" data-route="/tours/${t.slug}" class="flex-1 text-center py-2.5 px-3 rounded-full bg-brand-deep hover:bg-brand-ocean text-white text-xs font-bold transition">
                      View details
                    </a>
                    <button type="button" data-enquire-tour="${esc(t.title)}" class="py-2.5 px-4 rounded-full bg-brand-coral/15 hover:bg-brand-coral text-brand-coral-dark hover:text-white text-xs font-bold transition cursor-pointer">
                      Enquire
                    </button>
                  </div>
                </div>
              </article>`
              )
              .join('')}
          </div>

          <div class="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-brand-sand-200">
            <p class="text-xs text-brand-deep-muted max-w-2xl">
              *Sample estimate per person, double occupancy. Every itinerary is tailor-made, so the final price follows your dates, pace and hotel tier.
            </p>
            <a href="#/plan-your-trip" data-route="/plan-your-trip" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-coral text-white font-bold text-xs hover:bg-brand-coral-dark transition">
              <span>Create a custom trip</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </a>
          </div>
        </div>
      </section>

      <!-- SECTION 5: WHY TRAVEL WITH CEYLORA TRAVELS? -->
      <section class="py-20 lg:py-24 bg-brand-deep-dark text-white grain relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-brand-sunlight text-xs font-bold tracking-wide mb-4">
                Personalised Island Travel
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight leading-[0.95]">
                Why travel with <span class="text-gradient-sunset">Ceylora Travels?</span>
              </h2>
            </div>
            <p class="text-white/70 text-sm sm:text-base max-w-sm lg:text-right">
              Genuine hospitality, seamless private logistics and personal curation that turn an island holiday into lifelong memories.
            </p>
          </div>

          <!-- Bento Grid: 6 USP cards + 3 Editorial Photos + Ready CTA -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${DATA.whyCards
              .slice(0, 3)
              .map(
                (w) => `
              <div class="rounded-[26px] border p-6 flex flex-col justify-between min-h-[220px] ${toneClasses[w.tone]}">
                <span class="font-heading font-black text-2xl ${w.tone === 'ivory' ? 'text-brand-coral' : 'text-brand-sunlight'}">${w.num}</span>
                <div>
                  <h3 class="font-heading font-extrabold text-xl mb-2">${esc(w.title)}</h3>
                  <p class="text-xs leading-relaxed ${w.tone === 'ivory' ? 'text-brand-deep-muted' : 'text-white/75'}">${esc(w.desc)}</p>
                </div>
              </div>`
              )
              .join('')}

            <div class="rounded-[26px] overflow-hidden min-h-[220px] relative">
              <img src="images/ceylon-sunrise-entrance-bg.jpg" alt="Ceylon sunrise" loading="lazy" class="w-full h-full object-cover" />
            </div>

            <div class="rounded-[26px] overflow-hidden min-h-[220px] relative">
              <img src="images/destinations/ella-nine-arch-train.png" alt="Ella Nine Arch train" loading="lazy" class="w-full h-full object-cover" />
            </div>

            ${DATA.whyCards
              .slice(3, 6)
              .map(
                (w) => `
              <div class="rounded-[26px] border p-6 flex flex-col justify-between min-h-[220px] ${toneClasses[w.tone]}">
                <span class="font-heading font-black text-2xl text-brand-sunlight">${w.num}</span>
                <div>
                  <h3 class="font-heading font-extrabold text-xl mb-2">${esc(w.title)}</h3>
                  <p class="text-xs leading-relaxed text-white/75">${esc(w.desc)}</p>
                </div>
              </div>`
              )
              .join('')}

            <div class="rounded-[26px] overflow-hidden min-h-[220px] relative sm:col-span-2">
              <img src="images/experiences/kandy-esala-perahera.jpg" alt="Kandy Esala Perahera" loading="lazy" class="w-full h-full object-cover" />
            </div>

            <div class="rounded-[26px] bg-gradient-to-br from-brand-coral to-brand-coral-dark p-6 sm:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 class="font-heading font-black text-2xl sm:text-3xl">Ready when you are.</h3>
                <p class="text-sm text-white/90 mt-1">Tell us your dates and we’ll start shaping your route.</p>
              </div>
              <a href="#/plan-your-trip" data-route="/plan-your-trip" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-brand-coral-dark font-extrabold text-sm shrink-0 hover:bg-brand-ivory transition">
                <span>Plan your trip</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 6: EXPERIENCE SRI LANKA WITH EVERY SENSE (HORIZONTAL SHOWCASE) -->
      <section class="py-20 lg:py-24 bg-[#FFF9F0]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-palm/20 text-brand-palm-deep text-xs font-bold tracking-wide mb-4">
                Extraordinary Island Encounters
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
                Experience Sri Lanka <span class="text-gradient-sunset">with every sense.</span>
              </h2>
              <p class="text-brand-deep-muted text-sm sm:text-base mt-4 max-w-xl">
                Mountain railways, leopard safaris, whale-filled seas and village kitchens. Pick the moments that make your journey.
              </p>
            </div>
            <div class="flex items-center gap-3">
              <button type="button" id="expPrevBtn" class="w-10 h-10 rounded-full border border-brand-sand-300 bg-white hover:border-brand-coral flex items-center justify-center cursor-pointer" aria-label="Previous experience">
                <i data-lucide="chevron-left" class="w-5 h-5"></i>
              </button>
              <button type="button" id="expNextBtn" class="w-10 h-10 rounded-full border border-brand-sand-300 bg-white hover:border-brand-coral flex items-center justify-center cursor-pointer" aria-label="Next experience">
                <i data-lucide="chevron-right" class="w-5 h-5"></i>
              </button>
              <a href="#/experiences" data-route="/experiences" class="px-5 py-2.5 rounded-full bg-brand-deep text-white text-xs font-bold">
                All experiences
              </a>
            </div>
          </div>

          <div id="expTrack" class="flex gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory">
            ${DATA.experiences
              .map(
                (exp, i) => `
              <article class="snap-start shrink-0 w-[82vw] sm:w-[360px] rounded-[28px] overflow-hidden bg-white border border-brand-sand-200 shadow-sm flex flex-col">
                <div class="relative h-60 overflow-hidden">
                  <img src="${exp.image}" alt="${esc(exp.title)}" loading="lazy" class="w-full h-full object-cover hover:scale-105 transition duration-700" />
                  <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/80 via-transparent to-black/20"></div>
                  <div class="absolute top-4 left-4 right-4 flex justify-between items-center">
                    <span class="px-3 py-1 rounded-full bg-brand-sunlight text-brand-deep-dark text-[10px] font-extrabold uppercase tracking-wider">0${i + 1} ${esc(exp.badge)}</span>
                    <span class="px-2.5 py-1 rounded-full bg-black/50 text-white text-[10px] font-semibold">${esc(exp.duration)}</span>
                  </div>
                </div>
                <div class="p-5 flex-1 flex flex-col">
                  <span class="text-[11px] font-bold text-brand-ocean">${esc(exp.location)}</span>
                  <h3 class="font-heading font-extrabold text-xl text-brand-deep mt-1">${esc(exp.title)}</h3>
                  <p class="text-xs text-brand-deep-muted mt-2 leading-relaxed">${esc(exp.tagline)}</p>
                  <a href="#/tours/${exp.relatedTourSlug}" data-route="/tours/${exp.relatedTourSlug}" class="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand-coral-dark hover:underline">
                    <span>View itinerary</span>
                    <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                  </a>
                </div>
              </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- SECTION 7: BESPOKE ITINERARY PLANNING ("YOUR TRIP. YOUR WAY.") -->
      <section class="py-24 lg:py-28 bg-brand-deep-dark text-white relative overflow-hidden">
        <img src="images/backgrounds/customize-bg.jpg" alt="" aria-hidden="true" class="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div>
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-brand-sunlight text-xs font-bold tracking-wide mb-4">
              Bespoke Itinerary Planning
            </span>
            <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight leading-[0.95]">
              Your trip. <span class="text-gradient-sunset">Your way.</span>
            </h2>
            <p class="text-white/75 text-sm sm:text-base mt-4 max-w-xl">
              Tell us what inspires you, how long you have and the experiences you dream of. We’ll shape a Sri Lankan journey around your interests and budget.
            </p>

            <div class="mt-8 space-y-4">
              ${[
                { n: '01', t: 'Share your ideas', d: 'Dates, pace, interests and budget - as much or as little as you know.' },
                { n: '02', t: 'We draft your route', d: 'A local specialist shapes a day-by-day plan with stays and drives.' },
                { n: '03', t: 'Refine & travel', d: 'Tweak it until it feels right, then we look after the details.' }
              ]
                .map(
                  (st) => `
                <div class="flex items-start gap-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 p-4">
                  <span class="font-heading font-black text-brand-sunlight text-base">${st.n}</span>
                  <div>
                    <strong class="block font-heading font-bold text-base">${st.t}</strong>
                    <span class="text-xs text-white/75">${st.d}</span>
                  </div>
                </div>`
                )
                .join('')}
            </div>

            <div class="mt-8 flex flex-wrap gap-3">
              <a href="#/plan-your-trip" data-route="/plan-your-trip" class="px-6 py-3.5 rounded-full bg-brand-coral hover:bg-brand-coral-dark text-white font-bold text-sm transition">
                Plan Your Trip
              </a>
              <a href="https://wa.me/94771234567" target="_blank" rel="noopener noreferrer" class="px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm transition">
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div class="relative">
            <div class="grid grid-cols-2 gap-4">
              <img src="images/destinations/sigiriya-panorama.jpg" alt="Sigiriya" loading="lazy" class="rounded-3xl h-64 w-full object-cover shadow-2xl translate-y-4" />
              <img src="images/destinations/ella-nine-arch-train.png" alt="Ella Train" loading="lazy" class="rounded-3xl h-64 w-full object-cover shadow-2xl -translate-y-4" />
            </div>
            <div class="mt-6 rounded-2xl bg-brand-deep/90 border border-white/15 p-4 text-xs">
              <strong class="text-brand-sunlight block">Sample route: Colombo · Sigiriya · Kandy · Ella · Mirissa</strong>
              <span class="text-white/70">Every route is drafted around you - this is just a starting point.</span>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 8: SRI LANKA ON THE MAP (POSTCARDS CAROUSEL) -->
      <section class="py-20 lg:py-24 bg-brand-sand-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-ocean/15 text-brand-ocean text-xs font-bold tracking-wide mb-4">
                Sri Lanka On The Map
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
                Explore the island, <span class="text-gradient-sunset">one postcard at a time.</span>
              </h2>
              <p class="text-brand-deep-muted text-sm sm:text-base mt-4 max-w-xl">
                From the northern tip of Jaffna to the golden headlands of Mirissa, see how close Sri Lanka’s landscapes really are.
              </p>
            </div>
            <div class="flex gap-2">
              <button type="button" id="postPrevBtn" class="w-10 h-10 rounded-full border border-brand-sand-300 bg-white hover:border-brand-coral flex items-center justify-center cursor-pointer" aria-label="Previous destinations">
                <i data-lucide="chevron-left" class="w-5 h-5"></i>
              </button>
              <button type="button" id="postNextBtn" class="w-10 h-10 rounded-full border border-brand-sand-300 bg-white hover:border-brand-coral flex items-center justify-center cursor-pointer" aria-label="Next destinations">
                <i data-lucide="chevron-right" class="w-5 h-5"></i>
              </button>
            </div>
          </div>

          <div id="postcardsTrack" class="flex gap-4 overflow-x-auto no-scrollbar pb-4 snap-x">
            ${DATA.destinations
              .map(
                (d, idx) => `
              <a href="#/destinations/${d.slug}" data-route="/destinations/${d.slug}" class="snap-start shrink-0 w-64 sm:w-72 rounded-[26px] bg-white p-3 border border-brand-sand-200 shadow-sm hover:shadow-xl transition group">
                <div class="relative h-48 rounded-2xl overflow-hidden">
                  <img src="${d.image}" alt="${esc(d.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-108 transition duration-700" />
                  <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-deep-dark/80 text-brand-sunlight text-[10px] font-bold">
                    ${String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <div class="pt-3 px-1">
                  <span class="text-[10px] font-bold tracking-wider text-brand-ocean block">
                    ${d.coordinates.lat.toFixed(2)}° N · ${d.coordinates.lng.toFixed(2)}° E
                  </span>
                  <strong class="font-heading font-extrabold text-lg text-brand-deep block mt-0.5">${esc(d.name)}</strong>
                  <span class="text-xs text-brand-deep-muted">${esc(d.region)}</span>
                </div>
              </a>`
              )
              .join('')}

            <a href="#/map" data-route="/map" class="snap-start shrink-0 w-64 sm:w-72 rounded-[26px] bg-brand-deep-dark text-white p-6 flex flex-col justify-between grain">
              <span class="px-3 py-1 rounded-full bg-brand-coral/20 text-brand-coral-light text-[10px] font-bold uppercase tracking-wider w-fit">Interactive GPS</span>
              <div>
                <h3 class="font-heading font-black text-2xl">Open the interactive map</h3>
                <p class="text-xs text-white/70 mt-2">Every destination, pinned and filterable, with routes and tours.</p>
              </div>
              <span class="inline-flex items-center gap-2 text-sm font-bold text-brand-sunlight">Explore the map →</span>
            </a>
          </div>
        </div>
      </section>

      <!-- SECTION 9: IMMERSIVE ISLAND GALLERY ("CEYLON IN FRAMES") -->
      <section class="py-20 lg:py-24 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid lg:grid-cols-[1fr_auto] items-end gap-6 mb-8">
            <div>
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-coral/15 text-brand-coral-dark text-xs font-bold tracking-wide mb-4">
                Ceylon in Frames
              </span>
              <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
                Immersive <span class="text-gradient-sunset">Island Gallery</span>
              </h2>
              <p class="text-brand-deep-muted text-sm sm:text-base mt-4 max-w-xl">
                Golden coasts, misty tea summits, ancient citadels and wild encounters - glimpses of the island we call home.
              </p>
            </div>
            <a href="#/gallery" data-route="/gallery" class="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-brand-deep text-white font-bold text-sm justify-self-start lg:justify-self-auto">
              <span>View all 15 photos</span>
              <span class="w-9 h-9 rounded-full bg-brand-coral flex items-center justify-center">
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </span>
            </a>
          </div>

          <div id="homeGalleryTabs" class="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
            ${['All', 'Heritage', 'Wildlife', 'Hill Country', 'Beaches', 'Culture']
              .map(
                (cat) => `
              <button
                type="button"
                data-gal-cat="${cat}"
                class="px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  state.galleryFilter === cat
                    ? 'bg-brand-coral text-white shadow-md'
                    : 'bg-brand-sand-100 text-brand-deep-muted hover:text-brand-deep'
                }"
              >
                ${cat}
              </button>`
              )
              .join('')}
          </div>

          <div id="homeGalleryGrid" class="grid grid-cols-2 md:grid-cols-4 auto-rows-[210px] gap-4"></div>
        </div>
      </section>

      <!-- SECTION 10: OUR HAPPY TRAVELERS (DUAL OPPOSING POLAROID MARQUEE) -->
      <section class="relative py-24 lg:py-28 overflow-hidden bg-gradient-to-br from-brand-ocean-dark via-brand-deep-dark to-brand-deep-dark text-white grain">
        <div aria-hidden="true" class="absolute -left-20 top-10 w-96 h-96 rounded-full bg-brand-turquoise/25 blur-[110px]"></div>
        <div aria-hidden="true" class="absolute right-0 bottom-0 w-96 h-96 rounded-full bg-brand-coral/25 blur-[110px]"></div>

        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-sunlight text-brand-deep-dark text-xs font-extrabold tracking-wide mb-5">
              <i data-lucide="heart" class="w-3.5 h-3.5 fill-brand-deep-dark"></i>
              Our Happy Travelers
            </span>
            <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight leading-[0.95]">
              Smiles across <span class="text-gradient-sunset">the island</span>
            </h2>
            <p class="text-white/70 mt-4 max-w-lg">
              Real moments from guests who explored Sri Lanka with Ceylora Travels.
            </p>
          </div>
          <a href="#/gallery" data-route="/gallery" class="group inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-white text-brand-deep font-bold text-sm self-start md:self-auto">
            <span>See all traveler moments</span>
            <span class="w-9 h-9 rounded-full bg-brand-coral text-white flex items-center justify-center">
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </span>
          </a>
        </div>

        ${renderTravelerMarquees()}
      </section>

      <!-- DIAGONAL RIBBON MARQUEE -->
      <div aria-hidden="true" class="relative h-36 sm:h-44 overflow-hidden flex items-center justify-center bg-brand-sand-50">
        <div class="absolute w-[110%] py-3 bg-brand-ocean text-white/90 font-heading font-bold uppercase tracking-[0.2em] text-sm sm:text-base rotate-2 shadow-lift">
          <div class="flex w-max animate-marquee-reverse">
            ${['Tailor-made journeys', 'Private chauffeurs', 'Local experts', 'Tea country', 'Wild leopards', 'Golden beaches']
              .concat(['Tailor-made journeys', 'Private chauffeurs', 'Local experts', 'Tea country', 'Wild leopards', 'Golden beaches'])
              .map((w) => `<span class="flex items-center gap-6 px-6 whitespace-nowrap"><span>${w}</span><span class="opacity-70">◆</span></span>`)
              .join('')}
          </div>
        </div>
        <div class="absolute w-[110%] py-4 bg-gradient-to-r from-brand-coral via-brand-sunlight to-brand-coral bg-[length:200%_auto] animate-gradient-pan text-brand-deep-dark font-heading font-black uppercase tracking-wider text-xl sm:text-3xl -rotate-2 shadow-lift">
          <div class="flex w-max animate-marquee">
            ${['Sigiriya', 'Ella', 'Kandy', 'Mirissa', 'Yala', 'Galle', 'Nuwara Eliya', 'Anuradhapura', 'Trincomalee']
              .concat(['Sigiriya', 'Ella', 'Kandy', 'Mirissa', 'Yala', 'Galle', 'Nuwara Eliya', 'Anuradhapura', 'Trincomalee'])
              .map((w) => `<span class="flex items-center gap-6 px-6 whitespace-nowrap"><span>${w}</span><span class="opacity-70">✺</span></span>`)
              .join('')}
          </div>
        </div>
      </div>

      <!-- SECTION 11: 4-STEP TAILOR-MADE BUILDER -->
      <div id="builderMount">${renderBuilderSectionHTML(false)}</div>

      <!-- SECTION 12: PRE-FOOTER CTA ("BEGIN YOUR SRI LANKAN JOURNEY") -->
      <section class="py-20 lg:py-24 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.15fr_1fr] gap-10 items-center">
          <div>
            <h2 class="text-4xl sm:text-6xl font-black font-heading tracking-tight text-brand-deep leading-[0.95]">
              Begin Your <span class="text-gradient-sunset">Sri Lankan Journey</span>
            </h2>
            <p class="text-brand-deep-muted text-base mt-4 max-w-lg">
              Share your travel dreams with us. Let’s start planning your island experience together.
            </p>
            <div class="mt-6 flex flex-wrap gap-2.5">
              <span class="px-4 py-2 rounded-full bg-brand-sand-100 text-xs font-bold text-brand-deep">100% private trips</span>
              <span class="px-4 py-2 rounded-full bg-brand-sand-100 text-xs font-bold text-brand-deep">Tailor-made routes</span>
              <span class="px-4 py-2 rounded-full bg-brand-sand-100 text-xs font-bold text-brand-deep">Local specialists</span>
            </div>
          </div>

          <div class="rounded-[32px] overflow-hidden bg-brand-sand-50 border border-brand-sand-200 shadow-lg">
            <img src="images/destinations/demodara-nine-arch-entrance.jpg" alt="Nine Arch Bridge Sri Lanka" loading="lazy" class="h-56 w-full object-cover" />
            <div class="p-6 space-y-3">
              <h3 class="font-heading font-extrabold text-xl text-brand-deep">Start your journey</h3>
              <div class="flex flex-col gap-2.5">
                <a href="#/plan-your-trip" data-route="/plan-your-trip" class="inline-flex items-center justify-between px-5 py-3 rounded-full bg-brand-coral hover:bg-brand-coral-dark text-white font-bold text-xs transition">
                  <span>Plan your trip</span>
                  <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </a>
                <a href="https://wa.me/94771234567" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-between px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs transition">
                  <span>Chat on WhatsApp</span>
                  <i data-lucide="message-circle" class="w-4 h-4"></i>
                </a>
                <a href="#/tours" data-route="/tours" class="inline-flex items-center justify-between px-5 py-3 rounded-full bg-brand-deep text-white font-bold text-xs transition">
                  <span>Browse tour packages</span>
                  <i data-lucide="compass" class="w-4 h-4 text-brand-sunlight"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    initHeroCinema();
    initPhilosophyInteractive();
    initMapExplorerInteractive();
    initHomeScrollTracks();
    initHomeGalleryInteractive();
    wireBuilderEvents(out, false);

    // Enquire buttons on Featured Tour cards -> scroll cleanly to #customize & prefill note
    $$('[data-enquire-tour]', out).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.builder.notes = `Interested in: ${btn.getAttribute('data-enquire-tour')}`;
        const mount = $('#builderMount', out);
        if (mount) {
          mount.innerHTML = renderBuilderSectionHTML(false);
          refreshIcons();
          wireBuilderEvents(out, false);
        }
        document.getElementById('customize')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });

    refreshIcons();
  }

  function renderTravelerMarquees() {
    const tilts = [-3, 2, -1.5, 3, -2.5, 1.5, -1, 2.5];
    const tapes = ['bg-brand-coral/85', 'bg-brand-sunlight/90', 'bg-brand-turquoise/85', 'bg-brand-palm/90'];
    const row1 = DATA.happyTravelers.slice(0, 7);
    const row2 = DATA.happyTravelers.slice(7);

    const buildRow = (arr, reverse) => `
      <div class="group/row flex overflow-hidden py-6 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        <div class="flex gap-10 pr-10 w-max ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'} group-hover/row:[animation-play-state:paused]">
          ${[...arr, ...arr, ...arr]
            .map(
              (p, i) => `
            <a href="#/gallery" data-route="/gallery" class="group relative shrink-0 w-56 sm:w-64 bg-white p-3 pb-12 rounded-md shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] transition-transform duration-500 hover:!rotate-0 hover:scale-105 hover:z-10" style="transform: rotate(${tilts[i % tilts.length]}deg);">
              <span aria-hidden="true" class="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 ${tapes[i % tapes.length]} -rotate-3 z-10"></span>
              <span class="relative block aspect-square overflow-hidden rounded-sm bg-brand-sand-100">
                <img src="${p.url}" alt="${esc(p.caption)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </span>
              <span class="absolute left-3 right-3 bottom-3 flex items-center gap-1.5 text-brand-deep">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-brand-coral shrink-0"></i>
                <span class="font-heading font-bold text-sm truncate">${esc(p.location)}</span>
              </span>
            </a>`
            )
            .join('')}
        </div>
      </div>`;

    return buildRow(row1, false) + buildRow(row2, true);
  }

  /* ------------------------------------------------------------------------
     HERO SLIDER CONTROLLER
     ------------------------------------------------------------------------ */
  function initHeroCinema() {
    const slidesLayer = $('#heroSlidesLayer');
    if (!slidesLayer) return;

    if (state.heroTimer) {
      cancelAnimationFrame(state.heroTimer);
      state.heroTimer = null;
    }

    slidesLayer.innerHTML = DATA.heroSlides
      .map(
        (sl, idx) => `
      <div class="hero-slide-pane absolute inset-0 transition-opacity duration-1000 ${idx === state.heroIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'}">
        <img src="${sl.image}" alt="${esc(sl.name)}" class="w-full h-full object-cover ${idx === state.heroIdx ? 'animate-ken-burns' : ''}" />
      </div>`
      )
      .join('');

    const slidePanes = $$('.hero-slide-pane', slidesLayer);
    const thumbBtns = $$('#heroThumbBar .hero-thumb-btn');
    const DURATION = 6500;

    const applySlide = (idx) => {
      state.heroIdx = (idx + DATA.heroSlides.length) % DATA.heroSlides.length;
      const sl = DATA.heroSlides[state.heroIdx];
      state.heroStart = performance.now();

      slidePanes.forEach((pane, i) => {
        const active = i === state.heroIdx;
        pane.classList.toggle('opacity-100', active);
        pane.classList.toggle('z-10', active);
        pane.classList.toggle('opacity-0', !active);
        pane.classList.toggle('z-0', !active);
      });

      thumbBtns.forEach((btn, i) => {
        const active = i === state.heroIdx;
        btn.className = `hero-thumb-btn group text-left rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
          active ? 'bg-white/15 border-brand-coral/80 backdrop-blur-md' : 'bg-brand-deep-dark/55 border-white/10 hover:bg-white/10'
        }`;
        const fill = btn.querySelector('.hero-thumb-fill');
        if (fill) fill.style.width = i < state.heroIdx ? '100%' : '0%';
      });

      if ($('#heroCounterNum')) $('#heroCounterNum').textContent = sl.num;
      if ($('#heroBadgeText')) $('#heroBadgeText').textContent = sl.badge;
      if ($('#heroLocationText')) $('#heroLocationText').textContent = sl.location;
      if ($('#heroTitle')) $('#heroTitle').textContent = sl.name;
      if ($('#heroDesc')) $('#heroDesc').textContent = sl.description;
      if ($('#heroExploreLink')) {
        $('#heroExploreLink').setAttribute('href', `#/destinations/${sl.slug}`);
        $('#heroExploreLink').setAttribute('data-route', `/destinations/${sl.slug}`);
      }
      if ($('#heroToursLink')) {
        $('#heroToursLink').setAttribute('href', `#/tours?dest=${sl.slug}`);
        $('#heroToursLink').setAttribute('data-route', `/tours`);
      }

      const bm = $('#heroBookmarkBtn');
      if (bm) {
        const saved = state.savedSlugs.includes(sl.slug);
        bm.classList.toggle('bg-brand-coral', saved);
      }
    };

    thumbBtns.forEach((btn) =>
      btn.addEventListener('click', () => applySlide(Number(btn.getAttribute('data-hero-idx'))))
    );

    $('#heroBookmarkBtn')?.addEventListener('click', () => {
      const sl = DATA.heroSlides[state.heroIdx];
      if (!sl) return;
      const idx = state.savedSlugs.indexOf(sl.slug);
      if (idx >= 0) state.savedSlugs.splice(idx, 1);
      else state.savedSlugs.push(sl.slug);
      localStorage.setItem('ceylora_saved', JSON.stringify(state.savedSlugs));
      applySlide(state.heroIdx);
    });

    applySlide(state.heroIdx);

    if (!prefersReducedMotion) {
      const loop = (now) => {
        if (state.route !== '/') return;
        const elapsed = now - state.heroStart;
        const pct = Math.min(100, (elapsed / DURATION) * 100);
        const fill = thumbBtns[state.heroIdx]?.querySelector('.hero-thumb-fill');
        if (fill) fill.style.width = `${pct}%`;
        if (elapsed >= DURATION) applySlide(state.heroIdx + 1);
        state.heroTimer = requestAnimationFrame(loop);
      };
      state.heroTimer = requestAnimationFrame(loop);
    }
  }

  /* ------------------------------------------------------------------------
     OUR PHILOSOPHY INTERACTIVE SWITCHER
     ------------------------------------------------------------------------ */
  function initPhilosophyInteractive() {
    const btns = $$('#philosophyList [data-side-idx]');
    const img = $('#philosophyPreviewImg');
    const tag = $('#philosophyLocTag');
    const title = $('#philosophyPreviewTitle');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-side-idx'));
        state.sideIdx = idx;
        const side = DATA.philosophySides[idx];
        if (!side) return;

        btns.forEach((b, i) => {
          const on = i === idx;
          b.className = `w-full text-left p-4 rounded-2xl border transition flex items-start gap-4 cursor-pointer ${
            on ? 'bg-brand-deep text-white border-brand-deep shadow-lg' : 'bg-brand-sand-50 hover:bg-brand-sand-100 text-brand-deep border-brand-sand-200'
          }`;
          const numEl = b.querySelector('span:first-child');
          const descEl = b.querySelector('div span');
          if (numEl) numEl.className = `font-heading font-black text-sm ${on ? 'text-brand-sunlight' : 'text-brand-coral'}`;
          if (descEl) descEl.className = `text-xs ${on ? 'text-white/75' : 'text-brand-deep-muted'}`;
        });

        if (img) img.src = side.image;
        if (tag) tag.textContent = side.locationTag;
        if (title) title.textContent = `${side.title} Sri Lanka`;
      });
    });
  }

  /* ------------------------------------------------------------------------
     ISLAND HIGHLIGHTS INTERACTIVE MAP
     ------------------------------------------------------------------------ */
  function haversineKm(c1, c2) {
    const a = ((c2.lat - c1.lat) * Math.PI) / 180;
    const b = ((c2.lng - c1.lng) * Math.PI) / 180;
    const x =
      Math.sin(a / 2) ** 2 +
      Math.cos((c1.lat * Math.PI) / 180) * Math.cos((c2.lat * Math.PI) / 180) * Math.sin(b / 2) ** 2;
    return Math.round((12742 * Math.asin(Math.sqrt(x))) / 5) * 5;
  }

  function initMapExplorerInteractive() {
    const pinsOverlay = $('#mapPinsOverlay');
    const arcSvg = $('#mapArcSvg');
    const spotlightPane = $('#mapSpotlightPane');
    const quickStrip = $('#mapQuickStrip');
    const filterTabs = $$('#mapFilterTabs [data-map-cat]');

    if (!pinsOverlay || !spotlightPane) return;

    const colombo = DATA.destinations.find((d) => d.slug === 'colombo') || DATA.destinations[0];

    const renderMapState = () => {
      const visiblePins =
        state.mapFilter === 'All' ? DATA.mapPins : DATA.mapPins.filter((p) => p.category === state.mapFilter);
      if (!visiblePins.some((p) => p.id === state.mapActiveId)) {
        state.mapPrevId = null;
        state.mapActiveId = visiblePins[0].id;
      }

      const activeIdx = visiblePins.findIndex((p) => p.id === state.mapActiveId);
      const activePin = visiblePins[activeIdx] || visiblePins[0];
      const prevPin = DATA.mapPins.find((p) => p.id === state.mapPrevId && p.id !== activePin.id) || null;
      const destObj = DATA.destinations.find((d) => d.slug === activePin.slug) || DATA.destinations[0];
      const km = haversineKm(colombo.coordinates, destObj.coordinates);

      // Curved arc between prevPin and activePin
      if (arcSvg) {
        if (prevPin) {
          const mx = (prevPin.left + activePin.left) / 2;
          const my = (prevPin.top + activePin.top) / 2;
          const dx = activePin.left - prevPin.left;
          const dy = activePin.top - prevPin.top;
          arcSvg.innerHTML = `<path d="M ${prevPin.left} ${prevPin.top} Q ${mx - 0.35 * dy} ${my + 0.35 * dx} ${activePin.left} ${activePin.top}" fill="none" stroke="#F18B61" stroke-width="2.5" stroke-dasharray="2 5" stroke-linecap="round" vector-effect="non-scaling-stroke" />`;
        } else {
          arcSvg.innerHTML = '';
        }
      }

      // Render clickable pins
      pinsOverlay.innerHTML = visiblePins
        .map((pin) => {
          const on = pin.id === activePin.id;
          return `
            <button
              type="button"
              data-pin-id="${pin.id}"
              style="top:${pin.top}%; left:${pin.left}%;"
              aria-label="${esc(pin.name)}: ${esc(pin.landmark)}"
              class="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer ${on ? 'z-30' : 'z-20'}"
            >
              ${
                on
                  ? `<span class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-brand-coral/35 animate-ping"></span>`
                  : ''
              }
              <span class="relative flex items-center justify-center rounded-full shadow-md transition-all ${
                on
                  ? 'w-9 h-9 bg-brand-coral text-white ring-[3px] ring-white'
                  : 'w-6 h-6 bg-brand-deep text-white group-hover:bg-brand-ocean group-hover:scale-125'
              }">
                <i data-lucide="map-pin" class="${on ? 'w-4 h-4' : 'w-3 h-3'}"></i>
              </span>
              <span class="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md text-[11px] font-bold font-heading whitespace-nowrap shadow-md pointer-events-none transition ${
                on ? 'bg-brand-deep text-white opacity-100' : 'bg-white text-brand-deep opacity-0 group-hover:opacity-100'
              }">${esc(pin.name)}</span>
            </button>`;
        })
        .join('');

      // Render Spotlight Right Pane
      spotlightPane.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-4 mb-5">
            <span class="text-xs font-bold uppercase tracking-[0.2em] text-brand-sunlight">
              ${String(activeIdx + 1).padStart(2, '0')} / ${String(visiblePins.length).padStart(2, '0')} · ${esc(destObj.region)}
            </span>
            <div class="flex items-center gap-2">
              <button type="button" id="mapPrevDestBtn" class="w-9 h-9 rounded-full bg-white/10 hover:bg-brand-coral flex items-center justify-center cursor-pointer" aria-label="Previous destination">
                <i data-lucide="chevron-left" class="w-4 h-4"></i>
              </button>
              <button type="button" id="mapNextDestBtn" class="w-9 h-9 rounded-full bg-white/10 hover:bg-brand-coral flex items-center justify-center cursor-pointer" aria-label="Next destination">
                <i data-lucide="chevron-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <div class="relative h-60 sm:h-72 rounded-3xl overflow-hidden mb-6">
            <img src="${destObj.image}" alt="${esc(destObj.name)}" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/80 via-transparent to-transparent"></div>
            <span class="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-brand-sunlight text-brand-deep-dark text-xs font-bold">${esc(destObj.badge)}</span>
          </div>

          <h3 class="text-3xl sm:text-5xl font-black font-heading">${esc(destObj.name)}</h3>
          <p class="text-sm sm:text-base text-white/80 mt-3 leading-relaxed">${esc(destObj.shortDescription)}</p>

          <div class="mt-5 grid grid-cols-2 gap-3 text-xs">
            <div class="rounded-2xl bg-white/10 p-3.5">
              <span class="text-white/55 block uppercase tracking-wider text-[10px] font-bold">Best time</span>
              <strong class="font-bold text-white mt-0.5 block">${esc(destObj.bestTimeToVisit.split(',')[0])}</strong>
            </div>
            <div class="rounded-2xl bg-white/10 p-3.5">
              <span class="text-white/55 block uppercase tracking-wider text-[10px] font-bold">From Colombo</span>
              <strong class="font-bold text-brand-sunlight mt-0.5 block">${km === 0 ? 'Island capital' : `~${km} km`}</strong>
            </div>
          </div>

          <div class="mt-4 flex flex-wrap gap-1.5">
            ${destObj.highlights
              .slice(0, 4)
              .map((h) => `<span class="px-3 py-1 rounded-full bg-white/10 text-xs text-white/90">${esc(h)}</span>`)
              .join('')}
          </div>
        </div>

        <div class="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <a href="#/destinations/${destObj.slug}" data-route="/destinations/${destObj.slug}" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-coral hover:bg-brand-coral-dark text-white font-bold text-xs transition">
            <span>Explore ${esc(destObj.name)}</span>
            <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </a>
          <button type="button" id="mapAutoToggleBtn" class="text-xs font-bold text-white/65 hover:text-white cursor-pointer">
            ${state.mapAutoPlay ? 'Tour playing' : 'Tour paused'}
          </button>
        </div>
      `;

      if (quickStrip) {
        quickStrip.innerHTML = visiblePins
          .map(
            (p, idx) => `
          <button
            type="button"
            data-pin-id="${p.id}"
            class="px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              p.id === activePin.id
                ? 'bg-brand-coral text-white'
                : 'bg-white border border-brand-sand-200 text-brand-deep-muted hover:text-brand-deep'
            }"
          >
            ${String(idx + 1).padStart(2, '0')} ${esc(p.name)}
          </button>`
          )
          .join('');
      }

      refreshIcons();

      // Wire events inside spotlight & strip & pins
      $$('[data-pin-id]', pinsOverlay).forEach((b) =>
        b.addEventListener('click', () => {
          state.mapPrevId = state.mapActiveId;
          state.mapActiveId = b.getAttribute('data-pin-id');
          renderMapState();
        })
      );
      if (quickStrip) {
        $$('[data-pin-id]', quickStrip).forEach((b) =>
          b.addEventListener('click', () => {
            state.mapPrevId = state.mapActiveId;
            state.mapActiveId = b.getAttribute('data-pin-id');
            renderMapState();
          })
        );
      }
      $('#mapPrevDestBtn')?.addEventListener('click', () => {
        const nextIdx = (activeIdx - 1 + visiblePins.length) % visiblePins.length;
        state.mapPrevId = state.mapActiveId;
        state.mapActiveId = visiblePins[nextIdx].id;
        renderMapState();
      });
      $('#mapNextDestBtn')?.addEventListener('click', () => {
        const nextIdx = (activeIdx + 1) % visiblePins.length;
        state.mapPrevId = state.mapActiveId;
        state.mapActiveId = visiblePins[nextIdx].id;
        renderMapState();
      });
      $('#mapAutoToggleBtn')?.addEventListener('click', () => {
        state.mapAutoPlay = !state.mapAutoPlay;
        renderMapState();
      });
    };

    filterTabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        state.mapFilter = tab.getAttribute('data-map-cat') || 'All';
        filterTabs.forEach((t) => {
          const on = t === tab;
          t.className = `px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
            on ? 'bg-brand-deep text-white' : 'bg-white border border-brand-sand-200 text-brand-deep-muted hover:text-brand-deep'
          }`;
        });
        renderMapState();
      })
    );

    if (state.mapAutoTimer) clearInterval(state.mapAutoTimer);
    if (!prefersReducedMotion) {
      state.mapAutoTimer = setInterval(() => {
        if (state.route !== '/' || !state.mapAutoPlay) return;
        const visiblePins =
          state.mapFilter === 'All' ? DATA.mapPins : DATA.mapPins.filter((p) => p.category === state.mapFilter);
        const idx = visiblePins.findIndex((p) => p.id === state.mapActiveId);
        state.mapPrevId = state.mapActiveId;
        state.mapActiveId = visiblePins[(idx + 1) % visiblePins.length].id;
        renderMapState();
      }, 6000);
    }

    renderMapState();
  }

  function initHomeScrollTracks() {
    const expTrack = $('#expTrack');
    $('#expPrevBtn')?.addEventListener('click', () => expTrack?.scrollBy({ left: -380, behavior: 'smooth' }));
    $('#expNextBtn')?.addEventListener('click', () => expTrack?.scrollBy({ left: 380, behavior: 'smooth' }));

    const postTrack = $('#postcardsTrack');
    $('#postPrevBtn')?.addEventListener('click', () => postTrack?.scrollBy({ left: -320, behavior: 'smooth' }));
    $('#postNextBtn')?.addEventListener('click', () => postTrack?.scrollBy({ left: 320, behavior: 'smooth' }));
  }

  function initHomeGalleryInteractive() {
    const grid = $('#homeGalleryGrid');
    const tabs = $$('#homeGalleryTabs [data-gal-cat]');
    if (!grid) return;

    const bentoSpans = ['col-span-2 row-span-2', 'md:row-span-2', '', '', '', 'md:col-span-2', ''];

    const renderGrid = () => {
      const list =
        state.galleryFilter === 'All'
          ? DATA.galleryItems.slice(0, 7)
          : DATA.galleryItems.filter((g) => g.category === state.galleryFilter).slice(0, 6);
      const isBento = state.galleryFilter === 'All' && list.length === 7;

      grid.innerHTML = list
        .map(
          (item, i) => `
        <button
          type="button"
          data-gal-open="${i}"
          class="group relative overflow-hidden rounded-3xl bg-brand-sand-100 text-left cursor-pointer ${isBento ? bentoSpans[i] : ''}"
        >
          <img src="${item.image}" alt="${esc(item.title)}" loading="lazy" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108" />
          <span class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/90 via-transparent to-transparent"></span>
          <span class="absolute bottom-4 left-4 right-4 text-white">
            <span class="text-[10px] font-bold uppercase tracking-wider text-brand-sunlight block">${esc(item.category)}</span>
            <strong class="font-heading font-bold text-sm sm:text-base block">${esc(item.title)}</strong>
          </span>
        </button>`
        )
        .join('');

      $$('[data-gal-open]', grid).forEach((btn) =>
        btn.addEventListener('click', () => openLightbox(list, Number(btn.getAttribute('data-gal-open'))))
      );
    };

    tabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        state.galleryFilter = tab.getAttribute('data-gal-cat') || 'All';
        tabs.forEach((t) => {
          const on = t === tab;
          t.className = `px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
            on ? 'bg-brand-coral text-white shadow-md' : 'bg-brand-sand-100 text-brand-deep-muted hover:text-brand-deep'
          }`;
        });
        renderGrid();
      })
    );

    renderGrid();
  }

  /* ------------------------------------------------------------------------
     8. DEDICATED SUB-PAGE VIEWS (ALL ROUTES WORKING CLEANLY)
     ------------------------------------------------------------------------ */
  function pageBannerHTML(eyebrow, title, subtitle, bgImg) {
    return `
      <section class="relative pt-32 pb-16 sm:pt-40 sm:pb-20 bg-brand-deep-dark text-white overflow-hidden">
        ${bgImg ? `<img src="${bgImg}" alt="" class="absolute inset-0 w-full h-full object-cover opacity-30" />` : ''}
        <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark via-brand-deep-dark/60 to-brand-deep-dark/70"></div>
        <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-sunlight text-brand-deep-dark text-xs font-extrabold uppercase tracking-wider mb-4">${esc(eyebrow)}</span>
          <h1 class="text-4xl sm:text-6xl font-black font-heading tracking-tight leading-[0.95]">${title}</h1>
          <p class="mt-4 text-white/75 text-sm sm:text-base max-w-2xl leading-relaxed">${esc(subtitle)}</p>
        </div>
      </section>
    `;
  }

  function renderDestinationsDirectory() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Island Directory',
        'Explore <span class="text-gradient-sunset">Ceylon</span>',
        'All 12 iconic Sri Lankan regions — from ancient rock citadels and misty tea hills to wild safari plains and golden Indian Ocean bays.',
        'images/destinations/sigiriya-panorama.jpg'
      ) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${DATA.destinations
            .map(
              (d) => `
            <a href="#/destinations/${d.slug}" data-route="/destinations/${d.slug}" class="group rounded-[28px] bg-white border border-brand-sand-200 overflow-hidden hover:shadow-xl transition flex flex-col">
              <div class="relative h-60 overflow-hidden">
                <img src="${d.image}" alt="${esc(d.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                <span class="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-deep-dark/80 text-brand-sunlight text-[10px] font-bold uppercase tracking-wider">${esc(d.region)}</span>
              </div>
              <div class="p-6 flex-1 flex flex-col">
                <h2 class="font-heading font-extrabold text-2xl text-brand-deep">${esc(d.name)}</h2>
                <p class="text-xs text-brand-deep-muted mt-2 leading-relaxed">${esc(d.shortDescription)}</p>
                <span class="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand-coral-dark">Explore destination →</span>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </section>`;
    refreshIcons();
  }

  function renderDestinationDetail(slug) {
    const out = $('#mainOutlet');
    const dest = DATA.destinations.find((d) => d.slug === slug) || DATA.destinations[0];
    const related = DATA.tours.filter((t) => dest.relatedTourSlugs?.includes(t.slug));

    out.innerHTML =
      pageBannerHTML(dest.region, esc(dest.name), dest.shortDescription, dest.image) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.3fr_1fr] gap-10">
        <div class="space-y-8">
          <div class="rounded-[28px] bg-white border border-brand-sand-200 p-6 sm:p-8">
            <h2 class="font-heading font-black text-2xl text-brand-deep mb-4">About ${esc(dest.name)}</h2>
            <p class="text-sm sm:text-base text-brand-deep-muted leading-relaxed">${esc(dest.description)}</p>
          </div>

          <div class="rounded-[28px] bg-white border border-brand-sand-200 p-6 sm:p-8">
            <h3 class="font-heading font-black text-xl text-brand-deep mb-4">Why Visit</h3>
            <ul class="space-y-2.5 text-sm text-brand-deep-muted">
              ${dest.whyVisit
                .map((w) => `<li class="flex items-start gap-2.5"><span class="mt-1.5 w-2 h-2 rounded-full bg-brand-coral shrink-0"></span><span>${esc(w)}</span></li>`)
                .join('')}
            </ul>
          </div>

          <div class="rounded-[28px] bg-white border border-brand-sand-200 p-6 sm:p-8">
            <h3 class="font-heading font-black text-xl text-brand-deep mb-4">Activities &amp; Highlights</h3>
            <div class="flex flex-wrap gap-2">
              ${[...dest.highlights, ...dest.activities]
                .map((h) => `<span class="px-3.5 py-1.5 rounded-full bg-brand-sand-100 text-xs font-bold text-brand-deep">${esc(h)}</span>`)
                .join('')}
            </div>
          </div>
        </div>

        <aside class="space-y-6">
          <div class="rounded-[28px] bg-brand-deep-dark text-white p-6 sm:p-8 grain">
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-sunlight">Practical Planning</span>
            <h3 class="font-heading font-black text-2xl mt-1">${esc(dest.name)} Essentials</h3>
            <div class="mt-5 space-y-3 text-sm">
              <div class="p-3.5 rounded-2xl bg-white/10">
                <span class="text-xs text-white/60 block">Best Time to Visit</span>
                <strong>${esc(dest.bestTimeToVisit)}</strong>
              </div>
              <div class="p-3.5 rounded-2xl bg-white/10">
                <span class="text-xs text-white/60 block">Coordinates</span>
                <strong>${dest.coordinates.lat.toFixed(4)}° N, ${dest.coordinates.lng.toFixed(4)}° E</strong>
              </div>
            </div>
            <button type="button" id="addDestPlanBtn" class="mt-6 w-full py-3.5 rounded-full bg-brand-coral hover:bg-brand-coral-dark font-bold text-sm transition cursor-pointer">
              Add ${esc(dest.name)} to My Trip Plan →
            </button>
          </div>

          ${
            related.length
              ? `
            <div class="rounded-[28px] bg-white border border-brand-sand-200 p-6">
              <h3 class="font-heading font-extrabold text-lg text-brand-deep mb-4">Matching Itineraries</h3>
              <div class="space-y-3">
                ${related
                  .map(
                    (r) => `
                  <a href="#/tours/${r.slug}" data-route="/tours/${r.slug}" class="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-brand-sand-50 border border-brand-sand-200 transition">
                    <img src="${r.image}" alt="${esc(r.title)}" class="w-14 h-14 rounded-xl object-cover" />
                    <div>
                      <strong class="block font-heading font-bold text-sm text-brand-deep">${esc(r.title)}</strong>
                      <span class="text-xs text-brand-coral-dark font-semibold">${esc(r.duration)} · ${esc(r.priceEstimate)}</span>
                    </div>
                  </a>`
                  )
                  .join('')}
              </div>
            </div>`
              : ''
          }
        </aside>
      </section>`;

    $('#addDestPlanBtn', out)?.addEventListener('click', () => {
      if (!state.builder.destinations.includes(dest.name)) {
        state.builder.destinations.push(dest.name);
      }
      navigateTo('/plan-your-trip');
    });
    refreshIcons();
  }

  function renderToursDirectory() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Signature Itineraries',
        'Sri Lanka <span class="text-gradient-sunset">Tour Packages</span>',
        'Private chauffeur-guided holidays from 4 to 21 days — or crafted from scratch around your exact travel dates.',
        'images/destinations/ella-panorama.jpg'
      ) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${DATA.tours
            .map(
              (t) => `
            <article class="rounded-[28px] bg-white border border-brand-sand-200 overflow-hidden hover:shadow-xl transition flex flex-col">
              <div class="relative h-60 overflow-hidden">
                <img src="${t.image}" alt="${esc(t.title)}" loading="lazy" class="w-full h-full object-cover" />
                <div class="absolute inset-0 bg-gradient-to-t from-brand-deep-dark/80 via-transparent to-transparent"></div>
                <span class="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-sunlight text-brand-deep-dark text-[10px] font-extrabold uppercase">${esc(t.badge)}</span>
                <div class="absolute bottom-4 left-4 text-white">
                  <strong class="font-heading font-black text-xl block">${esc(t.priceEstimate)}</strong>
                  <span class="text-xs text-white/75">${esc(t.duration)}</span>
                </div>
              </div>
              <div class="p-6 flex-1 flex flex-col">
                <h2 class="font-heading font-extrabold text-2xl text-brand-deep">${esc(t.title)}</h2>
                <p class="text-xs text-brand-coral-dark font-semibold mt-1">${esc(t.destinationsCovered.join(' • '))}</p>
                <p class="text-xs text-brand-deep-muted mt-3 leading-relaxed">${esc(t.tagline)}</p>
                <div class="mt-auto pt-5 flex gap-2">
                  <a href="#/tours/${t.slug}" data-route="/tours/${t.slug}" class="flex-1 text-center py-3 rounded-full bg-brand-deep hover:bg-brand-ocean text-white text-xs font-bold transition">
                    View full itinerary →
                  </a>
                </div>
              </div>
            </article>`
            )
            .join('')}
        </div>
      </section>`;
    refreshIcons();
  }

  function renderTourDetail(slug) {
    const out = $('#mainOutlet');
    const tour = DATA.tours.find((t) => t.slug === slug) || DATA.tours[0];
    const days = tour.itinerary || [];

    out.innerHTML =
      pageBannerHTML(`${tour.duration} • ${tour.badge}`, esc(tour.title), tour.tagline, tour.image) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1.35fr_1fr] gap-10">
        <div class="space-y-8">
          <div class="rounded-[28px] bg-white border border-brand-sand-200 p-6 sm:p-8">
            <h2 class="font-heading font-black text-2xl text-brand-deep mb-3">Journey Overview</h2>
            <p class="text-sm sm:text-base text-brand-deep-muted leading-relaxed">${esc(tour.description || tour.tagline)}</p>
            <div class="mt-5 flex flex-wrap gap-2">
              ${tour.destinationsCovered
                .map((d) => `<span class="px-3.5 py-1.5 rounded-full bg-brand-sand-100 text-xs font-bold text-brand-deep">${esc(d)}</span>`)
                .join('')}
            </div>
          </div>

          <div class="rounded-[28px] bg-white border border-brand-sand-200 p-6 sm:p-8">
            <h3 class="font-heading font-black text-2xl text-brand-deep mb-6">Day-by-Day Itinerary</h3>
            <div class="space-y-4">
              ${
                days.length
                  ? days
                      .map(
                        (d, i) => `
                  <div class="p-5 rounded-2xl bg-brand-sand-50 border border-brand-sand-200">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-brand-coral-dark">Day ${d.day || i + 1}${
                          d.location ? ` · ${esc(d.location)}` : ''
                        }</span>
                    <h4 class="font-heading font-extrabold text-lg text-brand-deep mt-1">${esc(d.title)}</h4>
                    <p class="text-xs sm:text-sm text-brand-deep-muted mt-1.5 leading-relaxed">${esc(d.description || d.summary || '')}</p>
                  </div>`
                      )
                      .join('')
                  : `<p class="text-sm text-brand-deep-muted">Every day of this bespoke route is custom-scheduled around your arrival date and preferred pace.</p>`
              }
            </div>
          </div>
        </div>

        <aside class="space-y-6">
          <div class="rounded-[28px] bg-brand-deep-dark text-white p-6 sm:p-8 grain lg:sticky lg:top-24">
            <span class="text-[10px] font-bold uppercase tracking-widest text-brand-sunlight">Sample Estimate*</span>
            <div class="font-heading font-black text-4xl mt-1">${esc(tour.priceEstimate)}</div>
            <span class="text-xs text-white/65">per person, double occupancy · private vehicle &amp; guide</span>
            <ul class="mt-6 space-y-2 text-xs text-white/85">
              ${tour.highlights.map((h) => `<li class="flex items-start gap-2"><span class="text-brand-sunlight">✓</span><span>${esc(h)}</span></li>`).join('')}
            </ul>
            <div class="mt-6 space-y-3">
              <button type="button" id="customizeTourBtn" class="w-full py-3.5 rounded-full bg-brand-coral hover:bg-brand-coral-dark font-bold text-sm transition cursor-pointer">
                Tailor This Itinerary →
              </button>
              <a href="https://wa.me/94771234567?text=${encodeURIComponent(
                `Hello Ceylora Travels! I am interested in "${tour.title}" (${tour.duration}).`
              )}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] font-bold text-sm transition">
                <span>Ask via WhatsApp</span>
              </a>
            </div>
          </div>
        </aside>
      </section>`;

    $('#customizeTourBtn', out)?.addEventListener('click', () => {
      state.builder.notes = `Tailoring: ${tour.title}`;
      navigateTo('/plan-your-trip');
    });
    refreshIcons();
  }

  function renderExperiencesPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Curated Island Moments',
        'Experience <span class="text-gradient-sunset">Sri Lanka</span>',
        'From leopard dawn drives and vintage highland trains to village wood-fired cooking and blue whale cruises.',
        'images/experiences/train-journey.jpg'
      ) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
        ${DATA.experiences
          .map(
            (e) => `
          <article class="rounded-[28px] bg-white border border-brand-sand-200 overflow-hidden shadow-sm flex flex-col">
            <img src="${e.image}" alt="${esc(e.title)}" loading="lazy" class="h-64 w-full object-cover" />
            <div class="p-6 flex-1 flex flex-col">
              <span class="text-xs font-bold uppercase tracking-wider text-brand-coral-dark">${esc(e.badge)} · ${esc(e.duration)}</span>
              <h2 class="font-heading font-extrabold text-2xl text-brand-deep mt-1">${esc(e.title)}</h2>
              <p class="text-sm text-brand-deep-muted mt-3 leading-relaxed">${esc(e.description)}</p>
              <div class="mt-4 flex flex-wrap gap-1.5">
                ${e.highlights.map((h) => `<span class="px-3 py-1 rounded-full bg-brand-sand-100 text-xs font-semibold text-brand-deep">${esc(h)}</span>`).join('')}
              </div>
              <a href="#/tours/${e.relatedTourSlug}" data-route="/tours/${e.relatedTourSlug}" class="mt-auto pt-5 inline-flex items-center gap-2 text-xs font-bold text-brand-ocean hover:underline">
                View matching itinerary →
              </a>
            </div>
          </article>`
          )
          .join('')}
      </section>`;
    refreshIcons();
  }

  function renderGalleryPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Island Visuals',
        'Immersive <span class="text-gradient-sunset">Gallery</span>',
        'All 15 curated island photographs plus candid moments from happy travellers across Sri Lanka.',
        'images/gallery/sigiriya-aerial.jpg'
      ) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          ${DATA.galleryItems
            .map(
              (item, idx) => `
            <div data-fullgal-open="${idx}" class="group relative rounded-3xl overflow-hidden bg-brand-sand-100 border border-brand-sand-200 cursor-pointer break-inside-avoid">
              <img src="${item.image}" alt="${esc(item.title)}" loading="lazy" class="w-full h-auto object-cover group-hover:scale-105 transition duration-700" />
              <div class="p-4 bg-white">
                <span class="text-[10px] font-bold uppercase tracking-wider text-brand-coral-dark">${esc(item.category)} · ${esc(item.location)}</span>
                <h3 class="font-heading font-bold text-base text-brand-deep mt-0.5">${esc(item.title)}</h3>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </section>`;

    $$('[data-fullgal-open]', out).forEach((el) =>
      el.addEventListener('click', () => openLightbox(DATA.galleryItems, Number(el.getAttribute('data-fullgal-open'))))
    );
    refreshIcons();
  }

  function renderTravelJournalPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Stories & Guides',
        'Ceylora <span class="text-gradient-sunset">Travel Journal</span>',
        'Practical insider guides written by our local specialists on trains, wildlife parks, heritage timing, and Sri Lanka’s dual-monsoon seasons.',
        'images/destinations/nuwara-eliya-tea-entrance.jpg'
      ) +
      `
      <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
        ${DATA.journalArticles
          .map(
            (a) => `
          <article class="rounded-[28px] bg-white border border-brand-sand-200 overflow-hidden shadow-sm">
            <img src="${a.image}" alt="${esc(a.title)}" loading="lazy" class="h-64 w-full object-cover" />
            <div class="p-6 sm:p-8">
              <span class="text-xs font-bold uppercase tracking-wider text-brand-coral-dark">${esc(a.category)} · ${esc(a.readTime)}</span>
              <h2 class="font-heading font-black text-2xl text-brand-deep mt-2">${esc(a.title)}</h2>
              <p class="text-sm font-semibold text-brand-deep/80 mt-3">${esc(a.excerpt)}</p>
              <p class="text-sm text-brand-deep-muted mt-3 leading-relaxed">${esc(a.body)}</p>
            </div>
          </article>`
          )
          .join('')}
      </section>`;
    refreshIcons();
  }

  function renderAboutPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Our Story & Heart',
        'About <span class="text-gradient-sunset">Ceylora Travels</span>',
        'Based in Negombo, Sri Lanka — crafting private chauffeur-guided island journeys shaped around genuine hospitality and local insight.',
        'images/ceylon-sunrise-entrance-bg.jpg'
      ) +
      `
      <section class="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div class="rounded-[32px] bg-white border border-brand-sand-200 p-8 sm:p-10 space-y-4">
          <h2 class="font-heading font-black text-3xl text-brand-deep">Your Journey. Our Island.</h2>
          <p class="text-base text-brand-deep-muted leading-relaxed">
            At Ceylora Travels, every itinerary begins with a conversation—not a rigid group brochure. Whether you want quiet sunrise access to Sigiriya before tour buses arrive, reserved seats on the blue highland train from Kandy to Ella, or an ethical 4x4 leopard safari in Yala, we look after every detail with one dedicated local point of contact.
          </p>
        </div>
        <div class="grid sm:grid-cols-3 gap-4">
          <div class="rounded-2xl bg-brand-deep-dark text-white p-6">
            <strong class="font-heading font-black text-3xl text-brand-sunlight">12</strong>
            <span class="block text-xs text-white/75 mt-1">Signature Regions Covered</span>
          </div>
          <div class="rounded-2xl bg-brand-deep-dark text-white p-6">
            <strong class="font-heading font-black text-3xl text-brand-coral">100%</strong>
            <span class="block text-xs text-white/75 mt-1">Private Vehicles &amp; Licensed Guides</span>
          </div>
          <div class="rounded-2xl bg-brand-deep-dark text-white p-6">
            <strong class="font-heading font-black text-3xl text-brand-palm">24/7</strong>
            <span class="block text-xs text-white/75 mt-1">On-Island WhatsApp Coordination</span>
          </div>
        </div>
      </section>`;
    refreshIcons();
  }

  function renderContactPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Get In Touch',
        'Speak With Our <span class="text-gradient-sunset">Local Team</span>',
        'Negombo, Sri Lanka • Open Mon - Sun: 8:00 AM - 10:00 PM IST (GMT +5:30).',
        'images/destinations/galle.jpg'
      ) +
      `
      <section class="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10">
        <div class="rounded-[32px] bg-white border border-brand-sand-200 p-8 space-y-5">
          <h2 class="font-heading font-black text-2xl text-brand-deep">Direct Contact</h2>
          <p class="text-sm text-brand-deep-muted">Reach us instantly by WhatsApp, phone, or email for quotes, airport transfers, or custom route advice.</p>
          <div class="space-y-3">
            <a href="https://wa.me/94771234567" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between p-4 rounded-2xl bg-[#25D366]/10 border border-[#25D366]/30 text-brand-deep font-bold text-sm">
              <span>WhatsApp: +94 77 123 4567</span>
              <span>Chat →</span>
            </a>
            <a href="mailto:hello@ceyloratravels.com" class="flex items-center justify-between p-4 rounded-2xl bg-brand-sand-50 border border-brand-sand-200 text-brand-deep font-bold text-sm">
              <span>Email: hello@ceyloratravels.com</span>
              <span>Send →</span>
            </a>
            <div class="p-4 rounded-2xl bg-brand-sand-50 border border-brand-sand-200 text-sm">
              <strong class="block text-brand-deep">Office</strong>
              <span class="text-brand-deep-muted">Negombo, Sri Lanka · Mon - Sun: 8:00 AM - 10:00 PM IST</span>
            </div>
          </div>
        </div>
        <div class="rounded-[32px] bg-brand-deep-dark text-white p-8 grain flex flex-col justify-between">
          <div>
            <span class="text-xs font-bold uppercase tracking-widest text-brand-sunlight">Ready to customize?</span>
            <h3 class="font-heading font-black text-3xl mt-2">Launch the 4-Step Trip Planner</h3>
            <p class="text-sm text-white/75 mt-3 leading-relaxed">Select your destinations, dates, accommodation tier, and budget—your live Boarding Pass generates in seconds.</p>
          </div>
          <a href="#/plan-your-trip" data-route="/plan-your-trip" class="mt-8 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-brand-coral hover:bg-brand-coral-dark font-bold text-sm transition">
            Open Trip Planner →
          </a>
        </div>
      </section>`;
    refreshIcons();
  }

  function renderPlanYourTripPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Tailor-Made Boarding Pass',
        'Plan Your <span class="text-gradient-sunset">Sri Lanka Trip</span>',
        'Watch your boarding pass fill in across four quick steps — zero payment required.',
        'images/backgrounds/customize-bg.jpg'
      ) + `<div id="builderMount">${renderBuilderSectionHTML(true)}</div>`;
    wireBuilderEvents(out, true);
    refreshIcons();
  }

  function renderMapPage() {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML(
        'Geographic Discovery',
        'Interactive <span class="text-gradient-sunset">Sri Lanka Map</span>',
        'Tap any pin across the island to view distance from Colombo, best seasons, and highlights.',
        'images/sri-lanka-illustrated-map.jpg'
      ) +
      `
      <section class="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div id="mapFilterTabs" class="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          ${['All', 'Culture & Heritage', 'Wildlife', 'Mountains', 'Beaches']
            .map(
              (cat) => `<button type="button" data-map-cat="${cat}" class="px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                state.mapFilter === cat ? 'bg-brand-deep text-white' : 'bg-white border border-brand-sand-200 text-brand-deep-muted'
              }">${cat}</button>`
            )
            .join('')}
        </div>
        <div class="grid lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] rounded-[36px] overflow-hidden bg-brand-deep-dark shadow-2xl">
          <div class="relative py-4 px-3 lg:py-5 lg:px-4 bg-[#E2ECF0] flex items-center justify-center">
            <div class="relative w-full max-w-[420px] aspect-[682/1024] mx-auto">
              <img src="images/sri-lanka-illustrated-map.jpg" alt="Illustrated map of Sri Lanka" class="w-full h-full object-cover rounded-2xl" />
              <svg id="mapArcSvg" viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 w-full h-full pointer-events-none z-10"></svg>
              <div id="mapPinsOverlay" class="absolute inset-0 z-20"></div>
            </div>
          </div>
          <div id="mapSpotlightPane" class="flex flex-col justify-between p-6 sm:p-10 text-white"></div>
        </div>
        <div id="mapQuickStrip" class="mt-5 flex gap-2 overflow-x-auto no-scrollbar pb-2"></div>
      </section>`;
    initMapExplorerInteractive();
    refreshIcons();
  }

  function renderUtilityPage(title, content) {
    const out = $('#mainOutlet');
    out.innerHTML =
      pageBannerHTML('Ceylora Travels', esc(title), 'Official guest information & travel standards.', '') +
      `<section class="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="rounded-[28px] bg-white border border-brand-sand-200 p-8 text-sm text-brand-deep-muted leading-relaxed space-y-4">
          ${content}
        </div>
      </section>`;
    refreshIcons();
  }

  /* ------------------------------------------------------------------------
     ROUTE DISPATCHER
     ------------------------------------------------------------------------ */
  function renderCurrentRoute() {
    const r = state.route;
    if (r === '/' || r === '') return renderHomePage();
    if (r === '/destinations') return renderDestinationsDirectory();
    if (r.startsWith('/destinations/')) return renderDestinationDetail(r.split('/destinations/')[1]);
    if (r === '/tours') return renderToursDirectory();
    if (r.startsWith('/tours/')) return renderTourDetail(r.split('/tours/')[1]);
    if (r === '/experiences') return renderExperiencesPage();
    if (r === '/map') return renderMapPage();
    if (r === '/gallery') return renderGalleryPage();
    if (r === '/travel-journal') return renderTravelJournalPage();
    if (r === '/about') return renderAboutPage();
    if (r === '/contact') return renderContactPage();
    if (r === '/plan-your-trip') return renderPlanYourTripPage();
    if (r === '/privacy-policy') {
      return renderUtilityPage(
        'Privacy Policy',
        '<p>Ceylora Travels collects trip inquiry details solely to prepare bespoke Sri Lanka travel proposals and coordinate private tour logistics. We never sell or share guest contact details with unrelated third parties.</p>'
      );
    }
    if (r === '/terms-and-conditions') {
      return renderUtilityPage(
        'Terms & Conditions',
        '<p>All private itineraries drafted by Ceylora Travels include transparent vehicle, chauffeur-guide, and accommodation breakdowns before booking confirmation.</p>'
      );
    }
    if (r === '/photo-credits') {
      return renderUtilityPage(
        'Photo Credits',
        '<p>Island showcase visuals depicting Sri Lanka’s heritage sites, hill country railways, wildlife parks, and coastlines by Ceylora Travels and licensed photography contributors.</p>'
      );
    }
    return renderHomePage();
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    state.route = getRouteFromHash();
    initClocks();
    initWelcomeAndSound();
    initHeaderAndDrawer();
    initSearchModal();
    initLightbox();
    renderCurrentRoute();
    refreshIcons();
  });
})();
