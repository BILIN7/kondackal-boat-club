document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("scroll-container");
  const sections = document.querySelectorAll(".section");
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileLinks = document.querySelectorAll(".mobile-link");
  const boat = document.getElementById("snake-boat");

  let currentActiveIndex = 0;
  let isNavigatingViaClick = false;

  /* ==========================================================================
     MOBILE MENU LOGIC
     ========================================================================== */
  const burgerBtn = document.querySelector(".burger-btn");
  const mobileOverlay = document.getElementById("mobile-overlay");
  const mobileMenu = document.getElementById("mobile-menu");

  function openMenu() {
    if (burgerBtn) burgerBtn.setAttribute("aria-expanded", "true");
    if (mobileOverlay) mobileOverlay.classList.remove("hidden");
    if (mobileMenu) mobileMenu.classList.remove("hidden");
    document.body.classList.add("menu-open");
  }

  function closeMenu() {
    if (burgerBtn) burgerBtn.setAttribute("aria-expanded", "false");
    if (mobileOverlay) mobileOverlay.classList.add("hidden");
    if (mobileMenu) mobileMenu.classList.add("hidden");
    document.body.classList.remove("menu-open");
  }

  if (burgerBtn) {
    burgerBtn.addEventListener("click", () => {
      const isExpanded = burgerBtn.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });
  }

  if (mobileOverlay) mobileOverlay.addEventListener("click", closeMenu);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burgerBtn && burgerBtn.getAttribute("aria-expanded") === "true") {
      closeMenu();
    }
  });

  const allMobileNavLinks = document.querySelectorAll(".mobile-link, .mobile-sign-in-btn");
  allMobileNavLinks.forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720 && burgerBtn && burgerBtn.getAttribute("aria-expanded") === "true") {
      closeMenu();
    }
  });

  /* ==========================================================================
     CUSTOM SMOOTH SCROLL ANIMATOR (Cancellable, Zero Fighting)
     ========================================================================== */
  let scrollAnimId = null;

  function cancelSmoothScroll() {
    if (scrollAnimId !== null) {
      cancelAnimationFrame(scrollAnimId);
      scrollAnimId = null;
    }
    isNavigatingViaClick = false;
  }

  function customSmoothScroll(targetScrollTop, duration = 420, onComplete) {
    if (!container) return;
    cancelSmoothScroll();
    const clampedTarget = Math.max(0, Math.min(targetScrollTop, container.scrollHeight - container.clientHeight));
    const start = container.scrollTop;
    const change = clampedTarget - start;
    if (Math.abs(change) < 2) {
      if (onComplete) onComplete();
      return;
    }
    const startTime = performance.now();
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      container.scrollTop = clampedTarget;
      if (onComplete) onComplete();
      return;
    }

    function animateScroll(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth cubic ease-out feels snappier and never overshoots
      const ease = 1 - Math.pow(1 - progress, 3);

      container.scrollTop = start + change * ease;

      if (progress < 1) {
        scrollAnimId = requestAnimationFrame(animateScroll);
      } else {
        scrollAnimId = null;
        if (onComplete) onComplete();
      }
    }

    scrollAnimId = requestAnimationFrame(animateScroll);
  }

  if (container) {
    ["wheel", "touchstart", "pointerdown"].forEach((evt) => {
      container.addEventListener(evt, () => {
        if (scrollAnimId !== null) cancelSmoothScroll();
      }, { passive: true });
    });
  }

  // Pause background video when tab is hidden or user prefers reduced motion
  const bgVideo = document.querySelector(".bg-video");
  if (bgVideo) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      bgVideo.pause();
    } else {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) bgVideo.pause();
        else bgVideo.play().catch(() => {});
      });
    }
  }

  function smoothScrollToSection(targetId, onComplete) {
    let targetSection = document.getElementById(targetId);
    if (!targetSection && targetId === "achievement-1") {
      targetSection = document.getElementById("achievements-section");
    }
    if (targetSection && container) {
      const offset = targetId === "media-highlights"
        ? Math.max(0, targetSection.getBoundingClientRect().top + container.scrollTop - 86)
        : targetSection.offsetTop;
      customSmoothScroll(offset, 420, onComplete);
    }
  }

  /* ==========================================================================
     CLEAN NAVIGATION & CACHED, rAF-THROTTLED SCROLL SPY
     ========================================================================== */
  const navTargets = [
    "hero-section",
    "about-section",
    "achievements-section",
    "committee-section",
    "team-section",
    "media-section",
    "store-section",
    "contact-section"
  ];

  let cachedSectionTops = [];
  let cachedMaxScroll = 0;

  function refreshSectionOffsets() {
    if (!container) return;
    cachedSectionTops = navTargets.map((id) => {
      const el = document.getElementById(id);
      return el ? el.offsetTop : Infinity;
    });
    cachedMaxScroll = Math.max(0, container.scrollHeight - (container.clientHeight || window.innerHeight));
  }

  function setActiveNavIndex(index) {
    if (index < 0 || index >= navTargets.length || index === currentActiveIndex && navLinks[index]?.classList.contains("active")) return;
    currentActiveIndex = index;
    navLinks.forEach((link, idx) => {
      link.classList.toggle("active", idx === index);
    });
    mobileLinks.forEach((link, idx) => {
      link.classList.toggle("active", idx === index);
    });
  }

  const allNavLinks = [...navLinks, ...mobileLinks];
  allNavLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      let targetId = link.getAttribute("data-target") || "";
      if (targetId === "achievement-1") targetId = "achievements-section";

      const targetIdx = navTargets.indexOf(targetId);
      if (targetIdx !== -1) {
        setActiveNavIndex(targetIdx);
      }

      isNavigatingViaClick = true;
      smoothScrollToSection(targetId, () => {
        isNavigatingViaClick = false;
        if (targetIdx !== -1) {
          setActiveNavIndex(targetIdx);
        }
        try {
          history.replaceState(null, "", `#${targetId}`);
        } catch (err) {}
      });
    });
  });

  // Also smooth-scroll hero CTA anchors ("About Us", "Watch Highlights")
  document.querySelectorAll('.cta-group a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href") || "";
      const targetId = href.slice(1);
      if (!targetId || !document.getElementById(targetId)) return;
      e.preventDefault();
      const mappedSection = targetId === "media-highlights" ? "media-section" : targetId;
      const targetIdx = navTargets.indexOf(mappedSection);
      if (targetIdx !== -1) setActiveNavIndex(targetIdx);
      isNavigatingViaClick = true;
      smoothScrollToSection(targetId, () => {
        isNavigatingViaClick = false;
        if (targetIdx !== -1) setActiveNavIndex(targetIdx);
        try {
          history.replaceState(null, "", `#${targetId}`);
        } catch (err) {}
      });
    });
  });

  let scrollSpyRaf = null;
  function updateActiveNavLink() {
    if (!container || isNavigatingViaClick) return;
    if (!cachedSectionTops.length) refreshSectionOffsets();

    const scrollTop = container.scrollTop;
    const viewportHeight = container.clientHeight || window.innerHeight;

    if (cachedMaxScroll - scrollTop < 50) {
      setActiveNavIndex(navTargets.length - 1);
      return;
    }

    const scrollMarker = scrollTop + viewportHeight * 0.42;
    let bestIndex = 0;

    for (let i = 0; i < cachedSectionTops.length; i++) {
      if (scrollMarker >= cachedSectionTops[i]) {
        bestIndex = i;
      }
    }

    setActiveNavIndex(bestIndex);
  }

  function scheduleScrollSpy() {
    if (scrollSpyRaf !== null || isNavigatingViaClick) return;
    scrollSpyRaf = requestAnimationFrame(() => {
      scrollSpyRaf = null;
      updateActiveNavLink();
    });
  }

  if (container) {
    container.addEventListener("scroll", scheduleScrollSpy, { passive: true });
    window.addEventListener("resize", () => {
      refreshSectionOffsets();
      scheduleScrollSpy();
    }, { passive: true });
    window.addEventListener("load", refreshSectionOffsets, { once: true });
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(refreshSectionOffsets);
      navTargets.forEach((id) => {
        const el = document.getElementById(id);
        if (el) ro.observe(el);
      });
    }
  }

  /* ==========================================================================
     2026 SEASON ACHIEVEMENTS: INTERACTIVE SNAKE BOAT RIVER JOURNEY
     ========================================================================== */
  const racesData = [
    { num: 1, date: "29/07/2026", name_ml: "മൂലം", name_en: "Moolam Jalolsavam, Champakulam", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 10.0 },
    { num: 2, date: "16/08/2026", name_ml: "കരുമാടി", name_en: "Karumadi Jalolsavam", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 14.7 },
    { num: 3, date: "22/08/2026", name_ml: "NTBR", name_en: "Nehru Trophy Boat Race, Punnamada", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 19.4 },
    { num: 4, date: "24/08/2026", name_ml: "മാന്നാർ", name_en: "Mannar Jalolsavam", medal: "🥉", pos_ml: "മൂന്നാം സ്ഥാനം", pos_en: "3rd Place", type: "bronze", pos: 24.1 },
    { num: 5, date: "25/08/2026", name_ml: "അപ്പർ കുട്ടനാട്", name_en: "Upper Kuttanad Jalolsavam", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 28.8 },
    { num: 6, date: "28/08/2026", name_ml: "കന്നേറ്റി", name_en: "Kannetti Jalolsavam, Karunagappally", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 33.5 },
    { num: 7, date: "30/08/2026", name_ml: "ആറന്മുള", name_en: "Aranmula Uthrattathi Vallamkali", medal: "5️⃣", pos_ml: "അഞ്ചാം സ്ഥാനം", pos_en: "5th Place", type: "five", pos: 38.2 },
    { num: 8, date: "05/09/2026", name_ml: "ആനപ്രമ്പാൽ", name_en: "Anaprampal Jalolsavam", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 42.9 },
    { num: 9, date: "12/09/2026", name_ml: "അരീത്തോട്", name_en: "Areethodu Jalolsavam", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 47.6 },
    { num: 10, date: "13/09/2026", name_ml: "കിടങ്ങറ", name_en: "Kidangara Jalolsavam", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 52.4 },
    { num: 11, date: "20/09/2026", name_ml: "ചെന്നിത്തല", name_en: "Chennithala Jalolsavam", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 57.1 },
    { num: 12, date: "23/09/2026", name_ml: "കല്ലട", name_en: "Kallada Jalolsavam", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 61.8 },
    { num: 13, date: "27/09/2026", name_ml: "അമർ ജവാൻ", name_en: "Amar Jawan Jalolsavam", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 66.5 },
    { num: 14, date: "04/09/2026", name_ml: "എടത്വ", name_en: "Edathua Jalolsavam", medal: "🥇", pos_ml: "ഒന്നാം സ്ഥാനം", pos_en: "Winner / Champions", type: "gold", pos: 71.2 },
    { num: 15, date: "17/10/2026", name_ml: "പിറവം", name_en: "Piravom Jalolsavam", medal: "5️⃣", pos_ml: "അഞ്ചാം സ്ഥാനം", pos_en: "5th Place", type: "five", pos: 75.9 },
    { num: 16, date: "18/10/2026", name_ml: "തായങ്കരി", name_en: "Thayankari Jalolsavam", medal: "🥉", pos_ml: "മൂന്നാം സ്ഥാനം", pos_en: "3rd Place", type: "bronze", pos: 80.6 },
    { num: 17, date: "24/10/2026", name_ml: "താഴത്തങ്ങാടി", name_en: "Thazhathangadi Jalolsavam, Kottayam", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 85.3 },
    { num: 18, date: "07/11/2026", name_ml: "കൈനകരി", name_en: "Kainakary Jalolsavam", medal: "🥈", pos_ml: "രണ്ടാം സ്ഥാനം", pos_en: "Runner-Up", type: "silver", pos: 90.0 }
  ];

  let currentRaceIdx = 0;
  let seasonInterval = null;
  let isSeasonPlaying = false;
  let oarTimeout = null;

  const raceCards = document.querySelectorAll(".race-card");
  const buoys = document.querySelectorAll(".river-buoy");
  const playSeasonBtn = document.getElementById("play-season-btn");
  const prevRaceBtn = document.getElementById("prev-race-btn");
  const nextRaceBtn = document.getElementById("next-race-btn");
  const activeRaceIndicator = document.getElementById("active-race-indicator");
  const racesContainer = document.getElementById("races-scroll-container");
  const filterChips = document.querySelectorAll(".race-filter-chip");

  function moveToRace(idx, smoothCardScroll = true) {
    if (idx < 0 || idx >= racesData.length) return;
    currentRaceIdx = idx;
    const r = racesData[idx];

    // Move snake boat along the river
    if (boat) {
      boat.style.left = `${r.pos}%`;
      boat.classList.add("oaring");
      clearTimeout(oarTimeout);
      oarTimeout = setTimeout(() => {
        if (!isSeasonPlaying && boat) {
          boat.classList.remove("oaring");
        }
      }, 700);
    }

    // Highlight active card
    raceCards.forEach((c, i) => {
      c.classList.toggle("active", i === idx);
    });

    // Highlight active river buoy
    buoys.forEach((b, i) => {
      b.classList.toggle("active", i === idx);
    });

    // Update indicator pill
    if (activeRaceIndicator) {
      activeRaceIndicator.innerHTML = `<span class="active-race-pill">Race ${r.num}: ${r.name_ml} ${r.medal} (${r.pos_ml})</span>`;
    }

    // Smooth scroll the race card into center view
    if (smoothCardScroll && racesContainer && raceCards[idx]) {
      const activeCard = raceCards[idx];
      const targetScroll = activeCard.offsetLeft - racesContainer.offsetLeft - 16;
      racesContainer.scrollTo({
        left: Math.max(0, targetScroll),
        behavior: "smooth"
      });
    }
  }

  // Click on cards
  raceCards.forEach((card, idx) => {
    card.addEventListener("click", () => {
      stopSeasonPlay();
      moveToRace(idx);
    });
  });

  // Click on buoys
  buoys.forEach((buoy, idx) => {
    buoy.addEventListener("click", () => {
      stopSeasonPlay();
      moveToRace(idx);
    });
  });

  // Prev / Next button handlers
  if (prevRaceBtn) {
    prevRaceBtn.addEventListener("click", () => {
      stopSeasonPlay();
      const prevIdx = (currentRaceIdx - 1 + racesData.length) % racesData.length;
      moveToRace(prevIdx);
    });
  }

  if (nextRaceBtn) {
    nextRaceBtn.addEventListener("click", () => {
      stopSeasonPlay();
      const nextIdx = (currentRaceIdx + 1) % racesData.length;
      moveToRace(nextIdx);
    });
  }

  // Season Play controls
  function stopSeasonPlay() {
    if (seasonInterval) {
      clearInterval(seasonInterval);
      seasonInterval = null;
    }
    isSeasonPlaying = false;
    if (playSeasonBtn) {
      playSeasonBtn.innerHTML = '<i class="fa-solid fa-play"></i><span>Start 2026 Season Race</span>';
    }
    if (boat) boat.classList.remove("oaring");
  }

  function startSeasonPlay() {
    isSeasonPlaying = true;
    if (playSeasonBtn) {
      playSeasonBtn.innerHTML = '<i class="fa-solid fa-pause"></i><span>Pause Season Race</span>';
    }
    if (boat) boat.classList.add("oaring");

    seasonInterval = setInterval(() => {
      const nextIdx = (currentRaceIdx + 1) % racesData.length;
      moveToRace(nextIdx);
      if (nextIdx === racesData.length - 1) {
        setTimeout(stopSeasonPlay, 1200);
      }
    }, 1400);
  }

  if (playSeasonBtn) {
    playSeasonBtn.addEventListener("click", () => {
      if (isSeasonPlaying) {
        stopSeasonPlay();
      } else {
        startSeasonPlay();
      }
    });
  }

  // Medal Filters
  filterChips.forEach(chip => {
    chip.addEventListener("click", () => {
      filterChips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      const filter = chip.getAttribute("data-filter");

      raceCards.forEach(card => {
        const medalType = card.getAttribute("data-medal-type");
        if (filter === "all" || medalType === filter) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // Previous Years Achievements Archive Toggle
  const seeMoreBtn = document.getElementById("see-more-achievements-btn");
  const seeMoreDrawer = document.getElementById("previous-years-drawer");
  const seeMoreLabel = document.getElementById("see-more-label");

  if (seeMoreBtn && seeMoreDrawer) {
    seeMoreBtn.addEventListener("click", () => {
      const isExpanded = seeMoreBtn.classList.toggle("open");
      seeMoreBtn.setAttribute("aria-expanded", isExpanded);
      if (isExpanded) {
        seeMoreDrawer.style.display = "block";
        if (seeMoreLabel) seeMoreLabel.textContent = "Hide Archive";
      } else {
        seeMoreDrawer.style.display = "none";
        if (seeMoreLabel) seeMoreLabel.textContent = "View Archive";
      }
    });
  }

  /* ==========================================================================
     3D INTERACTIVE GALLERY TILT PARALLAX EFFECT
     ========================================================================== */
  const galleryCards = document.querySelectorAll(".gallery-card");

  galleryCards.forEach(card => {
    const img = card.querySelector(".gallery-img");

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const cardWidth = rect.width;
      const cardHeight = rect.height;
      const mouseX = (e.clientX - rect.left) / cardWidth - 0.5;
      const mouseY = (e.clientY - rect.top) / cardHeight - 0.5;

      const rotateX = -mouseY * 12;
      const rotateY = mouseX * 12;

      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      if (img) {
        img.style.transform = `scale(1.08) translate(${-mouseX * 10}px, ${-mouseY * 10}px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
      if (img) {
        img.style.transform = "scale(1.02) translate(0px, 0px)";
      }
    });
  });

    /* ==========================================================================
     LIGHTBOX PREVIEW MODAL WITH FULL NEXT & PREVIOUS NAVIGATION
     ========================================================================== */
  const galleryModal = document.getElementById("gallery-modal");
  const modalImg = document.getElementById("modal-img");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalOrderBtn = document.getElementById("modal-order-btn");
  const modalPrevBtn = document.getElementById("modal-prev-btn");
  const modalNextBtn = document.getElementById("modal-next-btn");
  const modalCounter = document.getElementById("modal-counter");

  // 12 Authentic Kondackal Boat Club Gallery Images
  const galleryImages = [
    {
      src: "assets/gallery-oars-lineup.jpg",
      alt: "KBC Rowers with Traditional Oars",
      title: "KBC Rowers With Traditional Oars",
      desc: "Nadubhagom warriors holding KBC branded oars high before the race"
    },
    {
      src: "assets/gallery-race-crew.jpg",
      alt: "KBC Crew Rowing in Race",
      title: "Full Power on the Backwaters",
      desc: "Kondackal crew rowing in explosive rhythm and synchronized power"
    },
    {
      src: "assets/gallery-cheer.jpg",
      alt: "KBC Leader Cheering with Horns",
      title: "Rhythm & Passion",
      desc: "Boat rhythm leader shouting the cadence with traditional yellow and green horns"
    },
    {
      src: "assets/gallery-oar-37.jpg",
      alt: "Kondackal Boat Club Oar 37",
      title: "The KBC Oar 37",
      desc: "Official wooden rowing paddle carved with Kondackal Boat Club insignia"
    },
    {
      src: "assets/gallery-crew-smile.jpg",
      alt: "KBC Crew with White Headbands",
      title: "Unity & Brotherhood",
      desc: "Rowers smiling with white headbands, ready to conquer the waters"
    },
    {
      src: "assets/gallery-trio-standing.jpg",
      alt: "Three Oarsmen Standing on Boat Stern",
      title: "Pride of Nadubhagom",
      desc: "Trio of oarsmen standing tall on the gold-decorated traditional stern"
    },
    {
      src: "assets/gallery-rower-focus.jpg",
      alt: "Rower Intense Focus on Water",
      title: "Unmatched Focus",
      desc: "Intense discipline and determination in every stroke on the water"
    },
    {
      src: "assets/gallery-stern-leaders.jpg",
      alt: "Rowers with Horns at Boat Stern",
      title: "Stern Rhythm Masters",
      desc: "Calling the chants and driving the boat forward with relentless energy"
    },
    {
      src: "assets/gallery1.jpg",
      alt: "Kondackal Boat Club racing on the backwaters",
      title: "Backwater Racing Speed",
      desc: "Snake boat slicing through Kerala backwaters at championship pace"
    },
    {
      src: "assets/gallery3.jpg",
      alt: "KBC snake boat sprinting with explosive speed",
      title: "Explosive Sprint",
      desc: "The bow lifting as the crew accelerates into the finish line"
    },
    {
      src: "assets/gallery4.jpg",
      alt: "KBC crew standing proudly on golden stern",
      title: "Golden Heritage",
      desc: "Traditional boatmanship honored across Kerala's jalolsavams"
    },
    {
      src: "assets/gallery2.jpg",
      alt: "KBC team celebrating championship victory",
      title: "Championship Glory",
      desc: "Celebrating hard-fought victory with the prestigious season trophy"
    },
    ...Array.from({ length: 10 }, (_, i) => {
      const num = String(i + 1).padStart(2, "0");
      return {
        src: `assets/gallery/2026/kbc-2026-${num}.webp`,
        alt: `Kondackal Boat Club 2026 season moment #${i + 13}`,
        title: `2026 Season Photo ${i + 13}`,
        pos: "center 30%"
      };
    })
  ];

  // Store Jerseys Posters List
  const storePosters = [
    {
      src: "assets/kit-red-poster.jpg",
      alt: "KBC Fire Red Official Jersey",
      title: "KBC Fire Red Kit • ₹360",
      desc: "Wear The Pride. Row As One. • Sublimated race edition with custom KBC crest & back sponsor.",
      product: "KBC Fire Red Edition Jersey",
      price: "360"
    },
    {
      src: "assets/kit-green-poster.jpg",
      alt: "KBC Neon Green Official Jersey",
      title: "KBC Neon Green Kit • ₹360",
      desc: "Wear The Pride. Row As One. • Breathable sweat-absorbent fabric in striking lime camo.",
      product: "KBC Neon Green Edition Jersey",
      price: "360"
    },
    {
      src: "assets/kit-white-poster.jpg",
      alt: "KBC Official White Kit",
      title: "KBC Official White Kit • ₹360",
      desc: "White polo collar edition with custom KBC crest & back sponsor typography.",
      product: "KBC Official White Kit",
      price: "360"
    },
    {
      src: "assets/kit-yellow.jpg",
      alt: "KBC Flame Yellow Jersey",
      title: "KBC Flame Yellow Kit • ₹360",
      desc: "Dynamic diagonal slash design with vibrant yellow & red colors.",
      product: "KBC Flame Yellow Jersey",
      price: "360"
    },
    {
      src: "assets/kit-blue.jpg",
      alt: "KBC Ocean Blue Jersey",
      title: "KBC Ocean Blue Kit • ₹360",
      desc: "Deep marine wave pattern with pristine white contrast & bold KBC typography.",
      product: "KBC Ocean Blue Jersey",
      price: "360"
    }
  ];

  let currentModalList = galleryImages;
  let currentModalIndex = 0;

  function updateModalContent(index) {
    if (!galleryModal) return;
    if (index < 0) index = currentModalList.length - 1;
    if (index >= currentModalList.length) index = 0;
    currentModalIndex = index;

    const item = currentModalList[index];
    if (!item) return;

    // Smooth image transition into Fullscreen
    if (modalImg) {
      modalImg.style.opacity = "0.15";
      modalImg.style.transform = "scale(0.96)";
      setTimeout(() => {
        modalImg.src = item.src;
        modalImg.alt = item.alt || item.title || "Fullscreen Photo";
        modalImg.style.opacity = "1";
        modalImg.style.transform = "scale(1)";
      }, 60);
    }

    // Update Counter (e.g. 1 / 12)
    if (modalCounter) {
      modalCounter.textContent = `${index + 1} / ${currentModalList.length}`;
    }

    // AVOID DESCRIPTIONS OF PHOTO (Completely hidden for pure clean fullscreen view)
    if (modalTitle) modalTitle.style.display = "none";
    if (modalDesc) modalDesc.style.display = "none";

    // Show WhatsApp order button ONLY for Store kit merchandise
    if (modalOrderBtn) {
      if (item.product && item.price) {
        modalOrderBtn.href = buildWhatsAppUrl(item.product, item.price, "Kids");
        modalOrderBtn.classList.remove("hidden");
      } else {
        modalOrderBtn.classList.add("hidden");
      }
    }
  }

  function openGalleryModalWithList(list, startIndex = 0) {
    if (!galleryModal) return;
    currentModalList = list || galleryImages;
    updateModalContent(startIndex);
    galleryModal.classList.remove("hidden");
    galleryModal.setAttribute("aria-hidden", "false");
  }

  function getFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function exitFullscreenSafe() {
    if (!getFullscreenElement()) return;
    try {
      if (document.exitFullscreen) {
        const res = document.exitFullscreen();
        if (res && typeof res.catch === "function") res.catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    } catch (err) {}
  }

  const modalFsBtn = document.getElementById("modal-fs-btn");
  function updateFullscreenButtonState() {
    if (!modalFsBtn) return;
    const isFs = Boolean(getFullscreenElement()) || Boolean(galleryModal && galleryModal.classList.contains("is-expanded"));
    const icon = modalFsBtn.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-expand", !isFs);
      icon.classList.toggle("fa-compress", isFs);
    }
    modalFsBtn.setAttribute("aria-label", isFs ? "Exit Fullscreen" : "Toggle Fullscreen");
    modalFsBtn.setAttribute("title", isFs ? "Exit Fullscreen (F)" : "Toggle Fullscreen (F)");
  }

  function closeGalleryModal() {
    if (!galleryModal) return;
    galleryModal.classList.remove("is-expanded");
    exitFullscreenSafe();
    galleryModal.classList.add("hidden");
    galleryModal.setAttribute("aria-hidden", "true");
    if (modalOrderBtn) modalOrderBtn.classList.add("hidden");
    updateFullscreenButtonState();
    setTimeout(() => {
      if (galleryModal.classList.contains("hidden") && modalImg) {
        modalImg.src = "";
      }
    }, 250);
  }

  // Fullscreen Button & Toggle (F key, button click, or double click)
  function toggleLightboxFullscreen() {
    if (!galleryModal) return;
    const fsEl = getFullscreenElement();
    if (!fsEl && !galleryModal.classList.contains("is-expanded")) {
      try {
        if (galleryModal.requestFullscreen) {
          const res = galleryModal.requestFullscreen();
          if (res && typeof res.catch === "function") {
            res.catch(() => {
              galleryModal.classList.add("is-expanded");
              updateFullscreenButtonState();
            });
          }
        } else if (galleryModal.webkitRequestFullscreen) {
          galleryModal.webkitRequestFullscreen();
        } else {
          galleryModal.classList.add("is-expanded");
          updateFullscreenButtonState();
        }
      } catch (err) {
        galleryModal.classList.add("is-expanded");
        updateFullscreenButtonState();
      }
    } else {
      galleryModal.classList.remove("is-expanded");
      exitFullscreenSafe();
      updateFullscreenButtonState();
    }
  }

  document.addEventListener("fullscreenchange", updateFullscreenButtonState);
  document.addEventListener("webkitfullscreenchange", updateFullscreenButtonState);

  if (modalFsBtn) {
    modalFsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleLightboxFullscreen();
    });
  }

  // Double click photo to toggle fullscreen zoom
  if (modalImg) {
    modalImg.addEventListener("dblclick", (e) => {
      e.stopPropagation();
      toggleLightboxFullscreen();
    });
  }

  // Next / Previous Buttons Click Handlers
  if (modalPrevBtn) {
    modalPrevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      updateModalContent(currentModalIndex - 1);
    });
  }

  if (modalNextBtn) {
    modalNextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      updateModalContent(currentModalIndex + 1);
    });
  }

  // Keyboard navigation (ArrowLeft = prev, ArrowRight = next, Escape = close)
  window.addEventListener("keydown", (e) => {
    if (!galleryModal || galleryModal.classList.contains("hidden")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      updateModalContent(currentModalIndex - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      updateModalContent(currentModalIndex + 1);
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleLightboxFullscreen();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeGalleryModal();
    }
  });

  // Mobile Touch Swipe Navigation (Swipe left = next, Swipe right = prev)
  let touchStartX = 0;
  let touchEndX = 0;
  if (galleryModal) {
    galleryModal.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    galleryModal.addEventListener("touchend", (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diffX = touchEndX - touchStartX;
      if (Math.abs(diffX) > 40) {
        if (diffX > 0) {
          updateModalContent(currentModalIndex - 1); // Swiped right -> prev
        } else {
          updateModalContent(currentModalIndex + 1); // Swiped left -> next
        }
      }
    }, { passive: true });
  }

  // Year-Wise Gallery (2026 / 2025 / 2024)
  const gallery2024Images = [
    {
      src: "assets/gallery/2024/kbc-2024-01.webp",
      alt: "Kondackal Boat Club debut 2024 season racing across Kerala backwaters",
      title: "2024 Season Racing Sprint",
      pos: "center center"
    },
    {
      src: "assets/gallery/2024/kbc-2024-02.webp",
      alt: "Kondackal Boat Club 2024 crew rowing past spectator boats",
      title: "2024 Season Crew Power",
      pos: "center center"
    },
    {
      src: "assets/gallery/2024/kbc-2024-03.webp",
      alt: "Kondackal Boat Club 2024 oarsmen in full synchronized stroke",
      title: "2024 Synchronized Stroke",
      pos: "center center"
    },
    {
      src: "assets/gallery/2024/kbc-2024-04.webp",
      alt: "Kondackal Boat Club decorated bow and lead rowers in 2024",
      title: "2024 Decorated Bow",
      pos: "center center"
    },
    {
      src: "assets/gallery/2024/kbc-2024-05.webp",
      alt: "Kondackal Boat Club stern masters and rowers during 2024 race",
      title: "2024 Stern Masters",
      pos: "center 58%"
    },
    {
      src: "assets/gallery/2024/kbc-2024-06.webp",
      alt: "Kondackal Boat Club race boat bow and reflection in 2024",
      title: "2024 Boat Bow & Reflection",
      pos: "center center"
    },
    {
      src: "assets/gallery/2024/kbc-2024-07.webp",
      alt: "Kondackal Boat Club 2024 official jersey on boat stern",
      title: "2024 Season Jersey on Stern",
      pos: "center 45%"
    }
  ];

  const gallery2025Images = [
    {
      src: "assets/gallery/2025/kbc-2025-01.webp",
      alt: "Kondackal Boat Club 2025 championship trophies and team celebration",
      title: "2025 Season Trophies & Celebration",
      pos: "center center"
    },
    {
      src: "assets/gallery/2025/kbc-2025-02.webp",
      alt: "Kondackal Boat Club 2025 crew team huddle before race",
      title: "2025 Team Huddle",
      pos: "center 40%"
    },
    ...Array.from({ length: 20 }, (_, i) => {
      const num = String(i + 3).padStart(2, "0");
      return {
        src: `assets/gallery/2025/kbc-2025-${num}.webp`,
        alt: `Kondackal Boat Club 2025 season moment #${i + 3}`,
        title: `2025 Season Photo ${i + 3}`,
        pos: "center 30%"
      };
    })
  ];

  const allGalleryImages = [...galleryImages, ...gallery2025Images, ...gallery2024Images];

  const galleryByYear = {
    "all": allGalleryImages,
    "2026": galleryImages,
    "2025": gallery2025Images,
    "2024": gallery2024Images
  };

  const GALLERY_PAGE_SIZE = 12;
  const galleryGridEl = document.getElementById("gallery-grid");
  const galleryYearPill = document.getElementById("gallery-year-pill");
  const galleryYearBtns = document.querySelectorAll(".gallery-year-btn");
  const galleryMoreWrap = document.getElementById("gallery-more-wrap");
  const galleryLoadMoreBtn = document.getElementById("gallery-load-more-btn");
  const galleryMoreText = document.getElementById("gallery-more-text");
  const galleryMoreBadge = document.getElementById("gallery-more-badge");
  const galleryCollapseBtn = document.getElementById("gallery-collapse-btn");

  let activeGalleryYear = "all";
  let visibleGalleryCount = GALLERY_PAGE_SIZE;
  let lastGalleryYear = null;
  let lastGalleryCount = 0;

  function createGalleryItemEl(item, idx, fullList) {
    const el = document.createElement("div");
    el.className = "gallery-item";
    el.setAttribute("data-index", String(idx));
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("title", "Click to view full photo");
    el.innerHTML = `
      <div class="gallery-img-container">
        <img src="${item.src}" alt="${item.alt}" class="gallery-img" loading="lazy" decoding="async"${item.pos ? ` style="object-position: ${item.pos};"` : ""}>
        <div class="gallery-zoom-overlay">
          <i class="fa-solid fa-expand"></i>
          <span>View</span>
        </div>
      </div>
    `;
    const openItem = () => openGalleryModalWithList(fullList, idx);
    el.addEventListener("click", openItem);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openItem();
      }
    });
    return el;
  }

  function selectGalleryYear(year) {
    activeGalleryYear = year;
    visibleGalleryCount = GALLERY_PAGE_SIZE;
    galleryYearBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-gallery-year") === year);
    });
    renderGalleryByYear(year, false);
  }

  function renderGalleryByYear(year, appendOnly = false) {
    const list = galleryByYear[year] || [];
    const total = list.length;
    const showing = Math.min(visibleGalleryCount, total);
    const labelPrefix = year === "all" ? "All Seasons" : `${year} Season`;

    if (galleryYearPill) {
      galleryYearPill.textContent = total
        ? `${labelPrefix} • Showing ${showing} of ${total}`
        : `${labelPrefix} • Coming Soon`;
    }
    if (!galleryGridEl) return;

    if (!total) {
      galleryGridEl.textContent = "";
      if (galleryMoreWrap) galleryMoreWrap.style.display = "none";
      refreshSectionOffsets();
      return;
    }

    const sameYear = lastGalleryYear === year;
    const canTrim = sameYear && showing < lastGalleryCount && galleryGridEl.children.length > showing;
    const canAppend = appendOnly && sameYear && showing > lastGalleryCount;

    if (canTrim) {
      while (galleryGridEl.children.length > showing) {
        galleryGridEl.lastElementChild.remove();
      }
    } else if (canAppend) {
      const frag = document.createDocumentFragment();
      for (let idx = lastGalleryCount; idx < showing; idx++) {
        frag.appendChild(createGalleryItemEl(list[idx], idx, list));
      }
      galleryGridEl.appendChild(frag);
    } else {
      galleryGridEl.textContent = "";
      const frag = document.createDocumentFragment();
      for (let idx = 0; idx < showing; idx++) {
        frag.appendChild(createGalleryItemEl(list[idx], idx, list));
      }
      galleryGridEl.appendChild(frag);
    }

    lastGalleryYear = year;
    lastGalleryCount = showing;

    if (galleryMoreWrap && galleryLoadMoreBtn && galleryCollapseBtn) {
      const hasMore = showing < total;
      const canCollapse = showing > GALLERY_PAGE_SIZE;
      galleryLoadMoreBtn.style.display = hasMore ? "flex" : "none";
      galleryCollapseBtn.classList.toggle("hidden", !canCollapse);
      if (hasMore && galleryMoreText && galleryMoreBadge) {
        const remaining = total - showing;
        galleryMoreText.textContent = `Show More Photos (${remaining} remaining)`;
        galleryMoreBadge.textContent = "Show All";
      }
      galleryMoreWrap.style.display = (hasMore || canCollapse) ? "flex" : "none";
    }

    refreshSectionOffsets();
  }

  if (galleryLoadMoreBtn) {
    galleryLoadMoreBtn.addEventListener("click", () => {
      const total = (galleryByYear[activeGalleryYear] || []).length;
      visibleGalleryCount = total;
      renderGalleryByYear(activeGalleryYear, true);
    });
  }

  if (galleryCollapseBtn) {
    galleryCollapseBtn.addEventListener("click", () => {
      visibleGalleryCount = GALLERY_PAGE_SIZE;
      renderGalleryByYear(activeGalleryYear, false);
      if (container && galleryGridEl) {
        const toolbar = document.querySelector(".gallery-year-toolbar") || galleryGridEl;
        const top = toolbar.getBoundingClientRect().top + container.scrollTop - 96;
        customSmoothScroll(Math.max(0, top), 320);
      }
    });
  }

  galleryYearBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectGalleryYear(btn.getAttribute("data-gallery-year") || "all");
    });
  });

  renderGalleryByYear(activeGalleryYear);

  // Committee photo lightbox
  const committeePhotoCard = document.getElementById("open-committee-photo");
  if (committeePhotoCard) {
    committeePhotoCard.addEventListener("click", () => {
      openGalleryModalWithList([
        {
          src: "assets/committee.jpg",
          alt: "Kondackal Boat Club Official Committee, Nadubhagom",
          title: "Official Committee 2024–2026",
          desc: "കൊണ്ടാക്കൽ ബോട്ട് ക്ലബ്ബ്, നടുഭാഗം • ഇനി ഇവർ നയിക്കും"
        }
      ], 0);
    });
    committeePhotoCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        committeePhotoCard.click();
      }
    });
  }

  /* ==========================================================================
     OUR TEAM / TRUSTED SQUAD 2026-27 (COVER + A-Z PLAYERS)
     ========================================================================== */
  const squadGrid = document.getElementById("squad-cards-grid");
  const openSquadDeckBtn = document.getElementById("open-squad-deck-btn");
  const jumpToCardsBtn = document.getElementById("jump-to-cards-btn");
  const squadTotalCount = document.getElementById("squad-total-count");
  const squadShowingPill = document.getElementById("squad-showing-pill");
  const squadLoadMoreBtn = document.getElementById("squad-load-more-btn");
  const squadMoreText = document.getElementById("squad-more-text");
  const squadMoreBadge = document.getElementById("squad-more-badge");
  const squadCollapseBtn = document.getElementById("squad-collapse-btn");
  const squadMoreWrap = document.getElementById("squad-more-wrap");
  const squadFilterBtns = document.querySelectorAll(".squad-filter-btn");

  const allSquadPlayers = (Array.isArray(window.KBC_SQUAD_CARDS) ? [...window.KBC_SQUAD_CARDS] : [])
    .sort((a, b) => (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" }));
  const fullSquadDeck = allSquadPlayers.map((p) => ({ src: p.src, alt: p.alt, title: `${p.name} • ${p.role}` }));

  const SQUAD_PAGE_SIZE = 12;
  let currentSquadFilter = "all";
  let visibleSquadCount = SQUAD_PAGE_SIZE;

  function getFilteredSquad() {
    if (currentSquadFilter === "all") return allSquadPlayers;
    return allSquadPlayers.filter((p) => p.group === currentSquadFilter);
  }

  function createPlayerCardEl(player, modalIdx, modalList) {
    const card = document.createElement("div");
    card.className = "squad-card";
    card.setAttribute("data-modal-idx", String(modalIdx));
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", player.alt);
    card.innerHTML = `
      <div class="squad-card-media">
        <img src="${player.src}" alt="${player.alt}" class="squad-card-img" loading="lazy" decoding="async">
        <div class="squad-card-overlay">
          <i class="fa-solid fa-expand"></i>
          <span>View</span>
        </div>
      </div>
      <div class="squad-card-footer">
        <span class="squad-card-label" title="${player.name}">${player.name}</span>
        <span class="squad-card-tag">${player.role}</span>
      </div>
    `;
    const openPlayer = () => openGalleryModalWithList(modalList, modalIdx);
    card.addEventListener("click", openPlayer);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPlayer();
      }
    });
    return card;
  }

  let lastRenderedFilter = null;
  let lastRenderedCount = 0;

  function renderSquadPlayers(appendOnly = false) {
    if (!squadGrid) return;
    const filtered = getFilteredSquad();
    const total = filtered.length;
    const showing = Math.min(visibleSquadCount, total);

    const modalList = currentSquadFilter === "all"
      ? fullSquadDeck
      : filtered.map((p) => ({ src: p.src, alt: p.alt, title: `${p.name} • ${p.role}` }));

    const sameFilter = lastRenderedFilter === currentSquadFilter;
    const canAppend = appendOnly && sameFilter && showing > lastRenderedCount;
    const canTrim = sameFilter && showing < lastRenderedCount && squadGrid.children.length > showing;

    if (canTrim) {
      while (squadGrid.children.length > showing) {
        squadGrid.lastElementChild.remove();
      }
    } else if (canAppend) {
      const frag = document.createDocumentFragment();
      for (let idx = lastRenderedCount; idx < showing; idx++) {
        frag.appendChild(createPlayerCardEl(filtered[idx], idx, modalList));
      }
      squadGrid.appendChild(frag);
    } else {
      squadGrid.textContent = "";
      const frag = document.createDocumentFragment();
      for (let idx = 0; idx < showing; idx++) {
        frag.appendChild(createPlayerCardEl(filtered[idx], idx, modalList));
      }
      squadGrid.appendChild(frag);
    }

    lastRenderedFilter = currentSquadFilter;
    lastRenderedCount = showing;

    if (squadMoreWrap && squadLoadMoreBtn && squadCollapseBtn) {
      const hasMore = showing < total;
      const canCollapse = showing > SQUAD_PAGE_SIZE;
      squadLoadMoreBtn.style.display = hasMore ? "flex" : "none";
      squadCollapseBtn.classList.toggle("hidden", !canCollapse);
      if (hasMore && squadMoreText && squadMoreBadge) {
        squadMoreText.textContent = "Show More Players";
        squadMoreBadge.textContent = "Show All";
      }
      squadMoreWrap.style.display = (hasMore || canCollapse) ? "flex" : "none";
    }
    refreshSectionOffsets();
  }

  if (openSquadDeckBtn) {
    openSquadDeckBtn.addEventListener("click", () => {
      openGalleryModalWithList(fullSquadDeck, 0);
    });
  }

  if (jumpToCardsBtn && squadGrid) {
    jumpToCardsBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (container) {
        const toolbar = document.querySelector(".squad-toolbar") || squadGrid;
        const top = toolbar.getBoundingClientRect().top + container.scrollTop - 96;
        customSmoothScroll(Math.max(0, top), 380);
      } else {
        squadGrid.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  if (squadLoadMoreBtn) {
    squadLoadMoreBtn.addEventListener("click", () => {
      visibleSquadCount = getFilteredSquad().length;
      renderSquadPlayers(true);
    });
  }

  if (squadCollapseBtn) {
    squadCollapseBtn.addEventListener("click", () => {
      visibleSquadCount = SQUAD_PAGE_SIZE;
      renderSquadPlayers();
      if (container) {
        const toolbar = document.querySelector(".squad-toolbar") || squadGrid;
        const top = toolbar.getBoundingClientRect().top + container.scrollTop - 96;
        customSmoothScroll(Math.max(0, top), 320);
      }
    });
  }

  squadFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      squadFilterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentSquadFilter = btn.getAttribute("data-squad-filter") || "all";
      visibleSquadCount = currentSquadFilter === "all" ? SQUAD_PAGE_SIZE : allSquadPlayers.length;
      renderSquadPlayers();
    });
  });

  renderSquadPlayers();

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeGalleryModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeGalleryModal);


  /* ==========================================================================
     STORE INTERACTIVE SIZE SELECTION & DYNAMIC WHATSAPP LINKS
     ========================================================================== */
  function buildWhatsAppUrl(productName, price, size) {
    const phone = "919746952684";
    const sizeDisplay = (size === "Kids") ? "Kids (Custom Kid Size)" : size;
    const lines = [
      "Hi Kondackal Boat Club! 🚣",
      "I would like to order the official merchandise:",
      "",
      `🎽 *Jersey:* ${productName}`,
      `💰 *Price:* ₹${price}`,
      `📏 *Size:* ${sizeDisplay}`,
      "",
      "Please share payment and delivery details. Thank you!"
    ];

    return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  const storeCards = document.querySelectorAll(".store-card");

  storeCards.forEach((card, index) => {
    const productName = card.getAttribute("data-product") || "KBC Official Kit";
    const productPrice = card.getAttribute("data-price") || "360";
    const sizeChips = card.querySelectorAll(".size-chip");
    const orderBtn = card.querySelector(".store-order-btn");
    const imgWrap = card.querySelector(".store-img-wrap");
    const img = card.querySelector(".store-img");

    function getSelectedSize() {
      const activeChip = card.querySelector(".size-chip.active");
      return activeChip ? (activeChip.getAttribute("data-size") || "M") : "M";
    }

    function updateOrderLink() {
      const selectedSize = getSelectedSize();
      const waUrl = buildWhatsAppUrl(productName, productPrice, selectedSize);
      if (orderBtn) {
        orderBtn.href = waUrl;
      }
      return waUrl;
    }

    updateOrderLink();

    if (imgWrap && img) {
      imgWrap.addEventListener("click", () => {
        openGalleryModalWithList(storePosters, index);
      });
      imgWrap.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openGalleryModalWithList(storePosters, index);
        }
      });
    }

    sizeChips.forEach(chip => {
      chip.addEventListener("click", () => {
        sizeChips.forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        updateOrderLink();
      });
    });
  });

  // Initialize
  refreshSectionOffsets();
  updateActiveNavLink();
});
