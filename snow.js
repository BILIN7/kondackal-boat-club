// KBC New Year snowfall. Falls over the page only (never over the navbar).
// Switches itself off for good after 15 January 2027 (no edit needed).
(function () {
  "use strict";
  // Everything here removes itself, no editing needed:
  //   snowfall                      -> stops after 15 Jan 2027
  //   New Year wish + gold navbar   -> removed after 31 Jan 2027
  const SNOW_END = new Date(2027, 0, 16, 0, 0, 0); // local midnight ending 15 Jan
  const WISH_END = new Date(2027, 1, 1, 0, 0, 0);  // local midnight ending 31 Jan
  const KEY = "kbc-snow";
  const root = document.documentElement;
  const maxDelay = (t) => Math.max(0, Math.min(t - Date.now(), 2147483000));

  /* ---------- New Year wish card + gold navbar (until 31 Jan) ---------- */
  const removeWish = () => {
    root.classList.remove("ny-theme");
    document.querySelectorAll(".ny-wish").forEach((n) => n.remove());
  };
  if (Date.now() < WISH_END.getTime()) {
    root.classList.add("ny-theme");
    const anchor = document.querySelector("#hero-section .cta-group");
    if (anchor && !document.querySelector(".ny-wish")) {
      const wish = document.createElement("div");
      wish.className = "ny-wish anim";
      wish.style.setProperty("--d", "0.5s");
      wish.setAttribute("role", "note");
      wish.innerHTML =
        '<div class="ny-wish-title"><span aria-hidden="true">\u2726</span> Happy New Year 2027 <span aria-hidden="true">\u2726</span></div>' +
        '<div class="ny-wish-ml" lang="ml">\u0d0f\u0d35\u0d7c\u0d15\u0d4d\u0d15\u0d41\u0d02 \u0d39\u0d43\u0d26\u0d2f\u0d02 \u0d28\u0d3f\u0d31\u0d1e\u0d4d\u0d1e \u0d2a\u0d41\u0d24\u0d41\u0d35\u0d24\u0d4d\u0d38\u0d30\u0d3e\u0d36\u0d02\u0d38\u0d15\u0d7e</div>' +
        '<div class="ny-wish-en">Wishing you a year of strong strokes and bright waters. <b>Kondackal Boat Club</b></div>';
      anchor.insertAdjacentElement("afterend", wish);
    }
    setTimeout(removeWish, maxDelay(WISH_END.getTime()));
  } else {
    removeWish();
  }

  /* ---------- Snowfall (until 15 Jan) ---------- */
  const cleanup = () => {
    document.querySelectorAll("#snowfall-canvas, .snow-toggle-btn, .xmas-controls").forEach((n) => n.remove());
    try { localStorage.removeItem(KEY); } catch (e) {}
  };
  if (Date.now() >= SNOW_END.getTime()) { cleanup(); return; }

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  };

  const canvas = el("canvas");
  canvas.id = "snowfall-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  let W = window.innerWidth, H = window.innerHeight;
  let flakes = [], wind = 0, windTarget = 0, snowing = !still;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || W < 720;

  const flake = (fromTop) => {
    const z = Math.random();
    return { x: Math.random() * W, y: fromTop ? -6 : Math.random() * H, r: 0.8 + z * z * 2.1, v: 0.38 + z, b: z < 0.34 ? 0 : z < 0.68 ? 1 : 2, p: Math.random() * 6.3 };
  };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = W < 720 ? 34 : lowPower ? 55 : 90;
    flakes = Array.from({ length: count }, () => flake(false));
  }
  let rt = null;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); }, { passive: true });
  window.addEventListener("pointermove", (e) => { if (W > 0) windTarget = (e.clientX / W - 0.5) * 1.2; }, { passive: true });
  resize();

  const alpha = [0.38, 0.62, 0.88];
  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    wind += (windTarget - wind) * 0.02 * dt;
    ctx.fillStyle = "#fff";
    const buckets = [[], [], []];
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.p += 0.015 * dt;
      f.x += (Math.sin(f.p) * 0.32 + wind * f.v) * dt;
      f.y += f.v * dt;
      if (f.y > H + 6) flakes[i] = flake(true);
      if (f.x < 0) f.x += W; else if (f.x >= W) f.x -= W;
      buckets[flakes[i].b].push(flakes[i]);
    }
    for (let b = 0; b < 3; b++) {
      if (!buckets[b].length) continue;
      ctx.globalAlpha = alpha[b];
      ctx.beginPath();
      for (const f of buckets[b]) { ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.2832); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Small on/off button (bottom-left)
  const btn = el("button", "snow-toggle-btn", '<i class="fa-solid fa-snowflake" aria-hidden="true"></i><span>Snow</span>');
  btn.type = "button";
  btn.setAttribute("aria-label", "Turn snowfall on or off");
  document.body.appendChild(btn);
  const showState = () => { btn.classList.toggle("paused", !snowing); btn.setAttribute("aria-pressed", String(snowing)); };
  try { if (localStorage.getItem(KEY) === "off") snowing = false; } catch (e) {}
  showState();

  let raf = null, prev = performance.now();
  function frame(now) {
    raf = null;
    if (document.hidden || !snowing) { ctx.clearRect(0, 0, W, H); return; }
    const dt = Math.min((now - prev) / 16.7, 3);
    prev = now;
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (raf !== null || document.hidden || !snowing) return;
    prev = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
    ctx.clearRect(0, 0, W, H);
  }
  btn.addEventListener("click", () => {
    snowing = !snowing;
    try { localStorage.setItem(KEY, snowing ? "on" : "off"); } catch (e) {}
    showState();
    snowing ? start() : stop();
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

  // If the tab stays open past the end date, stop snowing then too
  setTimeout(() => { stop(); cleanup(); }, maxDelay(SNOW_END.getTime()));

  // Start after the page has painted so snow never delays loading
  const go = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600));
  if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
})();
