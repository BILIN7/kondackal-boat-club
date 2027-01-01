// KBC extra UI. Load after main.js (deferred).
document.addEventListener("DOMContentLoaded", () => {
  // Browser-tab icon (small, cached file)
  const icon = document.querySelector('link[rel~="icon"]') || document.head.appendChild(document.createElement("link"));
  icon.rel = "icon";
  icon.href = "assets/kbc-logo-nav.png?v=2";

  // Hero crest normally lives in index.html. Only build it if it is missing.
  const headline = document.querySelector(".headline");
  if (headline && !document.querySelector(".hero-crest-wrapper")) {
    headline.insertAdjacentHTML(
      "beforebegin",
      `<div class="hero-crest-wrapper"><img class="hero-badge" src="assets/kbc-logo.png?v=3" width="422" height="520" alt="Kondackal Boat Club crest, established 2024"></div>`
    );
  }

  // Phones pin the boat to the middle in styles.css; keep it following the race
  const boat = document.getElementById("snake-boat");
  if (boat) {
    let target = boat.style.left;
    const apply = () => {
      if (boat.style.getPropertyPriority("left") === "important") return;
      target = boat.style.left || target;
      boat.style.setProperty("left", target, "important");
    };
    apply();
    new MutationObserver(apply).observe(boat, { attributes: true, attributeFilter: ["style"] });
  }

  // Join + Collab buttons open WhatsApp
  const wa = (text) => "https://wa.me/919746952684?text=" + encodeURIComponent(text);
  const joinUrl = wa("Hi Kondackal Boat Club, I would like to join the club as a rower/member.");
  const collabUrl = wa("Hi Kondackal Boat Club, I would like to collaborate / partner / sponsor with the club.");
  document.querySelectorAll(".sign-in-btn, .mobile-sign-in-btn, #join-club-btn, #mobile-join-btn")
    .forEach((b) => b.addEventListener("click", () => window.open(joinUrl, "_blank", "noopener")));
  document.querySelectorAll(".collab-btn, .mobile-collab-btn, #collab-club-btn, #mobile-collab-btn")
    .forEach((b) => b.addEventListener("click", () => window.open(collabUrl, "_blank", "noopener")));

  // Background video: skip it on data-saver, slow networks and reduced-motion (saves MBs on phones)
  const video = document.querySelector(".bg-video");
  if (video) {
    const net = navigator.connection || {};
    const slow = net.saveData || /(^|-)2g$/.test(net.effectiveType || "");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (slow || still) {
      video.pause();
      video.removeAttribute("autoplay");
      video.querySelectorAll("source").forEach((s) => s.remove());
      video.load();
    }
  }

  // Cards rise in as they scroll into view
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.animate(
          [{ opacity: 0, translate: "0 28px" }, { opacity: 1, translate: "0 0" }],
          { duration: 600, easing: "cubic-bezier(.22,1,.36,1)" }
        );
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".gallery-item, .store-card, .contact-info-item, .leader-chip, .archive-season-card")
      .forEach((el) => observer.observe(el));
  }
});
