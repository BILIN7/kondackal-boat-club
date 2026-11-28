// KBC Christmas: snowfall, navbar lights, holiday banner and draggable Santa.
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
  css.href = "christmas.css?v=3";
  document.head.appendChild(css);

  /* ---------- Navbar fairy lights ---------- */
  const nav = document.querySelector(".header-container");
  if (nav) nav.appendChild(el("div", "xmas-lights", "<i></i>".repeat(window.innerWidth < 720 ? 12 : 28)));

  /* ---------- Holiday banner with countdown ---------- */
  const banner = document.querySelector(".festive-wish-banner");
  if (banner) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const daysTo = (d) => Math.round((d - today) / 86400000);
    const xmas = daysTo(new Date(2026, 11, 25));
    const newYear = daysTo(new Date(2027, 0, 1));
    let note = "Happy New Year 2027!";
    if (xmas > 0) note = `🎄 ${xmas} ${xmas === 1 ? "day" : "days"} to Christmas`;
    else if (xmas === 0) note = "🎅 It's Christmas today!";
    else if (newYear > 0) note = `🎆 ${newYear} ${newYear === 1 ? "day" : "days"} to 2027`;
    banner.innerHTML = `
      <div class="xmas-wish-title">Merry Christmas &amp; Happy New Year 2027</div>
      <div class="xmas-wish-ml">ഏവർക്കും ഹൃദയം നിറഞ്ഞ ക്രിസ്മസ് - പുതുവത്സരാശംസകൾ</div>
      <div class="xmas-countdown">${note}</div>`;
  }

  /* ---------- Snow ---------- */
  const canvas = el("canvas");
  canvas.id = "snowfall-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let W, H, flakes = [], wind = 0, windTarget = 0, snowing = !still;

  const flake = (fromTop) => {
    const z = Math.random(); // depth: 0 far, 1 near
    return { x: Math.random() * W, y: fromTop ? -6 : Math.random() * H, r: 0.7 + z * z * 2.3, v: 0.35 + z * 1.1, a: 0.35 + z * 0.55, p: Math.random() * 6.3 };
  };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: W < 720 ? 70 : 150 }, () => flake(false));
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (e) => (windTarget = (e.clientX / W - 0.5) * 1.4), { passive: true });
  resize();

  function drawSnow(dt) {
    ctx.clearRect(0, 0, W, H);
    if (!snowing) return;
    wind += (windTarget - wind) * 0.02 * dt;
    ctx.fillStyle = "#fff";
    flakes.forEach((f, i) => {
      f.p += 0.015 * dt;
      f.x += (Math.sin(f.p) * 0.35 + wind * f.v) * dt;
      f.y += f.v * dt;
      if (f.y > H + 6) flakes[i] = flake(true);
      f.x = (f.x + W) % W;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.3);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- Santa ---------- */
  const santa = el("div", "kbc-santa", `<div class="santa-speech-bubble"></div><img src="assets/santa-sleigh.svg" alt="Santa and reindeer sleigh" draggable="false">`);
  santa.hidden = true;
  document.body.appendChild(santa);
  santa.querySelector("img").addEventListener("error", (e) => e.target.replaceWith(el("span", "santa-fallback", "🦌🦌🛷🎅")));
  const bubble = santa.querySelector(".santa-speech-bubble");
  const say = (text) => (bubble.textContent = text);
  const lines = ["Ho Ho Ho! Drag me!", "Tap me for gifts!", "Row as One!", "Merry Christmas Nadubhagom!", "Happy New Year 2027!"];

  let x = 0, y = 0, vx = 0, base = 0, t = 0, tilt = 0, nextAt = 0, drag = null;

  function fly(startY) {
    santa.hidden = false;
    x = -santa.offsetWidth;
    base = y = startY || window.innerHeight * (0.12 + Math.random() * 0.25);
    vx = Math.max(2, window.innerWidth / 560);
    say(lines[Math.floor(Math.random() * lines.length)]);
  }
  function land() {
    santa.hidden = true;
    nextAt = performance.now() + 20000 + Math.random() * 10000;
  }

  function dropGifts(count) {
    const box = santa.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const gift = el("span", "xmas-gift", ["🎁", "⭐", "🍬", "🔔"][i % 4]);
      document.body.appendChild(gift);
      const sx = box.left + box.width * (0.2 + Math.random() * 0.5);
      const sy = box.top + box.height * 0.6;
      const anim = gift.animate(
        [
          { transform: `translate(${sx}px, ${sy}px)`, opacity: 1 },
          { transform: `translate(${sx + (Math.random() - 0.5) * 220}px, ${window.innerHeight + 40}px) rotate(${Math.random() * 540 - 270}deg)`, opacity: 0.8 },
        ],
        { duration: 1500 + Math.random() * 900, delay: i * 70, easing: "cubic-bezier(.4,0,1,1)", fill: "both" }
      );
      anim.onfinish = () => gift.remove();
    }
  }

  santa.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    santa.setPointerCapture(e.pointerId);
    drag = { dx: e.clientX - x, dy: e.clientY - y, sx: e.clientX, sy: e.clientY, last: e.clientX };
    santa.classList.add("dragging");
    say("Wooo! Flying with you!");
  });
  santa.addEventListener("pointermove", (e) => {
    if (!drag) return;
    x = e.clientX - drag.dx;
    y = e.clientY - drag.dy;
    tilt = Math.max(-14, Math.min(14, (e.clientX - drag.last) * 1.4));
    drag.last = e.clientX;
  });
  const release = (e) => {
    if (!drag) return;
    const tapped = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8;
    drag = null;
    santa.classList.remove("dragging");
    base = y;
    t = 0;
    vx = Math.max(5, window.innerWidth / 220);
    say(tapped ? "Ho Ho Ho! Gifts for all!" : "Off I go!");
    dropGifts(tapped ? 10 : 4);
  };
  santa.addEventListener("pointerup", release);
  santa.addEventListener("pointercancel", release);

  /* ---------- Buttons ---------- */
  const controls = el("div", "xmas-controls");
  const snowBtn = el("button", "snow-toggle-btn", '<i class="fa-solid fa-snowflake"></i><span>Snow</span>');
  const santaBtn = el("button", "snow-toggle-btn", '🎅<span>Call Santa</span>');
  snowBtn.type = santaBtn.type = "button";
  snowBtn.setAttribute("aria-label", "Turn snowfall on or off");
  santaBtn.setAttribute("aria-label", "Call Santa");
  controls.append(snowBtn, santaBtn);
  document.body.appendChild(controls);

  const showSnowState = () => {
    snowBtn.classList.toggle("paused", !snowing);
    snowBtn.setAttribute("aria-pressed", snowing);
  };
  try { if (localStorage.getItem("kbc-snow") === "off") snowing = false; } catch (e) {}
  showSnowState();
  snowBtn.addEventListener("click", () => {
    snowing = !snowing;
    try { localStorage.setItem("kbc-snow", snowing ? "on" : "off"); } catch (e) {}
    showSnowState();
  });
  const callSanta = () => { if (!drag) fly(window.innerHeight * 0.25); };
  santaBtn.addEventListener("click", callSanta);
  document.addEventListener("click", (e) => { if (e.target.closest(".santa-hat-badge")) callSanta(); });

  /* ---------- One animation loop ---------- */
  let prev = performance.now();
  nextAt = still ? Infinity : prev + 3000;
  function frame(now) {
    const dt = Math.min((now - prev) / 16.7, 3);
    prev = now;
    drawSnow(dt);
    if (santa.hidden) {
      if (now > nextAt) fly();
    } else {
      if (!drag) {
        t += dt;
        x += vx * dt;
        y = base + Math.sin(t / 28) * 26;
        tilt = Math.cos(t / 28) * 4;
        if (x > window.innerWidth + 40) land();
      }
      santa.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
