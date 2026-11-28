// Extra UI effects. Load after main.js.
document.addEventListener("DOMContentLoaded", () => {
  // Club crest: header, hero and browser tab
  const crest = "assets/kbc-logo.png";
  const logo = document.querySelector(".logo-img");
  if (logo) logo.src = crest;
  const headline = document.querySelector(".headline");
  if (headline && !document.querySelector(".hero-crest-wrapper")) {
    headline.insertAdjacentHTML(
      "beforebegin",
      `<div class="hero-crest-wrapper anim">
        <span class="santa-hat-badge" title="Merry Christmas & Happy New Year!">🎅</span>
        <img class="hero-badge" src="${crest}" alt="Kondackal Boat Club crest, established 2024">
      </div>`
    );
  }
  const icon = document.querySelector('link[rel~="icon"]') || document.head.appendChild(document.createElement("link"));
  icon.rel = "icon";
  icon.href = crest;

  // Season stats under the hero buttons
  const cta = document.querySelector(".cta-group");
  if (cta) {
    const stats = [["18", "2026 Races"], ["7", "Wins"], ["7", "Runner-up"], ["40+", "Rowers"]];
    cta.insertAdjacentHTML(
      "afterend",
      `<div class="hero-stats anim" style="--d:.5s">${stats
        .map(([n, label]) => `<div><strong>${n}</strong><span>${label}</span></div>`)
        .join("")}</div>`
    );
  }

  // styles.css pins the boat to the middle on phones; keep it following the race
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

  // "Join Club" & "Collab with Club" buttons open WhatsApp
  const joinUrl =
    "https://wa.me/919746952684?text=" +
    encodeURIComponent("Hi Kondackal Boat Club, I would like to join the club as a rower/member.");
  const collabUrl =
    "https://wa.me/919746952684?text=" +
    encodeURIComponent("Hi Kondackal Boat Club, I would like to collaborate / partner / sponsor with the club.");

  document.querySelectorAll(".sign-in-btn, .mobile-sign-in-btn, #join-club-btn, #mobile-join-btn").forEach((btn) => {
    btn.addEventListener("click", () => window.open(joinUrl, "_blank", "noopener"));
  });

  document.querySelectorAll(".collab-btn, .mobile-collab-btn, #collab-club-btn, #mobile-collab-btn").forEach((btn) => {
    btn.addEventListener("click", () => window.open(collabUrl, "_blank", "noopener"));
  });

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

    document
      .querySelectorAll(".gallery-item, .store-card, .contact-info-item, .leader-chip")
      .forEach((el) => observer.observe(el));
  }
});
