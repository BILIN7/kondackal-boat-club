// KBC Christmas: snowfall, navbar snow cap, and twinkling fairy lights.
(function () {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html) node.innerHTML = html;
    return node;
  };

  const css = el("link");
  css.rel = "stylesheet";
  css.href = "christmas.css?v=10";
  document.head.appendChild(css);

  /* ---------- Navbar fairy lights (lightweight count on phones) ---------- */
  const nav = document.querySelector(".header-container");
  if (nav) nav.appendChild(el("div", "xmas-lights", "<i></i>".repeat(window.innerWidth < 720 ? 10 : 20)));

  /* ---------- Snow (3 batched opacity layers + idle/hidden pause) ---------- */
  const canvas = el("canvas");
  canvas.id = "snowfall-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  let W = window.innerWidth, H = window.innerHeight, flakes = [], wind = 0, windTarget = 0, snowing = !still;
  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || W < 720;

  const flake = (fromTop) => {
    const z = Math.random();
    return {
      x: Math.random() * W,
      y: fromTop ? -6 : Math.random() * H,
      r: 0.8 + z * z * 2.1,
      v: 0.38 + z * 1.0,
      b: z < 0.34 ? 0 : z < 0.68 ? 1 : 2,
      p: Math.random() * 6.3
    };
  };
  let resizeTimer = null;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = W < 720 ? 36 : lowPower ? 60 : 95;
    flakes = Array.from({ length: count }, () => flake(false));
  }
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });
  window.addEventListener("pointermove", (e) => {
    if (W > 0) windTarget = (e.clientX / W - 0.5) * 1.2;
  }, { passive: true });
  resize();

  const bucketAlpha = [0.38, 0.62, 0.88];
  function drawSnow(dt) {
    ctx.clearRect(0, 0, W, H);
    if (!snowing) return;
    wind += (windTarget - wind) * 0.02 * dt;
    ctx.fillStyle = "#fff";
    const buckets = [[], [], []];
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.p += 0.015 * dt;
      f.x += (Math.sin(f.p) * 0.32 + wind * f.v) * dt;
      f.y += f.v * dt;
      if (f.y > H + 6) flakes[i] = flake(true);
      if (f.x < 0) f.x += W;
      else if (f.x >= W) f.x -= W;
      buckets[f.b].push(flakes[i]);
    }
    for (let b = 0; b < 3; b++) {
      const list = buckets[b];
      if (!list.length) continue;
      ctx.globalAlpha = bucketAlpha[b];
      ctx.beginPath();
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Snow Toggle Control ---------- */
  const controls = el("div", "xmas-controls");
  const snowBtn = el("button", "snow-toggle-btn", '<i class="fa-solid fa-snowflake"></i><span>Snow</span>');
  snowBtn.type = "button";
  snowBtn.setAttribute("aria-label", "Turn snowfall on or off");
  controls.append(snowBtn);
  document.body.appendChild(controls);

  const showSnowState = () => {
    snowBtn.classList.toggle("paused", !snowing);
    snowBtn.setAttribute("aria-pressed", snowing);
  };
  try { if (localStorage.getItem("kbc-snow") === "off") snowing = false; } catch (e) {}
  showSnowState();

  let rafId = null;
  let prev = performance.now();

  function ensureLoop() {
    if (rafId !== null || document.hidden || !snowing) return;
    prev = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  snowBtn.addEventListener("click", () => {
    snowing = !snowing;
    try { localStorage.setItem("kbc-snow", snowing ? "on" : "off"); } catch (e) {}
    showSnowState();
    if (snowing) {
      ensureLoop();
    } else if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      ctx.clearRect(0, 0, W, H);
    } else {
      ctx.clearRect(0, 0, W, H);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && snowing) {
      ensureLoop();
    }
  });

  function frame(now) {
    rafId = null;
    if (document.hidden || !snowing) {
      ctx.clearRect(0, 0, W, H);
      return;
    }
    const dt = Math.min((now - prev) / 16.7, 3);
    prev = now;
    drawSnow(dt);
    rafId = requestAnimationFrame(frame);
  }
  ensureLoop();
})();
