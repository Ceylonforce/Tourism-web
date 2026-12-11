(function () {
  const DATA = window.CEYLON_DATA;
  const isMobile = () => window.innerWidth <= 768;

  // 1. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 2. Render Hero Slides
  const heroSliderEl = document.getElementById("heroSlider");
  DATA.heroSlides.forEach((slide) => {
    const div = document.createElement("div");
    div.className = "hero-slide";
    div.setAttribute("role", "img");
    div.setAttribute("aria-label", slide.alt);
    div.style.backgroundImage = `url('${isMobile() ? slide.mobileImage : slide.image}')`;
    heroSliderEl.appendChild(div);
  });

  // 3. Render Experience Cards in Carousel
  const experiencesSliderEl = document.getElementById("experiencesSlider");
  DATA.experiences.forEach((exp) => {
    const card = document.createElement("article");
    card.className = "three-card";
    card.innerHTML = `
      <img class="three-card-img" src="${exp.image}" alt="${exp.title}" loading="lazy" />
      <div class="three-card-overlay">
        <h3 class="three-card-title">${exp.title}</h3>
        <p class="three-card-desc">${exp.shortDescription}</p>
        <div class="three-card-footer">
          <button class="pill-btn" data-exp-slug="${exp.slug}">Learn More</button>
          <span class="three-card-dest">${exp.destination}</span>
        </div>
      </div>
    `;
    experiencesSliderEl.appendChild(card);
  });

  // 4. Loading Screen Curtain Animation
  const loadingScreen = document.getElementById("loadingScreen");
  const loadingFill = document.getElementById("loadingFill");
  const loadingLinebox = document.getElementById("loadingLinebox");
  const navBar = document.getElementById("navBar");
  const loadingBrand = document.querySelector(".loading-brand");

  if (loadingBrand) {
    loadingBrand.innerHTML = loadingBrand.textContent
      .trim()
      .split("")
      .map((char) =>
        char === " "
          ? '<span class="loading-brand-space">&nbsp;</span>'
          : `<span class="loading-brand-char">${char}</span>`
      )
      .join("");

    if (window.gsap) {
      gsap.from(".loading-brand-char", {
        yPercent: 120,
        opacity: 0,
        scale: 0.85,
        duration: 0.75,
        stagger: 0.025,
        ease: "power4.out"
      });
    }
  }

  let progress = 0;
  const loadInterval = setInterval(() => {
    progress += Math.floor(Math.random() * 14) + 8;
    if (progress >= 100) {
      progress = 100;
      clearInterval(loadInterval);
      loadingFill.style.width = "100%";

      setTimeout(() => {
        loadingLinebox.style.opacity = "0";
        if (window.gsap) {
          gsap.to(".loading-bar", {
            scaleY: 0,
            duration: 0.75,
            stagger: 0.045,
            ease: "power4.inOut",
            onComplete: () => {
              loadingScreen.classList.add("is-done");
              loadingScreen.style.display = "none";
              navBar.classList.add("is-visible");
              animateHeroHeadline();
            }
          });
        } else {
          loadingScreen.style.display = "none";
          navBar.classList.add("is-visible");
        }
      }, 220);
    } else {
      loadingFill.style.width = `${progress}%`;
    }
  }, 55);

  // 5. Split Headline Text into Words & Characters & Animate with GSAP ScrollTrigger
  function splitTextElements() {
    document.querySelectorAll(".split-headline").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words
        .map((word) => {
          const chars = word
            .split("")
            .map((char) => `<span class="split-char">${char}</span>`)
            .join("");
          return `<span class="split-word">${chars}</span>`;
        })
        .join(" ");
    });
  }
  splitTextElements();

  function animateHeroHeadline() {
    if (!window.gsap) return;
    gsap.from("#heroHeadline .split-char", {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      stagger: 0.04,
      ease: "power4.out"
    });
  }

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Split character reveals for all section headlines
    document.querySelectorAll("main .split-headline").forEach((headline) => {
      const chars = headline.querySelectorAll(".split-char");
      gsap.from(chars, {
        yPercent: 110,
        opacity: 0,
        duration: 0.85,
        stagger: 0.03,
        ease: "power3.out",
        scrollTrigger: {
          trigger: headline,
          start: "top 88%",
          once: true
        }
      });
    });

    // Hero CEYLON scale & translate on scroll
    gsap.to("#heroHeadline", {
      scale: 1.2,
      yPercent: -50,
      ease: "none",
      scrollTrigger: {
        trigger: ".relative-position",
        start: "top bottom",
        end: "top top",
        scrub: true
      }
    });

    // Section 5 (.five) Sticky Paw-Print Mask Scale
    const pawSection = document.querySelector(".five");
    const pawStickyWrap = document.querySelector(".five-sticky-wrap");
    const pawMask = document.querySelector("#pawMaskLayer");

    if (pawSection && pawStickyWrap && pawMask) {
      const isMobile = window.innerWidth <= 768;
      const initialMask = isMobile ? 1 : 0.4;
      const maskRange = isMobile ? 23 : 10;
      const smoothing = 0.5;
      let easedProgress = 0;

      const updatePawMask = () => {
        const scrollableDistance =
          pawSection.getBoundingClientRect().height - window.innerHeight;
        const rawProgress =
          Math.max(0, Math.min(1, -pawSection.getBoundingClientRect().top / scrollableDistance));

        easedProgress += (rawProgress - easedProgress) * smoothing;

        const maskSize = (initialMask + maskRange * easedProgress) * 100;
        pawMask.style.webkitMaskSize = `${maskSize}%`;
        pawMask.style.maskSize = `${maskSize}%`;
        requestAnimationFrame(updatePawMask);
      };

      requestAnimationFrame(updatePawMask);

      gsap.fromTo(
        ".five-sticky",
        { opacity: 0, scale: 0.7, yPercent: 4 },
        {
          opacity: 1,
          scale: 1,
          yPercent: 0,
          ease: "power1",
          scrollTrigger: {
            trigger: ".five",
            start: "70% 70%",
            end: "bottom bottom",
            scrub: true
          }
        }
      );

      gsap.fromTo(
        pawMask,
        { filter: "brightness(1)" },
        {
          filter: "brightness(0.5)",
          ease: "power1",
          scrollTrigger: {
            trigger: ".five",
            start: "top bottom",
            end: "center center",
            scrub: true
          }
        }
      );
    }

    // Section 8 (.four) Rating Bars Fill Animation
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
  }

  // 6. Hero Flickity Fade Slider + Synchronized 4-Bar Progress
  const progressFills = document.querySelectorAll("#heroProgress .progress-fill");
  const progressItems = document.querySelectorAll("#heroProgress .progress-item");
  const SLIDE_DURATION = 5000;
  let heroFlkty = null;
  let progressAnimFrame = null;
  let slideStartTime = performance.now();

  if (window.Flickity) {
    heroFlkty = new Flickity(heroSliderEl, {
      fade: true,
      wrapAround: true,
      prevNextButtons: false,
      pageDots: false,
      draggable: false,
      pauseAutoPlayOnHover: false
    });

    function runProgressLoop(now) {
      const elapsed = now - slideStartTime;
      const pct = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
      const activeIdx = heroFlkty.selectedIndex;

      progressFills.forEach((fill, idx) => {
        if (idx < activeIdx) {
          fill.style.width = "100%";
        } else if (idx === activeIdx) {
          fill.style.width = `${pct}%`;
        } else {
          fill.style.width = "0%";
        }
      });

      if (elapsed >= SLIDE_DURATION) {
        slideStartTime = performance.now();
        heroFlkty.next();
      }
      progressAnimFrame = requestAnimationFrame(runProgressLoop);
    }

    progressAnimFrame = requestAnimationFrame(runProgressLoop);

    progressItems.forEach((item) => {
      item.addEventListener("click", () => {
        const idx = Number(item.dataset.slide);
        slideStartTime = performance.now();
        heroFlkty.select(idx);
      });
    });
  }

  // 7. Experiences Horizontal Draggable Carousel
  if (window.Flickity) {
    const expFlkty = new Flickity(experiencesSliderEl, {
      cellAlign: "left",
      contain: true,
      prevNextButtons: false,
      pageDots: false,
      freeScroll: false,
      wrapAround: false,
      autoPlay: 5000,
      pauseAutoPlayOnHover: false,
      selectedAttraction: 0.018,
      friction: 0.32
    });

    document.getElementById("experiencesNextBtn").addEventListener("click", () => {
      expFlkty.next();
    });
  }

  // 8. Hamburger Menu Overlay Toggle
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
    const isOpen = navMenu.classList.contains("is-open");
    setMenuOpen(!isOpen);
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
      }, 350);
    });
  });

  // 9. Ambient Sound Toggle (Clean Web Audio API Gentle Savanna Breeze)
  const soundToggle = document.getElementById("soundToggle");
  let audioCtx = null;
  let noiseNode = null;
  let gainNode = null;
  let isPlaying = false;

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
        noiseNode = audioCtx.createBufferSource();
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
    if (window.lucide) window.lucide.createIcons();
  });

  // 10. Experience Detail Subpage Overlay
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
        <button class="experience-full-cta" id="experienceGetInTouch">Get In Touch</button>
      </div>
    `;

    experienceOverlay.classList.add("is-open");
    experienceOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    document.getElementById("experienceGetInTouch").addEventListener("click", () => {
      closeExperience();
      setTimeout(() => {
        document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
      }, 300);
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

  closeExperienceBtn.addEventListener("click", closeExperience);

  // 11. Accommodation Tier Subpage Overlay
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
        <a
          href="${lodge.url}"
          target="_blank"
          rel="noopener noreferrer"
          class="accommodation-lodge-card"
        >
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

  closeAccommodationBtn.addEventListener("click", closeAccommodationTier);

  // Close overlays on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (experienceOverlay.classList.contains("is-open")) closeExperience();
      if (accommodationOverlay.classList.contains("is-open")) closeAccommodationTier();
      if (navMenu.classList.contains("is-open")) setMenuOpen(false);
    }
  });

  // 12. Custom Cursor Follower (Desktop Only, smoothed)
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
      if (e.target.closest("a, button, [data-tier], .progress-item")) {
        cursorFollower.classList.add("is-active");
      } else {
        cursorFollower.classList.remove("is-active");
      }
    });
  }

  // 13. Premium Motion Layer (scroll reveals, parallax, counters, magnetic buttons)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    const EASE = "power3.out";
    const reveal = (targets, vars) => {
      if (!targets || (targets.length === 0 && !targets.nodeType)) return;
      gsap.from(targets, {
        y: 40,
        opacity: 0,
        duration: 0.95,
        ease: EASE,
        stagger: 0.1,
        clearProps: "transform,opacity",
        ...vars
      });
    };

    // Scroll progress hairline
    const scrollProgress = document.getElementById("scrollProgress");
    if (scrollProgress) {
      gsap.to(scrollProgress, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.4 }
      });
    }

    // About: image parallax + staggered copy reveals
    gsap.utils.toArray(".two-image-box-big img, .two-image-box-small img").forEach((img, idx) => {
      const dir = idx % 2 === 0 ? -1 : 1;
      gsap.fromTo(
        img,
        { yPercent: -9 * dir, scale: 1.14 },
        {
          yPercent: 9 * dir,
          scale: 1.14,
          ease: "none",
          scrollTrigger: {
            trigger: img.closest(".two-content-row-item"),
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        }
      );
    });

    reveal(".two-content-top > *", {
      y: 30,
      scrollTrigger: { trigger: ".two", start: "top 82%", once: true }
    });

    reveal(".two-feature-block, .two-content-right > *", {
      scrollTrigger: { trigger: ".two-content-row", start: "top 78%", once: true }
    });

    reveal(".two-content-bottom .two-feature-block", {
      scrollTrigger: { trigger: ".two-content-bottom", start: "top 92%", once: true }
    });

    // Stats strip
    reveal(".six-item", {
      y: 55,
      duration: 1,
      stagger: 0.16,
      scrollTrigger: { trigger: ".six", start: "top 88%", once: true }
    });

    // Experiences carousel: gentle rise of the card artwork
    gsap.from(".three-slider-item-textbox > *", {
      y: 40,
      opacity: 0,
      duration: 0.95,
      ease: EASE,
      stagger: 0.12,
      scrollTrigger: { trigger: ".three", start: "top 75%", once: true }
    });

    gsap.utils.toArray(".three-card-img").forEach((img) => {
      gsap.from(img, {
        scale: 1.16,
        opacity: 0,
        duration: 1.4,
        ease: EASE,
        scrollTrigger: { trigger: ".three", start: "top 75%", once: true }
      });
    });

    // Why us
    reveal(".ten-card", {
      y: 50,
      stagger: 0.13,
      scrollTrigger: { trigger: ".ten-grid", start: "top 82%", once: true }
    });

    gsap.from(".ten-divider", {
      scaleY: 0,
      transformOrigin: "center center",
      duration: 1.1,
      ease: "power2.inOut",
      stagger: 0.1,
      scrollTrigger: { trigger: ".ten-grid", start: "top 82%", once: true }
    });

    // Favorite stays
    reveal(".twelve-card", {
      y: 70,
      scale: 0.95,
      duration: 1.1,
      stagger: 0.12,
      scrollTrigger: { trigger: ".twelve-content-bottom", start: "top 85%", once: true }
    });

    // Reviews
    gsap.from(".four-header .divider-line", {
      scaleX: 0,
      transformOrigin: "left center",
      duration: 1.3,
      ease: "power3.inOut",
      scrollTrigger: { trigger: ".four", start: "top 78%", once: true }
    });

    const ratingNumber = document.querySelector(".four-number-text");
    if (ratingNumber) {
      const rating = { value: 0 };
      gsap.to(rating, {
        value: 5,
        duration: 1.8,
        ease: "power2.out",
        scrollTrigger: { trigger: ".four", start: "top 75%", once: true },
        onUpdate: () => {
          ratingNumber.textContent = rating.value.toFixed(1);
        }
      });
    }

    reveal(".four-rating-left > *", {
      y: 26,
      stagger: 0.1,
      scrollTrigger: { trigger: ".four", start: "top 75%", once: true }
    });

    reveal(".four-category-pill", {
      y: 30,
      stagger: 0.09,
      scrollTrigger: { trigger: ".four-content-center", start: "top 88%", once: true }
    });

    reveal(".review-row", {
      y: 36,
      stagger: 0.12,
      scrollTrigger: { trigger: ".four-content-bottom", start: "top 88%", once: true }
    });

    reveal(".four-bottom-button", {
      y: 20,
      scrollTrigger: { trigger: ".four-bottom-button", start: "top 95%", once: true }
    });

    // Full-width showcase parallax
    gsap.fromTo(
      ".seven-video-content img",
      { yPercent: -6, scale: 1.12 },
      {
        yPercent: 6,
        scale: 1.12,
        ease: "none",
        scrollTrigger: { trigger: ".seven", start: "top bottom", end: "bottom top", scrub: true }
      }
    );

    // Contact
    reveal(".eight-left > *", {
      y: 34,
      stagger: 0.12,
      scrollTrigger: { trigger: ".eight", start: "top 80%", once: true }
    });

    gsap.from(".eight-circle-btn", {
      y: 46,
      opacity: 0,
      scale: 0.9,
      duration: 0.95,
      ease: "back.out(1.5)",
      stagger: 0.13,
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".eight-right", start: "top 88%", once: true }
    });

    // Trivia cards
    reveal(".nine-card", {
      y: 60,
      duration: 1.05,
      stagger: 0.15,
      scrollTrigger: { trigger: ".nine", start: "top 88%", once: true }
    });

    // Footer links
    reveal(".footer-content-bottom a", {
      y: 22,
      stagger: 0.1,
      scrollTrigger: { trigger: ".footer-content-bottom", start: "top 96%", once: true }
    });

    // Magnetic buttons (pointer devices only)
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      gsap.utils.toArray(".pill-btn, .five-button, .four-bottom-button").forEach((btn) => {
        const moveX = gsap.quickTo(btn, "x", { duration: 0.45, ease: "power3" });
        const moveY = gsap.quickTo(btn, "y", { duration: 0.45, ease: "power3" });

        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          moveX((e.clientX - (rect.left + rect.width / 2)) * 0.16);
          moveY((e.clientY - (rect.top + rect.height / 2)) * 0.26);
        });

        btn.addEventListener("mouseleave", () => {
          moveX(0);
          moveY(0);
        });
      });
    }

    // Recalculate triggers once fonts and images settle
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }
})();
