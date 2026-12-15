/* ==========================================================================
   CEYLON CHAUFFEUR GUIDE — PORTFOLIO APP & GSAP CHOREOGRAPHY
   ========================================================================== */
(() => {
  "use strict";

  const DATA = window.CEYLON_DATA;
  if (!DATA) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";

  if (hasGSAP && hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  const refreshIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  };

  /* ------------------------------------------------------------------------
     1. PRELOADER & HERO ENTRANCE
     ------------------------------------------------------------------------ */
  function initPreloader(onComplete) {
    const preloader = document.getElementById("preloader");
    const fill = document.getElementById("preloaderFill");
    const inner = document.getElementById("preloaderInner");

    if (!preloader) {
      if (onComplete) onComplete();
      return;
    }

  DATA.heroSlides.forEach((slide, idx) => {
    const div = document.createElement("div");
    div.className = `hero-slide${idx === 0 ? " is-selected" : ""}`;
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", slide.alt);
    div.style.backgroundImage = `url('${isMobile() ? slide.mobileImage : slide.image}')`;
    if (idx === 0) div.style.opacity = "1";
    heroSliderEl.appendChild(div);
  });

  function updateHeroCopy(idx, animate = true) {
    const slide = DATA.heroSlides[idx];
    if (!slide) return;

    if (heroRegionText) heroRegionText.textContent = slide.region;
    if (heroDesc) heroDesc.textContent = slide.description;
    if (heroExploreBtn) heroExploreBtn.setAttribute("data-exp-slug", slide.slug);

    if (heroHeadline) {
      // Split characters for 3D kinetic reveal
      heroHeadline.innerHTML = slide.name
        .split("")
        .map((ch) =>
          ch === " "
            ? `<span class="split-char">&nbsp;</span>`
            : `<span class="split-char">${ch}</span>`
        )
        .join("");

      if (animate && window.gsap && !prefersReducedMotion) {
        gsap.fromTo(
          "#heroHeadline .split-char",
          { yPercent: 100, opacity: 0, rotateX: -45 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.72,
            stagger: 0.03,
            ease: "expo.out",
            clearProps: "transform"
          }
        );
        if (heroRegionText && heroDesc) {
          gsap.fromTo(
            [heroRegionText.parentElement, heroDesc],
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out" }
          );
        }
      }
    }

    if (prefersReducedMotion || !hasGSAP) {
      preloader.style.display = "none";
      if (onComplete) onComplete();
      return;
    }

    const tl = window.gsap.timeline({
      onComplete: () => {
        preloader.style.display = "none";
        if (onComplete) onComplete();
      }
    });

    tl.to(fill, { width: "100%", duration: 0.55, ease: "power2.inOut" })
      .to(inner, { opacity: 0, y: -14, duration: 0.25, ease: "power2.in" })
      .to(preloader, { yPercent: -100, duration: 0.65, ease: "power4.inOut" }, "-=0.08");
  }

  function playHeroEntrance() {
    if (prefersReducedMotion || !hasGSAP) return;
    const copyItems = document.querySelectorAll("#heroCopy > *");
    const footerBar = document.querySelector(".hero-footer-bar");

    window.gsap.fromTo(
      copyItems,
      { y: 26, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform"
      }
    );

    if (footerBar) {
      window.gsap.fromTo(
        footerBar,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.28, ease: "power3.out", clearProps: "transform" }
      );
    }
  }

  /* ------------------------------------------------------------------------
     2. HEADER AUTO-HIDE & FULLSCREEN NAVIGATION OVERLAY
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById("siteHeader");
    const menuToggle = document.getElementById("menuToggle");
    const navOverlay = document.getElementById("navOverlay");
    const navLinks = document.querySelectorAll(".nav-link");

    let isOpen = false;
    let lastScrollY = window.scrollY;

    const setMenuState = (open) => {
      isOpen = open;
      menuToggle?.classList.toggle("is-open", open);
      menuToggle?.setAttribute("aria-expanded", String(open));
      navOverlay?.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";

      if (open && hasGSAP && !prefersReducedMotion) {
        window.gsap.fromTo(
          navLinks,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.055, ease: "power3.out", clearProps: "transform" }
        );
      }
    };

    menuToggle?.addEventListener("click", () => setMenuState(!isOpen));

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetSelector = link.getAttribute("data-nav") || link.getAttribute("href");
        if (targetSelector && targetSelector.startsWith("#")) {
          const targetEl = document.querySelector(targetSelector);
          if (targetEl) {
            e.preventDefault();
            setMenuState(false);
            targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
          }
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) setMenuState(false);
    });

    window.addEventListener(
      "scroll",
      () => {
        if (!header || isOpen) return;
        const currentY = window.scrollY;
        if (currentY > 140 && currentY > lastScrollY + 6) {
          header.classList.add("is-hidden");
        } else if (currentY < lastScrollY - 6 || currentY <= 80) {
          header.classList.remove("is-hidden");
        }
        lastScrollY = currentY;
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     3. HERO PHOTO SLIDER, 4-BAR PROGRESS & PARALLAX
     ------------------------------------------------------------------------ */
  function initHero() {
    const slidesContainer = document.getElementById("heroSlides");
    const slideNameEl = document.getElementById("heroSlideName");
    const slideSubEl = document.getElementById("heroSlideSub");
    const progressBtns = Array.from(document.querySelectorAll("#heroProgress .hp-item"));
    const backdropWrap = document.getElementById("heroBackdropWrap");

    if (!slidesContainer || !DATA.heroSlides.length) return;

    const getSlideImage = (slide) =>
      window.innerWidth <= 768 && slide.mobileImage ? slide.mobileImage : slide.image;

    const slideEls = DATA.heroSlides.map((slide, idx) => {
      const el = document.createElement("div");
      el.className = `hero-slide${idx === 0 ? " is-active" : ""}`;
      el.style.backgroundImage = `url("${getSlideImage(slide)}")`;
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", slide.alt || slide.name);
      slidesContainer.appendChild(el);
      return el;
    });

    let lastMobile = window.innerWidth <= 768;
    window.addEventListener(
      "resize",
      () => {
        const nowMobile = window.innerWidth <= 768;
        if (nowMobile !== lastMobile) {
          lastMobile = nowMobile;
          DATA.heroSlides.forEach((slide, idx) => {
            slideEls[idx].style.backgroundImage = `url("${getSlideImage(slide)}")`;
          });
        }
      },
      { passive: true }
    );

    const SLIDE_DURATION = 5800;
    let activeIdx = 0;
    let startTime = performance.now();

    const updateSlideCaption = (idx) => {
      const slide = DATA.heroSlides[idx];
      if (!slide) return;
      if (slideNameEl) slideNameEl.textContent = slide.name;
      if (slideSubEl) slideSubEl.textContent = slide.caption;
    };

    const setActiveSlide = (idx) => {
      activeIdx = (idx + DATA.heroSlides.length) % DATA.heroSlides.length;
      slideEls.forEach((el, i) => el.classList.toggle("is-active", i === activeIdx));
      progressBtns.forEach((btn, i) => {
        btn.setAttribute("aria-selected", String(i === activeIdx));
        const fill = btn.querySelector(".hp-fill");
        if (fill) {
          fill.style.width = i < activeIdx ? "100%" : "0%";
        }
      });
      updateSlideCaption(activeIdx);
      startTime = performance.now();
    };

    progressBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => setActiveSlide(idx));
    });

    setActiveSlide(0);

    if (!prefersReducedMotion) {
      const tick = (now) => {
        const elapsed = now - startTime;
        const pct = Math.min(100, (elapsed / SLIDE_DURATION) * 100);
        const activeFill = progressBtns[activeIdx]?.querySelector(".hp-fill");
        if (activeFill) activeFill.style.width = `${pct}%`;

        if (elapsed >= SLIDE_DURATION) {
          setActiveSlide(activeIdx + 1);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } else {
      const activeFill = progressBtns[0]?.querySelector(".hp-fill");
      if (activeFill) activeFill.style.width = "100%";
    }

    // GSAP Scroll & Subtle Mouse Parallax on Hero Backdrop
    if (backdropWrap && hasGSAP && !prefersReducedMotion) {
      if (hasScrollTrigger) {
        window.gsap.to(backdropWrap, {
          yPercent: 14,
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }

      if (!isTouchDevice) {
        const xTo = window.gsap.quickTo(backdropWrap, "x", { duration: 0.8, ease: "power3.out" });
        const yTo = window.gsap.quickTo(backdropWrap, "y", { duration: 0.8, ease: "power3.out" });
        const heroSection = document.getElementById("home");

        heroSection?.addEventListener("mousemove", (e) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          xTo(-nx * 24);
          yTo(-ny * 16);
        });

        heroSection?.addEventListener("mouseleave", () => {
          xTo(0);
          yTo(0);
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. MEET YOUR GUIDE — INTERACTIVE PRIVATE VEHICLE SWITCHER
     ------------------------------------------------------------------------ */
  function initVehicleSwitcher() {
    const tabsWrap = document.getElementById("vehicleTabs");
    const bodyWrap = document.getElementById("vehicleBody");
    if (!tabsWrap || !bodyWrap || !DATA.vehicles.length) return;

    const renderVehicle = (vehicle, animate = true) => {
      bodyWrap.innerHTML = `
        <div class="v-model">${vehicle.model}</div>
        <div class="v-specs">
          <span>${vehicle.guests}</span>
          <span>•</span>
          <span>${vehicle.luggage}</span>
        </div>
        <p class="v-desc">${vehicle.idealFor}</p>
        <div class="v-features">
          ${vehicle.features.map((f) => `<span class="v-feat-chip">${f}</span>`).join("")}
        </div>
      `;

      if (animate && hasGSAP && !prefersReducedMotion) {
        window.gsap.fromTo(
          bodyWrap.children,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: "power2.out" }
        );
      }
    };

    DATA.vehicles.forEach((v, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `v-tab${idx === 0 ? " is-active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.textContent = v.label;

      btn.addEventListener("click", () => {
        tabsWrap.querySelectorAll(".v-tab").forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        renderVehicle(v, true);
      });

      tabsWrap.appendChild(btn);
    });

    renderVehicle(DATA.vehicles[0], false);
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE SRI LANKA ROUTE MAP (ALL 12 DESTINATIONS)
     ------------------------------------------------------------------------ */
  let addStopToBuilder = () => {};

  function initMapExplorer() {
    const pinsLayer = document.getElementById("mapPinsLayer");
    const pillsWrap = document.getElementById("mapPills");
    const imgEl = document.getElementById("mapDetailImg");
    const driveEl = document.getElementById("mapDetailDrive");
    const seasonEl = document.getElementById("mapDetailSeason");
    const regionEl = document.getElementById("mapDetailRegion");
    const titleEl = document.getElementById("mapDetailTitle");
    const descEl = document.getElementById("mapDetailDesc");
    const highlightsEl = document.getElementById("mapDetailHighlights");
    const addBtn = document.getElementById("mapAddRouteBtn");
    const detailBody = document.querySelector(".map-detail-body");

    if (!pinsLayer || !pillsWrap || !DATA.mapDestinations.length) return;

    let currentDest = DATA.mapDestinations[0];

    const selectDestination = (dest, animate = true) => {
      currentDest = dest;

      pinsLayer.querySelectorAll(".map-pin").forEach((pin) => {
        pin.classList.toggle("is-active", pin.dataset.id === dest.id);
      });
      pillsWrap.querySelectorAll(".map-pill-btn").forEach((pill) => {
        pill.classList.toggle("is-active", pill.dataset.id === dest.id);
      });

      if (imgEl) {
        imgEl.src = dest.image;
        imgEl.alt = dest.name;
      }
      if (driveEl) driveEl.innerHTML = `<i data-lucide="car"></i> ${dest.drive}`;
      if (seasonEl) seasonEl.innerHTML = `<i data-lucide="sun"></i> Best: ${dest.bestTime}`;
      if (regionEl) regionEl.textContent = dest.region;
      if (titleEl) titleEl.textContent = dest.name;
      if (descEl) descEl.textContent = dest.description;
      if (highlightsEl) {
        highlightsEl.innerHTML = dest.highlights
          .map((h) => `<span class="hl-chip">${h}</span>`)
          .join("");
      }

      refreshIcons();

      if (animate && detailBody && hasGSAP && !prefersReducedMotion) {
        window.gsap.fromTo(
          detailBody,
          { y: 12, opacity: 0.45 },
          { y: 0, opacity: 1, duration: 0.38, ease: "power2.out" }
        );
      }
    };

    DATA.mapDestinations.forEach((dest) => {
      // Pin on SVG map
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "map-pin";
      pin.dataset.id = dest.id;
      pin.style.left = `${(dest.coords.x / 400) * 100}%`;
      pin.style.top = `${(dest.coords.y / 540) * 100}%`;
      pin.setAttribute("aria-label", `Inspect ${dest.name}`);
      pin.innerHTML = `<span class="map-pin-dot"></span><span class="map-pin-label">${dest.name}</span>`;
      pin.addEventListener("click", () => selectDestination(dest, true));
      pinsLayer.appendChild(pin);

      // Pill selector below map
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "map-pill-btn";
      pill.dataset.id = dest.id;
      pill.textContent = dest.name;
      pill.addEventListener("click", () => selectDestination(dest, true));
      pillsWrap.appendChild(pill);
    });

    addBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      addStopToBuilder(currentDest.name);
      const builderEl = document.getElementById("trip-builder");
      builderEl?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    });

    selectDestination(DATA.mapDestinations[0], false);
  }

  /* ------------------------------------------------------------------------
     6. SIGNATURE ITINERARIES (3D TILT CARDS + DAY-BY-DAY DRAWER MODAL)
     ------------------------------------------------------------------------ */
  let loadStopsIntoBuilder = () => {};

  function initItineraries() {
    const grid = document.getElementById("itinerariesGrid");
    const modal = document.getElementById("itineraryModal");
    const backdrop = document.getElementById("itineraryBackdrop");
    const closeBtn = document.getElementById("closeItineraryBtn");
    const modalBody = document.getElementById("itineraryModalBody");

    if (!grid || !DATA.itineraries.length) return;

    const closeModal = () => {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openModal = (itin) => {
      if (!modal || !modalBody) return;
      modalBody.innerHTML = `
        <img class="im-cover" src="${itin.image}" alt="${itin.title}" />
        <span class="eyebrow">${itin.duration} • ${itin.tag}</span>
        <h3 class="section-title" style="font-size: clamp(1.9rem, 3vw, 2.5rem); margin-bottom: 0.7rem;">${itin.title}</h3>
        <p class="body-copy">${itin.summary}</p>
        <div class="im-day-list">
          ${itin.days
            .map(
              (d) => `
            <div class="im-day">
              <span>${d.day}</span>
              <h4>${d.title}</h4>
              <p>${d.detail}</p>
            </div>
          `
            )
            .join("")}
        </div>
        <button type="button" class="btn-primary" id="imCustomizeBtn">
          <span>Customize This Route in Builder</span>
          <i data-lucide="arrow-right"></i>
        </button>
      `;

      refreshIcons();

      const customizeBtn = document.getElementById("imCustomizeBtn");
      customizeBtn?.addEventListener("click", () => {
        const mappedStops = itin.stops.map((s) => (s === "Yala" ? "Yala National Park" : s));
        loadStopsIntoBuilder(mappedStops);
        closeModal();
        document
          .getElementById("trip-builder")
          ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      });

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    closeBtn?.addEventListener("click", closeModal);
    backdrop?.addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal?.classList.contains("is-open")) closeModal();
    });

    DATA.itineraries.forEach((itin) => {
      const card = document.createElement("article");
      card.className = "itin-card reveal-up";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `View day-by-day plan for ${itin.title}`);

      card.innerHTML = `
        <div class="itin-media mask-reveal">
          <img src="${itin.image}" alt="${itin.title}" loading="lazy" />
          <div class="itin-badges">
            <span>${itin.duration}</span>
            <span class="is-gold">${itin.tag}</span>
          </div>
        </div>
        <div class="itin-body">
          <h3 class="itin-title">${itin.title}</h3>
          <p class="itin-summary">${itin.summary}</p>
          <div class="itin-stops">
            ${itin.stops.map((s) => `<span class="itin-stop">${s}</span>`).join("")}
          </div>
          <span class="itin-link">
            <span>View Day-by-Day Plan</span>
            <i data-lucide="arrow-up-right"></i>
          </span>
        </div>
      `;

      card.addEventListener("click", () => openModal(itin));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(itin);
        }
      });

      // Subtle 3D tilt on desktop via gsap.quickTo
      if (hasGSAP && !prefersReducedMotion && !isTouchDevice) {
        const rotX = window.gsap.quickTo(card, "rotationX", { duration: 0.45, ease: "power2.out" });
        const rotY = window.gsap.quickTo(card, "rotationY", { duration: 0.45, ease: "power2.out" });
        window.gsap.set(card, { transformPerspective: 900 });

        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          rotX(-y * 7);
          rotY(x * 7);
        });

        card.addEventListener("mouseleave", () => {
          rotX(0);
          rotY(0);
        });
      }

      grid.appendChild(card);
    });

    refreshIcons();
  }

  /* ------------------------------------------------------------------------
     7. EXPERIENCE SRI LANKA — 5-PANEL EXPANDING ACCORDION
     ------------------------------------------------------------------------ */
  function initExperiencesAccordion() {
    const container = document.getElementById("expAccordion");
    if (!container || !DATA.experiences.length) return;

    const panels = DATA.experiences.map((exp, idx) => {
      const panel = document.createElement("article");
      panel.className = `exp-panel${idx === 0 ? " is-active" : ""}`;
      panel.tabIndex = 0;

      panel.innerHTML = `
        <img src="${exp.image}" alt="${exp.title}" loading="lazy" />
        <div class="exp-scrim" aria-hidden="true"></div>
        <div class="exp-strip">
          <span>${exp.num}</span>
          <span>${exp.title}</span>
        </div>
        <div class="exp-body">
          <span class="exp-tag">${exp.num} — ${exp.tag}</span>
          <h3>${exp.title}</h3>
          <p>${exp.description}</p>
        </div>
      `;

      const activate = () => {
        panels.forEach((p) => p.classList.remove("is-active"));
        panel.classList.add("is-active");
      };

      panel.addEventListener("click", activate);
      panel.addEventListener("mouseenter", () => {
        if (!isTouchDevice) activate();
      });
      panel.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });

      container.appendChild(panel);
      return panel;
    });
  }

  /* ------------------------------------------------------------------------
     8. 4-STEP CUSTOM ROUTE BUILDER & LIVE BOARDING PASS
     ------------------------------------------------------------------------ */
  function initTripBuilder() {
    const tabs = Array.from(document.querySelectorAll("#builderTabs .b-tab"));
    const panels = Array.from(document.querySelectorAll(".b-panel"));
    const destGrid = document.getElementById("builderDestGrid");
    const prevBtn = document.getElementById("builderPrevBtn");
    const nextBtn = document.getElementById("builderNextBtn");

    const nameInput = document.getElementById("builderName");
    const monthInput = document.getElementById("builderMonth");
    const notesInput = document.getElementById("builderNotes");

    const bpDuration = document.getElementById("bpDuration");
    const bpPace = document.getElementById("bpPace");
    const bpStay = document.getElementById("bpStay");
    const bpStopCount = document.getElementById("bpStopCount");
    const bpStopsPills = document.getElementById("bpStopsPills");
    const bpWaBtn = document.getElementById("bpWhatsappBtn");
    const bpEmailBtn = document.getElementById("bpEmailBtn");

    if (!destGrid) return;

    const state = {
      step: 1,
      stops: ["Sigiriya", "Ella", "Galle Fort"],
      duration: "8–12 Days",
      pace: "Balanced",
      stay: "Deluxe",
      name: "",
      month: "",
      notes: ""
    };

    const buildInquiryMessage = () => {
      const stopsList = state.stops.length ? state.stops.join(" → ") : "Open to recommendations";
      const lines = [
        "Hello Ceylon Chauffeur Guide!",
        "I would love to plan a private Sri Lanka journey:",
        `• Route Stops: ${stopsList}`,
        `• Duration: ${state.duration}`,
        `• Travel Pace: ${state.pace}`,
        `• Stay Style: ${state.stay}`
      ];
      if (state.name.trim()) lines.push(`• Name: ${state.name.trim()}`);
      if (state.month.trim()) lines.push(`• Travel Month: ${state.month.trim()}`);
      if (state.notes.trim()) lines.push(`• Notes: ${state.notes.trim()}`);
      return lines.join("\n");
    };

    const updateBoardingPass = () => {
      if (bpDuration) bpDuration.textContent = state.duration;
      if (bpPace) bpPace.textContent = state.pace;
      if (bpStay) bpStay.textContent = state.stay;
      if (bpStopCount) {
        bpStopCount.textContent =
          state.stops.length === 1 ? "1 Selected" : `${state.stops.length} Selected`;
      }
      if (bpStopsPills) {
        bpStopsPills.innerHTML = state.stops.length
          ? state.stops.map((s) => `<span class="bp-pill">${s}</span>`).join("")
          : `<span class="bp-pill">Flexible Island Route</span>`;
      }

      const msg = buildInquiryMessage();
      if (bpWaBtn) {
        bpWaBtn.href = `https://wa.me/94770000000?text=${encodeURIComponent(msg)}`;
      }
      if (bpEmailBtn) {
        const subject = `Private Sri Lanka Route Inquiry (${state.duration})`;
        bpEmailBtn.href = `mailto:hello@ceylonchauffeurguide.com?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(msg)}`;
      }
    };

    const syncDestTiles = () => {
      destGrid.querySelectorAll(".b-dest-tile").forEach((tile) => {
        const selected = state.stops.includes(tile.dataset.name);
        tile.classList.toggle("is-selected", selected);
        const check = tile.querySelector(".b-dest-check");
        if (check) check.textContent = selected ? "✓" : "+";
      });
    };

    const goToStep = (stepNum) => {
      state.step = Math.max(1, Math.min(4, stepNum));
      tabs.forEach((t) => t.classList.toggle("is-active", Number(t.dataset.step) === state.step));
      panels.forEach((p) => p.classList.toggle("is-active", Number(p.dataset.panel) === state.step));

      if (prevBtn) prevBtn.disabled = state.step === 1;
      if (nextBtn) {
        const label = nextBtn.querySelector("span");
        if (label) label.textContent = state.step === 4 ? "Send on WhatsApp" : "Next Step";
      }
    };

    // Render all 12 destinations as selectable tiles
    DATA.mapDestinations.forEach((dest) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "b-dest-tile";
      tile.dataset.name = dest.name;
      tile.innerHTML = `
        <img src="${dest.image}" alt="${dest.name}" loading="lazy" />
        <span class="b-dest-check">+</span>
        <span class="b-dest-name">${dest.name}</span>
      `;

      tile.addEventListener("click", () => {
        const idx = state.stops.indexOf(dest.name);
        if (idx >= 0) {
          state.stops.splice(idx, 1);
        } else {
          state.stops.push(dest.name);
        }
        syncDestTiles();
        updateBoardingPass();
      });

      destGrid.appendChild(tile);
    });

    // Expose hooks for Map Explorer & Itinerary Modal
    addStopToBuilder = (stopName) => {
      if (!state.stops.includes(stopName)) {
        state.stops.push(stopName);
      }
      goToStep(1);
      syncDestTiles();
      updateBoardingPass();
    };

    loadStopsIntoBuilder = (stopsArray) => {
      const validNames = new Set(DATA.mapDestinations.map((d) => d.name));
      const filtered = stopsArray.filter((s) => validNames.has(s));
      if (filtered.length) {
        state.stops = [...filtered];
      }
      goToStep(1);
      syncDestTiles();
      updateBoardingPass();
    };

    // Step tab & prev/next buttons
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => goToStep(Number(tab.dataset.step)));
    });

    prevBtn?.addEventListener("click", () => goToStep(state.step - 1));
    nextBtn?.addEventListener("click", () => {
      if (state.step < 4) {
        goToStep(state.step + 1);
      } else if (bpWaBtn?.href) {
        window.open(bpWaBtn.href, "_blank", "noopener,noreferrer");
      }
    });

    // Option groups (duration, pace, stay)
    document.querySelectorAll("[data-group]").forEach((groupEl) => {
      const groupKey = groupEl.getAttribute("data-group");
      const items = groupEl.querySelectorAll("button[data-value]");
      items.forEach((btn) => {
        btn.addEventListener("click", () => {
          items.forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          if (groupKey && Object.prototype.hasOwnProperty.call(state, groupKey)) {
            state[groupKey] = btn.getAttribute("data-value") || state[groupKey];
            updateBoardingPass();
          }
        });
      });
    });

    // Step 4 text inputs
    nameInput?.addEventListener("input", () => {
      state.name = nameInput.value;
      updateBoardingPass();
    });
    monthInput?.addEventListener("input", () => {
      state.month = monthInput.value;
      updateBoardingPass();
    });
    notesInput?.addEventListener("input", () => {
      state.notes = notesInput.value;
      updateBoardingPass();
    });

    syncDestTiles();
    updateBoardingPass();
    goToStep(1);
  }

  /* ------------------------------------------------------------------------
     9. LIVE COLOMBO CLOCK (ASIA/COLOMBO)
     ------------------------------------------------------------------------ */
  function initSriLankaClock() {
    const clockEl = document.getElementById("sriLankaClock");
    if (!clockEl) return;

    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Colombo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });

    const update = () => {
      clockEl.textContent = fmt.format(new Date());
    };
    update();
    setInterval(update, 15000);
  }

  /* ------------------------------------------------------------------------
     10. DESKTOP CURSOR RING & MAGNETIC BUTTONS
     ------------------------------------------------------------------------ */
  function initCursorAndMagnetics() {
    if (prefersReducedMotion || isTouchDevice) return;

    const ring = document.getElementById("cursorRing");
    if (ring) {
      let mx = -100;
      let my = -100;
      let rx = -100;
      let ry = -100;

      window.addEventListener(
        "mousemove",
        (e) => {
          mx = e.clientX;
          my = e.clientY;
        },
        { passive: true }
      );

      const renderRing = () => {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = `translate3d(${rx - 17}px, ${ry - 17}px, 0)`;
        requestAnimationFrame(renderRing);
      };
      requestAnimationFrame(renderRing);

      document.addEventListener("mouseover", (e) => {
        const interactive = e.target.closest("a, button, .itin-card, .exp-panel");
        ring.classList.toggle("is-active", Boolean(interactive));
      });
    }

    if (hasGSAP) {
      document.querySelectorAll(".magnetic").forEach((btn) => {
        const xTo = window.gsap.quickTo(btn, "x", { duration: 0.45, ease: "power3.out" });
        const yTo = window.gsap.quickTo(btn, "y", { duration: 0.45, ease: "power3.out" });

        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          xTo(dx * 0.22);
          yTo(dy * 0.22);
        });

        btn.addEventListener("mouseleave", () => {
          xTo(0);
          yTo(0);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     11. GSAP SCROLLTRIGGER CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  function initScrollChoreography() {
    const ratingBars = document.querySelectorAll("#ratingBars .r-bar-fill");

    // Always fill rating bars immediately if reduced motion or no GSAP
    if (prefersReducedMotion || !hasGSAP || !hasScrollTrigger) {
      ratingBars.forEach((bar) => {
        bar.style.width = bar.dataset.width || "0%";
      });
      return;
    }

    const gsap = window.gsap;

    // Top scroll progress bar
    const progressEl = document.getElementById("scrollProgress");
    if (progressEl) {
      gsap.to(progressEl, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.15
        }
      });
    }

    // Guide portrait layered parallax
    const secondaryPhoto = document.querySelector(".guide-photo-secondary");
    const badgeCard = document.querySelector(".guide-badge-card");
    if (secondaryPhoto) {
      gsap.to(secondaryPhoto, {
        y: -36,
        ease: "none",
        scrollTrigger: {
          trigger: "#guide",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    }
    if (badgeCard) {
      gsap.to(badgeCard, {
        y: -22,
        ease: "none",
        scrollTrigger: {
          trigger: "#guide",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    }

    // Clip-path wipe reveal for editorial photography
    gsap.utils.toArray(".mask-reveal").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(16% 0% 0% 0%)", opacity: 0.35 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true
          }
        }
      );
    });

    // Editorial upward text & card reveals
    gsap.utils.toArray(".reveal-up").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          }
        }
      );
    });

    // Experiences accordion depth-scale entrance
    const expPanels = document.querySelectorAll(".exp-panel");
    if (expPanels.length) {
      gsap.fromTo(
        expPanels,
        { scale: 0.92, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: "#expAccordion",
            start: "top 84%",
            once: true
          }
        }
      );
    }

    // Guide stat count-up
    document.querySelectorAll(".g-stat strong[data-count]").forEach((statEl) => {
      const target = Number(statEl.dataset.count) || 0;
      const suffix = statEl.dataset.suffix || "";
      const counter = { val: 0 };

      gsap.to(counter, {
        val: target,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: statEl,
          start: "top 88%",
          once: true
        },
        onUpdate: () => {
          statEl.textContent = `${Math.round(counter.val).toLocaleString()}${suffix}`;
        }
      });
    });

    // Guest reviews 5.0 counter + rating bars
    const ratingEl = document.getElementById("ratingCounter");
    if (ratingEl) {
      const scoreObj = { val: 0 };
      gsap.to(scoreObj, {
        val: 5.0,
        duration: 1.3,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#reviews",
          start: "top 82%",
          once: true
        },
        onUpdate: () => {
          ratingEl.textContent = scoreObj.val.toFixed(1);
        }
      });
    }

    if (ratingBars.length) {
      window.ScrollTrigger.create({
        trigger: "#ratingBars",
        start: "top 85%",
        once: true,
        onEnter: () => {
          ratingBars.forEach((bar) => {
            bar.style.width = bar.dataset.width || "0%";
          });
        }
      });
    }

    window.addEventListener("load", () => {
      window.ScrollTrigger.refresh();
    });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    refreshIcons();
    initNavigation();
    initHero();
    initVehicleSwitcher();
    initTripBuilder();
    initMapExplorer();
    initItineraries();
    initExperiencesAccordion();
    initSriLankaClock();
    initCursorAndMagnetics();
    initScrollChoreography();
    initPreloader(playHeroEntrance);
  });
})();
