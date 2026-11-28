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
     CUSTOM SMOOTH SCROLL ANIMATOR
     ========================================================================== */
  function customSmoothScroll(targetScrollTop, duration = 400, onComplete) {
    if (!container) return;
    const start = container.scrollTop;
    const change = targetScrollTop - start;
    const startTime = performance.now();

    function animateScroll(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress < 0.5 
        ? 2 * progress * progress 
        : -1 + (4 - 2 * progress) * progress;

      container.scrollTop = start + change * ease;

      if (elapsed < duration) {
        requestAnimationFrame(animateScroll);
      } else {
        if (onComplete) onComplete();
      }
    }

    requestAnimationFrame(animateScroll);
  }

  function smoothScrollToSection(targetId, onComplete) {
    let targetSection = document.getElementById(targetId);
    if (!targetSection && targetId === "achievement-1") {
      targetSection = document.getElementById("achievements-section");
    }
    if (targetSection && container) {
      customSmoothScroll(targetSection.offsetTop, 400, onComplete);
    }
  }

  /* ==========================================================================
     CLEAN NAVIGATION & SCROLL SPY (Permanent Fix for Store Dots)
     ========================================================================== */
  const navTargets = [
    "hero-section",
    "about-section",
    "achievements-section",
    "team-section",
    "gallery-section",
    "store-section",
    "contact-section"
  ];

  function setActiveNavIndex(index) {
    if (index < 0 || index >= navTargets.length) return;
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
        setTimeout(() => {
          isNavigatingViaClick = false;
          if (targetIdx !== -1) {
            setActiveNavIndex(targetIdx);
          }
        }, 80);
      });
    });
  });

  function updateActiveNavLink() {
    if (!container || isNavigatingViaClick) return;

    const scrollTop = container.scrollTop;
    const viewportHeight = container.clientHeight || window.innerHeight;

    if (container.scrollHeight - (scrollTop + viewportHeight) < 50) {
      setActiveNavIndex(6); // Contact
      return;
    }

    const scrollMarker = scrollTop + viewportHeight * 0.42;
    let bestIndex = 0;

    for (let i = 0; i < navTargets.length; i++) {
      const el = document.getElementById(navTargets[i]);
      if (el && scrollMarker >= el.offsetTop) {
        bestIndex = i;
      }
    }

    setActiveNavIndex(bestIndex);
  }

  if (container) {
    container.addEventListener("scroll", updateActiveNavLink);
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
    }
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

  function closeGalleryModal() {
    if (!galleryModal) return;
    galleryModal.classList.add("hidden");
    galleryModal.setAttribute("aria-hidden", "true");
    if (modalOrderBtn) modalOrderBtn.classList.add("hidden");
    setTimeout(() => {
      if (galleryModal.classList.contains("hidden") && modalImg) {
        modalImg.src = "";
      }
    }, 250);
  }

    // Fullscreen Button & Toggle (F key or button click)
  const modalFsBtn = document.getElementById("modal-fs-btn");
  function toggleLightboxFullscreen() {
    if (!galleryModal) return;
    if (!document.fullscreenElement) {
      if (galleryModal.requestFullscreen) {
        galleryModal.requestFullscreen().catch(() => {});
      } else if (galleryModal.webkitRequestFullscreen) {
        galleryModal.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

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

  // Bind Gallery items to Lightbox Modal
  const galleryItems = document.querySelectorAll(".gallery-item, .gallery-card");
  galleryItems.forEach((item, idx) => {
    const itemIndex = item.hasAttribute("data-index") ? parseInt(item.getAttribute("data-index")) : idx;
    item.addEventListener("click", () => {
      openGalleryModalWithList(galleryImages, itemIndex);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGalleryModalWithList(galleryImages, itemIndex);
      }
    });
  });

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

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeGalleryModal);
  if (modalBackdrop) modalBackdrop.addEventListener("click", closeGalleryModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && galleryModal && !galleryModal.classList.contains("hidden")) {
      closeGalleryModal();
    }
  });

  // Initialize
  updateActiveNavLink();
});
