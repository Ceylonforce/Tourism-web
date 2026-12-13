(function () {
  const DATA = window.CEYLON_DATA;
  const isMobile = () => window.innerWidth <= 768;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const refreshIcons = () => {
    if (window.lucide) window.lucide.createIcons();
  };
  refreshIcons();

  // =========================================================================
  // 1. RENDER INTERACTIVE DESTINATION HERO + THUMBNAIL DOCK
  // =========================================================================
  const heroSliderEl = document.getElementById("heroSlider");
  const heroThumbDock = document.getElementById("heroThumbDock");
  const heroHeadline = document.getElementById("heroHeadline");
  const heroRegionText = document.getElementById("heroRegionText");
  const heroDesc = document.getElementById("heroDesc");
  const heroExploreBtn = document.getElementById("heroExploreBtn");
  const heroCopyBlock = document.getElementById("heroCopyBlock");

  DATA.heroSlides.forEach((slide, idx) => {
    const div = document.createElement("div");
    div.className = "hero-slide";
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", slide.alt);
    div.style.backgroundImage = `url('${isMobile() ? slide.mobileImage : slide.image}')`;
    heroSliderEl.appendChild(div);

    const thumb = document.createElement("button");
    thumb.className = `hero-thumb-item${idx === 0 ? " is-active" : ""}`;
    thumb.setAttribute("role", "tab");
    thumb.setAttribute("aria-selected", String(idx === 0));
    thumb.dataset.slide = String(idx);
    thumb.innerHTML = `
      <img class="hero-thumb-img" src="${slide.mobileImage}" alt="${slide.name}" loading="lazy" />
      <div class="hero-thumb-meta">
        <span class="hero-thumb-num">${slide.num}</span>
        <span class="hero-thumb-name">${slide.name}</span>
      </div>
      <div class="hero-thumb-progress"><div class="hero-thumb-fill"></div></div>
    `;
    heroThumbDock.appendChild(thumb);
  });

  function updateHeroCopy(idx, animate = true) {
    const slide = DATA.heroSlides[idx];
    if (!slide) return;

    heroRegionText.textContent = slide.region;
    heroDesc.textContent = slide.description;
    heroExploreBtn.setAttribute("data-exp-slug", slide.slug);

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
      gsap.fromTo(
        [heroRegionText.parentElement, heroDesc],
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out" }
      );
    }

    document.querySelectorAll(".hero-thumb-item").forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  updateHeroCopy(0, false);

  // =========================================================================
  // 2. CINEMATIC BOARDING-PASS PRELOADER
  // =========================================================================
  const loadingScreen = document.getElementById("loadingScreen");
  const loadingFill = document.getElementById("loadingFill");
  const loadingPercent = document.getElementById("loadingPercent");
  const loadingLinebox = document.getElementById("loadingLinebox");
  const navBar = document.getElementById("navBar");

  let progress = 0;
  const loadInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 14) + 10;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadInterval);
      if (loadingFill) loadingFill.style.width = "100%";
      if (loadingPercent) loadingPercent.textContent = "100%";

      setTimeout(() => {
        if (loadingLinebox) {
          loadingLinebox.style.opacity = "0";
          loadingLinebox.style.transform = "scale(0.94)";
        }
        if (window.gsap && !prefersReducedMotion) {
          gsap.to(".loading-bar", {
            scaleY: 0,
            duration: 0.72,
            stagger: 0.04,
            ease: "power4.inOut",
            onComplete: () => {
              loadingScreen.classList.add("is-done");
              loadingScreen.style.display = "none";
              navBar.classList.add("is-visible");
              updateHeroCopy(0, true);
            }
          });
        } else {
          loadingScreen.style.display = "none";
          navBar.classList.add("is-visible");
        }
      }, 240);
    } else {
      if (loadingFill) loadingFill.style.width = `${progress}%`;
      if (loadingPercent) loadingPercent.textContent = `${progress}%`;
    }
  }, 48);

  // =========================================================================
  // 3. HERO FLICKITY FADE SLIDER + SYNCHRONIZED THUMBNAIL PROGRESS
  // =========================================================================
  const thumbFills = document.querySelectorAll(".hero-thumb-fill");
  const thumbItems = document.querySelectorAll(".hero-thumb-item");
  const SLIDE_DURATION = 5500;
  let heroFlkty = null;
  let slideStartTime = performance.now();

  if (window.Flickity && heroSliderEl) {
    heroFlkty = new Flickity(heroSliderEl, {
      fade: true,
      wrapAround: true,
      prevNextButtons: false,
      pageDots: false,
      draggable: false,
      pauseAutoPlayOnHover: false
    });

    heroFlkty.on("change", (index) => {
      slideStartTime = performance.now();
      updateHeroCopy(index, true);
    });

    function runProgressLoop(now) {
      const elapsed = now - slideStartTime;
      const pct = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
      const activeIdx = heroFlkty.selectedIndex;

      thumbFills.forEach((fill, idx) => {
        fill.style.width = idx === activeIdx ? `${pct}%` : "0%";
      });

      if (elapsed >= SLIDE_DURATION) {
        slideStartTime = performance.now();
        heroFlkty.next();
      }
      requestAnimationFrame(runProgressLoop);
    }

    requestAnimationFrame(runProgressLoop);

    thumbItems.forEach((item) => {
      item.addEventListener("click", () => {
        const idx = Number(item.dataset.slide);
        slideStartTime = performance.now();
        heroFlkty.select(idx);
      });
    });
  }

  // =========================================================================
  // 4. DISCOVER THE MANY SIDES OF SRI LANKA — 3D FANNED CARD DECK
  // =========================================================================
  const sidesListEl = document.getElementById("sidesList");
  const sidesDeckEl = document.getElementById("sidesDeck");
  let activeSideIndex = 0;

  if (sidesListEl && sidesDeckEl && DATA.manySides) {
    DATA.manySides.forEach((side, idx) => {
      const btn = document.createElement("button");
      btn.className = `sides-item${idx === 0 ? " is-active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.innerHTML = `
        <div class="sides-item-left">
          <span class="sides-item-num">${side.num}</span>
          <span class="sides-item-title">${side.title}</span>
        </div>
        <span class="sides-item-sub">${side.subtitle}</span>
      `;
      btn.addEventListener("mouseenter", () => setActiveSide(idx));
      btn.addEventListener("click", () => setActiveSide(idx));
      sidesListEl.appendChild(btn);

      const card = document.createElement("div");
      card.className = "sides-card";
      card.innerHTML = `
        <img src="${side.image}" alt="${side.cardTitle}" loading="lazy" />
        <div class="sides-card-overlay">
          <span class="sides-card-num">${side.num} / 0${DATA.manySides.length}</span>
          <h3 class="sides-card-title">${side.cardTitle}</h3>
          <p class="sides-card-sub">${side.subtitle}</p>
        </div>
      `;
      card.addEventListener("click", () => {
        if (idx === activeSideIndex) {
          openExperience(side.slug);
        } else {
          setActiveSide(idx);
        }
      });
      sidesDeckEl.appendChild(card);
    });

    function setActiveSide(index) {
      activeSideIndex = index;
      const items = sidesListEl.querySelectorAll(".sides-item");
      const cards = sidesDeckEl.querySelectorAll(".sides-card");

      items.forEach((el, i) => {
        el.classList.toggle("is-active", i === index);
        el.setAttribute("aria-selected", String(i === index));
      });

      const total = cards.length;
      cards.forEach((card, i) => {
        const offset = (i - index + total) % total;
        const isFront = offset === 0;
        const z = total - offset;
        const rotate = isFront ? 0 : offset % 2 === 1 ? 4 + offset * 2.2 : -(3 + offset * 2);
        const x = isFront ? 0 : offset * 14;
        const y = isFront ? 0 : offset * -8;
        const scale = Math.max(0.84, 1 - offset * 0.045);
        const opacity = isFront ? 1 : Math.max(0.45, 1 - offset * 0.16);

        card.style.zIndex = String(z);
        if (window.gsap && !prefersReducedMotion) {
          gsap.to(card, {
            x,
            y,
            rotation: rotate,
            scale,
            opacity,
            duration: 0.65,
            ease: "power3.out"
          });
        } else {
          card.style.transform = `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;
          card.style.opacity = String(opacity);
        }
      });
    }

    setActiveSide(0);
  }

  // =========================================================================
  // 5. INTERACTIVE SRI LANKA MAP EXPLORER
  // =========================================================================
  const mapPinsLayer = document.getElementById("mapPinsLayer");
  const mapPillBar = document.getElementById("mapPillBar");
  const mapDetailImg = document.getElementById("mapDetailImg");
  const mapDetailSeason = document.getElementById("mapDetailSeason");
  const mapDetailRegion = document.getElementById("mapDetailRegion");
  const mapDetailTitle = document.getElementById("mapDetailTitle");
  const mapDetailTagline = document.getElementById("mapDetailTagline");
  const mapDetailDesc = document.getElementById("mapDetailDesc");
  const mapDetailHighlights = document.getElementById("mapDetailHighlights");
  const mapExploreBtn = document.getElementById("mapExploreBtn");
  const mapAddRouteBtn = document.getElementById("mapAddRouteBtn");
  const mapDetailCard = document.getElementById("mapDetailCard");

  let activeMapDest = DATA.mapDestinations[0];

  if (mapPinsLayer && mapPillBar && DATA.mapDestinations) {
    DATA.mapDestinations.forEach((dest, idx) => {
      const pin = document.createElement("button");
      pin.className = `map-pin${idx === 0 ? " is-active" : ""}`;
      pin.style.left = `${(dest.coords.x / 400) * 100}%`;
      pin.style.top = `${(dest.coords.y / 540) * 100}%`;
      pin.dataset.destId = dest.id;
      pin.setAttribute("aria-label", `Select ${dest.name}`);
      pin.innerHTML = `
        <span class="map-pin-dot"></span>
        <span class="map-pin-label">${dest.name}</span>
      `;
      pin.addEventListener("click", () => selectMapDestination(dest.id));
      mapPinsLayer.appendChild(pin);

      const pill = document.createElement("button");
      pill.className = `map-pill-btn${idx === 0 ? " is-active" : ""}`;
      pill.dataset.destId = dest.id;
      pill.textContent = dest.name;
      pill.addEventListener("click", () => selectMapDestination(dest.id));
      mapPillBar.appendChild(pill);
    });

    function selectMapDestination(destId, animate = true) {
      const dest = DATA.mapDestinations.find((d) => d.id === destId);
      if (!dest) return;
      activeMapDest = dest;

      mapPinsLayer.querySelectorAll(".map-pin").forEach((p) => {
        p.classList.toggle("is-active", p.dataset.destId === destId);
      });
      mapPillBar.querySelectorAll(".map-pill-btn").forEach((p) => {
        p.classList.toggle("is-active", p.dataset.destId === destId);
      });

      const applyContent = () => {
        mapDetailImg.src = dest.image;
        mapDetailImg.alt = dest.name;
        mapDetailSeason.innerHTML = `<i data-lucide="sun"></i><span>Best: ${dest.bestTime}</span>`;
        mapDetailRegion.textContent = dest.region;
        mapDetailTitle.textContent = dest.name;
        mapDetailTagline.textContent = dest.tagline;
        mapDetailDesc.textContent = dest.description;
        mapDetailHighlights.innerHTML = dest.highlights
          .map((h) => `<span class="map-hl-chip">${h}</span>`)
          .join("");
        mapExploreBtn.setAttribute("data-exp-slug", dest.slug);
        refreshIcons();
      };

      if (animate && window.gsap && !prefersReducedMotion) {
        gsap.to(mapDetailCard, {
          opacity: 0.45,
          y: 8,
          duration: 0.18,
          ease: "power2.in",
          onComplete: () => {
            applyContent();
            gsap.to(mapDetailCard, {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power3.out"
            });
          }
        });
      } else {
        applyContent();
      }
    }

    selectMapDestination(DATA.mapDestinations[0].id, false);

    if (mapAddRouteBtn) {
      mapAddRouteBtn.addEventListener("click", () => {
        if (activeMapDest) {
          addDestinationToBuilder(activeMapDest.name);
        }
      });
    }
  }

  // =========================================================================
  // 6. FEATURED TOUR PACKAGES BENTO GRID
  // =========================================================================
  const packagesBento = document.getElementById("packagesBento");
  if (packagesBento && DATA.packages) {
    DATA.packages.forEach((pkg, idx) => {
      const card = document.createElement("article");
      const extraClass = pkg.featured ? " is-featured" : idx === 3 ? " is-wide" : "";
      card.className = `pkg-card${extraClass}`;
      card.setAttribute("data-exp-slug", pkg.slug);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        <img src="${pkg.image}" alt="${pkg.title}" loading="lazy" />
        <div class="pkg-card-scrim"></div>
        <div class="pkg-card-top">
          <span class="pkg-duration">${pkg.duration}</span>
          <span class="pkg-badge">${pkg.badge}</span>
        </div>
        <div class="pkg-card-body">
          <h3 class="pkg-title">${pkg.title}</h3>
          <p class="pkg-desc">${pkg.description}</p>
          <div class="pkg-stops">
            ${pkg.stops.map((s) => `<span class="pkg-stop-chip">${s}</span>`).join("")}
          </div>
        </div>
      `;
      packagesBento.appendChild(card);
    });
  }

  // =========================================================================
  // 7. WHY TRAVEL WITH US — SPOTLIGHT RADIAL GLOW
  // =========================================================================
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // =========================================================================
  // 8. EXPERIENCE SRI LANKA WITH EVERY SENSE — 7-PANEL EXPANDING ACCORDION
  // =========================================================================
  const sensoryAccordion = document.getElementById("sensoryAccordion");
  const sensoryCounter = document.getElementById("sensoryCounter");

  if (sensoryAccordion && DATA.sensoryExperiences) {
    DATA.sensoryExperiences.forEach((item, idx) => {
      const panel = document.createElement("article");
      panel.className = `sensory-panel${idx === 0 ? " is-active" : ""}`;
      panel.innerHTML = `
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
        <div class="sensory-panel-scrim"></div>
        <div class="sensory-strip-label">
          <span class="sensory-strip-num">${item.num}</span>
          <span class="sensory-strip-text">${item.title}</span>
        </div>
        <div class="sensory-expanded-body">
          <span class="sensory-exp-tag">${item.num} • ${item.tag}</span>
          <h3 class="sensory-exp-title">${item.title}</h3>
          <p class="sensory-exp-desc">${item.description}</p>
          <div class="sensory-exp-highlights">
            ${item.highlights.map((h) => `<span class="map-hl-chip">${h}</span>`).join("")}
          </div>
          <div>
            <button class="hero-btn-primary" data-exp-slug="${item.slug}">
              <span>Explore Experience</span>
              <i data-lucide="arrow-up-right"></i>
            </button>
          </div>
        </div>
      `;

      const activate = () => {
        sensoryAccordion.querySelectorAll(".sensory-panel").forEach((p, i) => {
          p.classList.toggle("is-active", i === idx);
        });
        if (sensoryCounter) sensoryCounter.textContent = item.num;
      };

      panel.addEventListener("click", (e) => {
        if (!e.target.closest("[data-exp-slug]")) activate();
      });
      panel.addEventListener("mouseenter", () => {
        if (!isMobile()) activate();
      });

      sensoryAccordion.appendChild(panel);
    });
    refreshIcons();
  }

  // =========================================================================
  // 9. ONE POSTCARD AT A TIME — 3D TILT HORIZONTAL DECK
  // =========================================================================
  const postcardsTrack = document.getElementById("postcardsTrack");
  const pcPrevBtn = document.getElementById("pcPrevBtn");
  const pcNextBtn = document.getElementById("pcNextBtn");

  if (postcardsTrack && DATA.postcards) {
    DATA.postcards.forEach((pc) => {
      const card = document.createElement("article");
      card.className = "postcard-item";
      card.setAttribute("data-exp-slug", pc.slug);
      card.innerHTML = `
        <img src="${pc.image}" alt="${pc.name}" loading="lazy" />
        <div class="postcard-scrim"></div>
        <span class="postcard-num">${pc.num}</span>
        <div class="postcard-body">
          <span class="postcard-region">${pc.region}</span>
          <h3 class="postcard-name">${pc.name}</h3>
          <span class="postcard-tag">#${pc.tag}</span>
        </div>
      `;

      // 3D pointer tilt
      if (window.gsap && !prefersReducedMotion && window.matchMedia("(hover: hover)").matches) {
        const rotX = gsap.quickTo(card, "rotationX", { duration: 0.4, ease: "power2.out" });
        const rotY = gsap.quickTo(card, "rotationY", { duration: 0.4, ease: "power2.out" });
        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          rotY(px * 12);
          rotX(-py * 12);
        });
        card.addEventListener("mouseleave", () => {
          rotX(0);
          rotY(0);
        });
      }

      postcardsTrack.appendChild(card);
    });

    const wrap = postcardsTrack.parentElement;
    if (pcPrevBtn) pcPrevBtn.addEventListener("click", () => wrap.scrollBy({ left: -340, behavior: "smooth" }));
    if (pcNextBtn) pcNextBtn.addEventListener("click", () => wrap.scrollBy({ left: 340, behavior: "smooth" }));
  }

  // =========================================================================
  // 10. SMILES ACROSS THE ISLAND — DUAL-ROW POLAROID MARQUEE
  // =========================================================================
  const polaroidRow1 = document.getElementById("polaroidRow1");
  const polaroidRow2 = document.getElementById("polaroidRow2");

  if (polaroidRow1 && polaroidRow2 && DATA.polaroids) {
    const half = Math.ceil(DATA.polaroids.length / 2);
    const setA = DATA.polaroids.slice(0, half);
    const setB = DATA.polaroids.slice(half);

    const buildPolaroids = (items) =>
      [...items, ...items, ...items]
        .map(
          (item) => `
        <figure class="polaroid-card">
          <img src="${item.image}" alt="${item.caption}" loading="lazy" />
          <figcaption class="polaroid-caption">${item.caption}</figcaption>
        </figure>
      `
        )
        .join("");

    polaroidRow1.innerHTML = buildPolaroids(setA);
    polaroidRow2.innerHTML = buildPolaroids(setB);
  }

  // =========================================================================
  // 11. INTERACTIVE 4-STEP ROUTE BUILDER + LIVE BOARDING PASS
  // =========================================================================
  const builderState = {
    step: 1,
    destinations: ["Sigiriya", "Ella", "Galle Fort"],
    duration: "8–12 Days",
    pace: "Balanced",
    stay: "Deluxe"
  };

  const builderDestGrid = document.getElementById("builderDestGrid");
  const builderStepsBar = document.getElementById("builderStepsBar");
  const builderPrevBtn = document.getElementById("builderPrevBtn");
  const builderNextBtn = document.getElementById("builderNextBtn");
  const bpDuration = document.getElementById("bpDuration");
  const bpPace = document.getElementById("bpPace");
  const bpStay = document.getElementById("bpStay");
  const bpStopCount = document.getElementById("bpStopCount");
  const bpStopsPills = document.getElementById("bpStopsPills");
  const bpWhatsappBtn = document.getElementById("bpWhatsappBtn");
  const bpEmailBtn = document.getElementById("bpEmailBtn");
  const builderName = document.getElementById("builderName");
  const builderMonth = document.getElementById("builderMonth");
  const builderNotes = document.getElementById("builderNotes");

  function renderBuilderDestinations() {
    if (!builderDestGrid) return;
    builderDestGrid.innerHTML = "";
    DATA.postcards.forEach((pc) => {
      const selected = builderState.destinations.includes(pc.name);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `builder-dest-tile${selected ? " is-selected" : ""}`;
      tile.innerHTML = `
        <img src="${pc.image}" alt="${pc.name}" loading="lazy" />
        <span class="builder-dest-check">${selected ? "✓" : "+"}</span>
        <span class="builder-dest-name">${pc.name}</span>
      `;
      tile.addEventListener("click", () => {
        if (builderState.destinations.includes(pc.name)) {
          builderState.destinations = builderState.destinations.filter((d) => d !== pc.name);
        } else {
          builderState.destinations.push(pc.name);
        }
        renderBuilderDestinations();
        updateBoardingPass();
      });
      builderDestGrid.appendChild(tile);
    });
  }

  function addDestinationToBuilder(name) {
    if (!builderState.destinations.includes(name)) {
      builderState.destinations.push(name);
      renderBuilderDestinations();
      updateBoardingPass();
    }
  }

  function updateBoardingPass() {
    if (bpDuration) bpDuration.textContent = builderState.duration;
    if (bpPace) bpPace.textContent = builderState.pace;
    if (bpStay) bpStay.textContent = builderState.stay;
    if (bpStopCount) {
      const count = builderState.destinations.length;
      bpStopCount.textContent = count === 0 ? "Flexible" : `${count} Selected`;
    }
    if (bpStopsPills) {
      bpStopsPills.innerHTML =
        builderState.destinations.length > 0
          ? builderState.destinations.map((d) => `<span class="bbc-stop-pill">${d}</span>`).join("")
          : `<span class="bbc-stop-pill">Open to local suggestions</span>`;
    }

    const name = builderName ? builderName.value.trim() : "";
    const month = builderMonth ? builderMonth.value.trim() : "";
    const notes = builderNotes ? builderNotes.value.trim() : "";
    const stops = builderState.destinations.length ? builderState.destinations.join(", ") : "Flexible Island Loop";

    const msg =
      `Hello Ceylon Chauffeur Guide! I would love to plan a private Sri Lanka trip.\n` +
      `• Destinations: ${stops}\n` +
      `• Duration: ${builderState.duration}\n` +
      `• Pace: ${builderState.pace}\n` +
      `• Stay Style: ${builderState.stay}` +
      (month ? `\n• Travel Month: ${month}` : "") +
      (name ? `\n• Name: ${name}` : "") +
      (notes ? `\n• Notes: ${notes}` : "");

    if (bpWhatsappBtn) {
      bpWhatsappBtn.href = `https://wa.me/94770000000?text=${encodeURIComponent(msg)}`;
    }
    if (bpEmailBtn) {
      bpEmailBtn.href = `mailto:hello@ceylonchauffeurguide.com?subject=${encodeURIComponent(
        "Custom Sri Lanka Private Tour Enquiry"
      )}&body=${encodeURIComponent(msg)}`;
    }
  }

  function setBuilderStep(stepNum) {
    builderState.step = Math.max(1, Math.min(4, stepNum));
    document.querySelectorAll(".builder-step-tab").forEach((tab) => {
      tab.classList.toggle("is-active", Number(tab.dataset.step) === builderState.step);
    });
    document.querySelectorAll(".builder-panel").forEach((panel) => {
      panel.classList.toggle("is-active", Number(panel.dataset.panel) === builderState.step);
    });
    if (builderPrevBtn) builderPrevBtn.disabled = builderState.step === 1;
    if (builderNextBtn) {
      builderNextBtn.innerHTML =
        builderState.step === 4
          ? `<span>Send on WhatsApp</span><i data-lucide="message-circle"></i>`
          : `<span>Next Step</span><i data-lucide="arrow-right"></i>`;
      refreshIcons();
    }
  }

  if (builderStepsBar) {
    builderStepsBar.querySelectorAll(".builder-step-tab").forEach((tab) => {
      tab.addEventListener("click", () => setBuilderStep(Number(tab.dataset.step)));
    });
  }

  if (builderPrevBtn) builderPrevBtn.addEventListener("click", () => setBuilderStep(builderState.step - 1));
  if (builderNextBtn) {
    builderNextBtn.addEventListener("click", () => {
      if (builderState.step < 4) {
        setBuilderStep(builderState.step + 1);
      } else if (bpWhatsappBtn) {
        window.open(bpWhatsappBtn.href, "_blank", "noopener,noreferrer");
      }
    });
  }

  document.querySelectorAll("[data-group]").forEach((groupEl) => {
    const groupKey = groupEl.dataset.group;
    groupEl.querySelectorAll("[data-value]").forEach((btn) => {
      btn.addEventListener("click", () => {
        groupEl.querySelectorAll("[data-value]").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        builderState[groupKey] = btn.dataset.value;
        updateBoardingPass();
      });
    });
  });

  [builderName, builderMonth, builderNotes].forEach((input) => {
    if (input) input.addEventListener("input", updateBoardingPass);
  });

  renderBuilderDestinations();
  updateBoardingPass();

  // =========================================================================
  // 12. LIVE SRI LANKA CLOCK (COLOMBO IST)
  // =========================================================================
  const clockEl = document.getElementById("sriLankaClock");
  if (clockEl) {
    const updateClock = () => {
      try {
        const now = new Date();
        clockEl.textContent = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Colombo",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }).format(now);
      } catch {
        clockEl.textContent = "IST";
      }
    };
    updateClock();
    setInterval(updateClock, 15000);
  }

  // =========================================================================
  // 13. HAMBURGER MENU OVERLAY & AMBIENT SOUND
  // =========================================================================
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const menuBars = document.querySelectorAll(".navigation-menu-bar");

  function setMenuOpen(open) {
    menuToggle.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    navMenu.classList.toggle("is-open", open);

    menuBars.forEach((bar, i) => {
      bar.style.transitionDelay = open ? `${i * 0.03}s` : `${(menuBars.length - i) * 0.02}s`;
    });
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!navMenu.classList.contains("is-open"));
  });

  document.querySelectorAll(".menu-button").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("data-nav-target");
      setMenuOpen(false);
      setTimeout(() => {
        if (targetId === "#home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const target = document.querySelector(targetId);
          if (target) target.scrollIntoView({ behavior: "smooth" });
        }
      }, 320);
    });
  });

  // Ambient Sound Toggle (Gentle Island Breeze via Web Audio API)
  const soundToggle = document.getElementById("soundToggle");
  let audioCtx = null;
  let gainNode = null;
  let isPlaying = false;

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          audioCtx = new AudioCtx();
          const bufferSize = audioCtx.sampleRate * 2;
          const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
          const output = buffer.getChannelData(0);
          let lastOut = 0.0;
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = output[i];
            output[i] *= 0.25;
          }
          const noiseNode = audioCtx.createBufferSource();
          noiseNode.buffer = buffer;
          noiseNode.loop = true;

          const filter = audioCtx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = 340;

          gainNode = audioCtx.createGain();
          gainNode.gain.value = 0;

          noiseNode.connect(filter);
          filter.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          noiseNode.start(0);
        }
      }

      isPlaying = !isPlaying;
      if (audioCtx && gainNode) {
        if (audioCtx.state === "suspended") audioCtx.resume();
        gainNode.gain.setTargetAtTime(isPlaying ? 0.18 : 0, audioCtx.currentTime, 0.2);
      }

      soundToggle.innerHTML = `<i data-lucide="${isPlaying ? "volume-2" : "volume-x"}"></i>`;
      refreshIcons();
    });
  }

  // =========================================================================
  // 14. EXPERIENCE DETAIL & ACCOMMODATION OVERLAYS
  // =========================================================================
  const experienceOverlay = document.getElementById("experienceOverlay");
  const experienceDetailBody = document.getElementById("experienceDetailBody");
  const closeExperienceBtn = document.getElementById("closeExperienceBtn");

  function openExperience(slug) {
    const exp = DATA.experiences.find((item) => item.slug === slug);
    if (!exp) return;

    let gridCells = "";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const delay = (r * 3 + c) * 0.045;
        gridCells += `<div class="experience-mask-cell" style="background-image:url('${exp.image}');background-position:${c * 50}% ${r * 50}%;transition-delay:${delay}s;"></div>`;
      }
    }

    experienceDetailBody.innerHTML = `
      <div class="experience-media">
        <div class="experience-mask-grid">${gridCells}</div>
      </div>
      <div class="experience-info">
        <span class="experience-tag">${exp.category} • ${exp.destination}</span>
        <h2 class="two-big-headline">${exp.title}</h2>
        <p class="two-thin-headline">${exp.shortDescription}</p>
        <p class="two-description">${exp.extendedDescription}</p>
        <button class="experience-full-cta" id="experienceGetInTouch">Plan This Route</button>
      </div>
    `;

    experienceOverlay.classList.add("is-open");
    experienceOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    document.getElementById("experienceGetInTouch").addEventListener("click", () => {
      closeExperience();
      setTimeout(() => {
        const builder = document.getElementById("trip-builder");
        if (builder) builder.scrollIntoView({ behavior: "smooth" });
      }, 280);
    });
  }

  function closeExperience() {
    experienceOverlay.classList.remove("is-open");
    experienceOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-exp-slug]");
    if (btn) openExperience(btn.getAttribute("data-exp-slug"));
  });

  if (closeExperienceBtn) closeExperienceBtn.addEventListener("click", closeExperience);

  // Accommodation Tier Overlay
  const accommodationOverlay = document.getElementById("accommodationOverlay");
  const accommodationDetailBody = document.getElementById("accommodationDetailBody");
  const closeAccommodationBtn = document.getElementById("closeAccommodationBtn");

  function openAccommodationTier(tierKey) {
    const tier = DATA.accommodations[tierKey];
    if (!tier) return;

    const rowsHtml = tier.lodges
      .map(
        (lodge, idx) => `
      <div class="accommodation-lodge-row ${idx % 2 === 1 ? "is-right" : ""}">
        <a href="${lodge.url}" target="_blank" rel="noopener noreferrer" class="accommodation-lodge-card">
          <div class="accommodation-lodge-img-wrap">
            <img src="${lodge.image}" alt="${lodge.name}" loading="lazy" />
          </div>
          <div class="accommodation-lodge-meta">
            <span class="accommodation-lodge-num">${lodge.number}</span>
            <div>
              <div class="accommodation-lodge-title">${lodge.name}</div>
              <div class="accommodation-lodge-loc">${lodge.location}</div>
            </div>
          </div>
        </a>
      </div>
    `
      )
      .join("");

    accommodationDetailBody.innerHTML = `
      <h2 class="accommodation-headline">${tier.title}</h2>
      <p class="two-thin-headline" style="text-align:center;">${tier.subtitle}</p>
      ${rowsHtml}
    `;

    accommodationOverlay.scrollTop = 0;
    accommodationOverlay.classList.add("is-open");
    accommodationOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAccommodationTier() {
    accommodationOverlay.classList.remove("is-open");
    accommodationOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-tier]").forEach((card) => {
    card.addEventListener("click", () => openAccommodationTier(card.getAttribute("data-tier")));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openAccommodationTier(card.getAttribute("data-tier"));
      }
    });
  });

  if (closeAccommodationBtn) closeAccommodationBtn.addEventListener("click", closeAccommodationTier);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (experienceOverlay.classList.contains("is-open")) closeExperience();
      if (accommodationOverlay.classList.contains("is-open")) closeAccommodationTier();
      if (navMenu.classList.contains("is-open")) setMenuOpen(false);
    }
  });

  // =========================================================================
  // 15. CUSTOM CURSOR FOLLOWER (DESKTOP ONLY)
  // =========================================================================
  const cursorFollower = document.getElementById("cursorFollower");
  if (cursorFollower && !isMobile()) {
    let cursorX = window.innerWidth / 2;
    let cursorY = window.innerHeight / 2;
    let targetX = cursorX;
    let targetY = cursorY;

    const followCursor = () => {
      cursorX += (targetX - cursorX) * 0.16;
      cursorY += (targetY - cursorY) * 0.16;
      cursorFollower.style.left = `${cursorX}px`;
      cursorFollower.style.top = `${cursorY}px`;
      requestAnimationFrame(followCursor);
    };
    requestAnimationFrame(followCursor);

    window.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    document.addEventListener("mouseover", (e) => {
      if (e.target.closest("a, button, [data-tier], [data-exp-slug], .sensory-panel, .sides-card")) {
        cursorFollower.classList.add("is-active");
      } else {
        cursorFollower.classList.remove("is-active");
      }
    });
  }

  // =========================================================================
  // 16. ADVANCED GSAP CHOREOGRAPHY (SCROLL REVEALS, COUNTERS, PARALLAX, MAGNETS)
  // =========================================================================
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // Scroll progress hairline
    const scrollProgress = document.getElementById("scrollProgress");
    if (scrollProgress) {
      gsap.to(scrollProgress, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.35 }
      });
    }

    // Hero copy scroll-out parallax
    if (heroCopyBlock) {
      gsap.to(heroCopyBlock, {
        yPercent: -28,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: ".relative-position",
          start: "top bottom",
          end: "top top",
          scrub: true
        }
      });
    }

    // Headline entrances
    gsap.utils.toArray("main .split-headline").forEach((headline) => {
      gsap.from(headline, {
        y: 38,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: headline, start: "top 86%", once: true }
      });
    });

    // Stats pill bar animated counters
    ScrollTrigger.create({
      trigger: "#statsPillBar",
      start: "top 88%",
      once: true,
      onEnter: () => {
        gsap.from("#statsPillBar", { y: 40, opacity: 0, duration: 0.85, ease: "power3.out" });
        document.querySelectorAll(".stats-pill-num[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix || "";
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = `${Math.round(obj.val)}${suffix}`;
            }
          });
        });
      }
    });

    // Map shell entrance
    gsap.from(".map-shell", {
      y: 50,
      opacity: 0,
      duration: 0.95,
      ease: "power3.out",
      scrollTrigger: { trigger: ".map-shell", start: "top 84%", once: true }
    });

    // Tour packages bento stagger
    gsap.from(".pkg-card", {
      y: 55,
      opacity: 0,
      scale: 0.96,
      duration: 0.9,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".packages-bento", start: "top 84%", once: true }
    });

    // Why Travel With Us dark bento stagger
    gsap.from(".why-card", {
      y: 48,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".why-bento-grid", start: "top 82%", once: true }
    });

    // Sensory accordion entrance
    gsap.from(".sensory-panel", {
      y: 45,
      opacity: 0,
      duration: 0.85,
      stagger: 0.07,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".sensory-accordion", start: "top 84%", once: true }
    });

    // Sticky Paw-Print Mask Reveal (.five)
    const pawSection = document.querySelector(".five");
    const pawMask = document.querySelector("#pawMaskLayer");
    if (pawSection && pawMask) {
      const mobile = window.innerWidth <= 768;
      const initialMask = mobile ? 1 : 0.4;
      const maskRange = mobile ? 23 : 10;
      let easedProgress = 0;

      const updatePawMask = () => {
        const scrollableDistance = pawSection.getBoundingClientRect().height - window.innerHeight;
        if (scrollableDistance > 0) {
          const rawProgress = Math.max(0, Math.min(1, -pawSection.getBoundingClientRect().top / scrollableDistance));
          easedProgress += (rawProgress - easedProgress) * 0.5;
          const maskSize = (initialMask + maskRange * easedProgress) * 100;
          pawMask.style.webkitMaskSize = `${maskSize}%`;
          pawMask.style.maskSize = `${maskSize}%`;
        }
        requestAnimationFrame(updatePawMask);
      };
      requestAnimationFrame(updatePawMask);

      gsap.fromTo(
        ".five-sticky",
        { opacity: 0, scale: 0.78, yPercent: 4 },
        {
          opacity: 1,
          scale: 1,
          yPercent: 0,
          ease: "power1.out",
          scrollTrigger: { trigger: ".five", start: "65% 70%", end: "bottom bottom", scrub: true }
        }
      );

      gsap.fromTo(
        pawMask,
        { filter: "brightness(1)" },
        {
          filter: "brightness(0.5)",
          ease: "none",
          scrollTrigger: { trigger: ".five", start: "top bottom", end: "center center", scrub: true }
        }
      );
    }

    // Favorite stays stagger
    gsap.from(".twelve-card", {
      y: 65,
      opacity: 0,
      scale: 0.95,
      duration: 1.0,
      stagger: 0.12,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".twelve-content-bottom", start: "top 85%", once: true }
    });

    // Trip Builder entrance
    gsap.from(".builder-left, .builder-boarding-card", {
      y: 45,
      opacity: 0,
      duration: 0.9,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: { trigger: ".builder-layout", start: "top 84%", once: true }
    });

    // Reviews rating bars & counter
    ScrollTrigger.create({
      trigger: "#ratingBars",
      start: "top 85%",
      once: true,
      onEnter: () => {
        document.querySelectorAll(".four-bar-fill").forEach((bar) => {
          bar.style.width = bar.dataset.width;
        });
      }
    });

    const ratingNumber = document.querySelector(".four-number-text");
    if (ratingNumber) {
      const rating = { value: 0 };
      gsap.to(rating, {
        value: 5,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: ".four", start: "top 78%", once: true },
        onUpdate: () => {
          ratingNumber.textContent = rating.value.toFixed(1);
        }
      });
    }

    gsap.from(".review-row", {
      y: 34,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: { trigger: ".four-content-bottom", start: "top 86%", once: true }
    });

    // Ready CTA background parallax
    gsap.fromTo(
      ".ready-cta-bg img",
      { yPercent: -8, scale: 1.14 },
      {
        yPercent: 8,
        scale: 1.14,
        ease: "none",
        scrollTrigger: { trigger: ".ready-cta-section", start: "top bottom", end: "bottom top", scrub: true }
      }
    );

    // Magnetic buttons on pointer devices
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      gsap.utils.toArray(".hero-btn-primary, .stats-pill-cta, .five-button, .four-bottom-button").forEach((btn) => {
        const moveX = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
        const moveY = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          moveX((e.clientX - (rect.left + rect.width / 2)) * 0.14);
          moveY((e.clientY - (rect.top + rect.height / 2)) * 0.22);
        });
        btn.addEventListener("mouseleave", () => {
          moveX(0);
          moveY(0);
        });
      });
    }

    window.addEventListener("load", () => ScrollTrigger.refresh());
  }
})();
