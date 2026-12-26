/* =========================================================
   Her' World — New Year 2027 Fireworks & Countdown
   File: themes/newyear.js
   - Atmospheric launching sky fireworks behind UI (works with snow)
   - Interactive firework burst on button/screen tap or click
   - Floating 2027 Countdown Badge (Myanmar Time UTC+6:30)
   ========================================================= */
(function () {
  if (window.__herWorldNewYearLoaded) return;
  window.__herWorldNewYearLoaded = true;

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const PALETTE = ['#ffe694', '#f5c542', '#fde8b8', '#f4b6a0', '#ff85c0', '#7dd3fc', '#ffffff'];

  // ---------- Canvas 1: Background Sky Rockets + Gold Confetti ----------
  const bgCanvas = document.createElement('canvas');
  bgCanvas.id = 'ny-fx-canvas';
  bgCanvas.style.cssText = [
    'position: fixed',
    'inset: 0',
    'width: 100%',
    'height: 100%',
    'pointer-events: none',
    'z-index: 1'
  ].join(';');
  document.body.appendChild(bgCanvas);
  const bgCtx = bgCanvas.getContext('2d');

  // ---------- Canvas 2: Foreground Tap / Click Button Fireworks ----------
  const clickCanvas = document.createElement('canvas');
  clickCanvas.id = 'ny-click-fx';
  clickCanvas.style.cssText = [
    'position: fixed',
    'inset: 0',
    'width: 100%',
    'height: 100%',
    'pointer-events: none',
    'z-index: 9998'
  ].join(';');
  document.body.appendChild(clickCanvas);
  const clickCtx = clickCanvas.getContext('2d');

  let W = 0;
  let H = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    [bgCanvas, clickCanvas].forEach((c) => {
      c.width = Math.floor(W * DPR);
      c.height = Math.floor(H * DPR);
      c.style.width = W + 'px';
      c.style.height = H + 'px';
    });
    bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    clickCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // ---------- Gold Confetti ----------
  const confetti = Array.from({ length: 28 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    w: Math.random() * 4.5 + 2,
    h: Math.random() * 2.5 + 1.5,
    vy: Math.random() * 0.65 + 0.3,
    vx: (Math.random() - 0.5) * 0.4,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.045,
    color: PALETTE[Math.floor(Math.random() * 5)],
    alpha: Math.random() * 0.42 + 0.25
  }));

  // ---------- Background Rockets & Bursts ----------
  let rockets = [];
  let bgSparks = [];
  let bgRings = [];
  let nextRocketAt = performance.now() + 500;

  function pickColor(excludeWhite) {
    const max = excludeWhite ? PALETTE.length - 1 : PALETTE.length;
    return PALETTE[Math.floor(Math.random() * max)];
  }

  function launchRocket() {
    const startX = W * (0.14 + Math.random() * 0.72);
    const targetY = H * (0.12 + Math.random() * 0.34);
    const color = pickColor(true);
    rockets.push({
      x: startX,
      y: H + 12,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(6.8 + Math.random() * 2.6),
      targetY,
      color,
      trail: []
    });
  }

  function explodeSky(x, y, color) {
    const count = 38;
    const secondColor = pickColor(false);
    bgRings.push({ x, y, r: 4, maxR: 48 + Math.random() * 24, life: 1, color });

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = 1.6 + Math.random() * 3.1;
      bgSparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: 0.01 + Math.random() * 0.008,
        size: 1.5 + Math.random() * 1.6,
        color: i % 3 === 0 ? secondColor : color,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    if (bgSparks.length > 260) {
      bgSparks = bgSparks.slice(bgSparks.length - 260);
    }
  }

  // ---------- Foreground Click / Tap Firework Bursts ----------
  let clickSparks = [];
  let clickRings = [];

  function spawnTapBurst(x, y, isButton) {
    const primary = pickColor(true);
    const secondary = pickColor(false);
    const count = isButton ? 28 : 18;
    clickRings.push({
      x,
      y,
      r: 3,
      maxR: isButton ? 44 : 28,
      life: 1,
      color: primary
    });

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = (isButton ? 1.9 : 1.3) + Math.random() * (isButton ? 3.2 : 2.1);
      clickSparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        life: 1,
        decay: 0.02 + Math.random() * 0.014,
        size: 1.8 + Math.random() * 2,
        color: i % 2 === 0 ? primary : secondary
      });
    }
    if (clickSparks.length > 180) {
      clickSparks = clickSparks.slice(clickSparks.length - 180);
    }
  }

  document.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target;
      const isButton = !!(
        target &&
        target.closest &&
        target.closest('button, a, [role="button"], .btn, input[type="submit"]')
      );
      spawnTapBurst(e.clientX, e.clientY, isButton);
    },
    { passive: true }
  );

  // ---------- Main Animation Loop ----------
  function animate(now) {
    // 1) Background Layer (fade trails softly)
    bgCtx.clearRect(0, 0, W, H);

    // Draw Confetti
    for (const c of confetti) {
      c.y += c.vy;
      c.x += c.vx + Math.sin(now * 0.001 + c.angle) * 0.14;
      c.angle += c.spin;
      if (c.y > H + 12) {
        c.y = -10;
        c.x = Math.random() * W;
      }
      if (c.x > W + 12) c.x = -10;
      if (c.x < -12) c.x = W + 10;

      bgCtx.save();
      bgCtx.translate(c.x, c.y);
      bgCtx.rotate(c.angle);
      bgCtx.globalAlpha = c.alpha;
      bgCtx.fillStyle = c.color;
      bgCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      bgCtx.restore();
    }

    // Launch new sky rockets periodically
    if (now >= nextRocketAt) {
      launchRocket();
      // Occasionally launch a celebratory pair
      if (Math.random() < 0.35) {
        setTimeout(launchRocket, 320);
      }
      nextRocketAt = now + 2200 + Math.random() * 2400;
    }

    // Update & Draw Rockets
    const nextRockets = [];
    for (const r of rockets) {
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.06;

      // Glowing tail
      for (let i = 0; i < r.trail.length; i++) {
        const pt = r.trail[i];
        const t = (i + 1) / r.trail.length;
        bgCtx.save();
        bgCtx.globalAlpha = t * 0.55;
        bgCtx.fillStyle = r.color;
        bgCtx.beginPath();
        bgCtx.arc(pt.x, pt.y, 1.2 + t * 1.4, 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
      }

      if (r.y <= r.targetY || r.vy >= -0.8) {
        explodeSky(r.x, r.y, r.color);
      } else {
        nextRockets.push(r);
      }
    }
    rockets = nextRockets;

    // Update & Draw Sky Rings
    const nextBgRings = [];
    for (const ring of bgRings) {
      ring.r += (ring.maxR - ring.r) * 0.1;
      ring.life -= 0.032;
      if (ring.life > 0) {
        bgCtx.save();
        bgCtx.globalAlpha = ring.life * 0.32;
        bgCtx.strokeStyle = ring.color;
        bgCtx.lineWidth = 1.6;
        bgCtx.beginPath();
        bgCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        bgCtx.stroke();
        bgCtx.restore();
        nextBgRings.push(ring);
      }
    }
    bgRings = nextBgRings;

    // Update & Draw Sky Sparks
    const nextBgSparks = [];
    for (const s of bgSparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.034;
      s.vx *= 0.978;
      s.vy *= 0.978;
      s.life -= s.decay;
      if (s.life > 0) {
        const twinkle = 0.72 + Math.sin(now * 0.018 + s.twinkle) * 0.28;
        bgCtx.save();
        bgCtx.globalAlpha = s.life * 0.8 * twinkle;
        bgCtx.fillStyle = s.color;
        bgCtx.beginPath();
        bgCtx.arc(s.x, s.y, s.size * Math.max(0.45, s.life), 0, Math.PI * 2);
        bgCtx.fill();
        bgCtx.restore();
        nextBgSparks.push(s);
      }
    }
    bgSparks = nextBgSparks;

    // 2) Foreground Click / Tap Layer
    clickCtx.clearRect(0, 0, W, H);

    const nextClickRings = [];
    for (const ring of clickRings) {
      ring.r += (ring.maxR - ring.r) * 0.16;
      ring.life -= 0.045;
      if (ring.life > 0) {
        clickCtx.save();
        clickCtx.globalAlpha = ring.life * 0.65;
        clickCtx.strokeStyle = ring.color;
        clickCtx.lineWidth = 2;
        clickCtx.beginPath();
        clickCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        clickCtx.stroke();
        clickCtx.restore();
        nextClickRings.push(ring);
      }
    }
    clickRings = nextClickRings;

    const nextClickSparks = [];
    for (const s of clickSparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.07;
      s.vx *= 0.955;
      s.vy *= 0.955;
      s.life -= s.decay;
      if (s.life > 0) {
        clickCtx.save();
        clickCtx.globalAlpha = s.life;
        clickCtx.fillStyle = s.color;
        clickCtx.beginPath();
        clickCtx.arc(s.x, s.y, s.size * Math.max(0.4, s.life), 0, Math.PI * 2);
        clickCtx.fill();
        clickCtx.restore();
        nextClickSparks.push(s);
      }
    }
    clickSparks = nextClickSparks;

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // ---------- 3) 2027 Countdown Badge (Myanmar Time UTC+6:30) ----------
  const targetMs = new Date('2027-01-01T00:00:00+06:30').getTime();

  const badge = document.createElement('div');
  badge.id = 'ny-countdown-badge';
  badge.title = 'Tap to minimize / expand';
  badge.innerHTML = '<span>🎆</span><span class="ny-text-wrap"><span id="ny-cd-label">2027 အထိ</span> <span id="ny-cd-time" class="ny-time">--</span></span>';
  badge.addEventListener('click', (e) => {
    e.stopPropagation();
    badge.classList.toggle('is-mini');
  });
  document.body.appendChild(badge);

  function pad(n) {
    return String(Math.floor(n)).padStart(2, '0');
  }

  function updateCountdown() {
    const labelEl = document.getElementById('ny-cd-label');
    const timeEl = document.getElementById('ny-cd-time');
    if (!labelEl || !timeEl) return;

    const diff = targetMs - Date.now();
    if (diff <= 0) {
      labelEl.textContent = 'Happy New Year';
      timeEl.textContent = '2027 💖';
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    labelEl.textContent = '2027 အထိ';
    timeEl.textContent = days > 0
      ? `${days}ရက် ${pad(hours)}:${pad(mins)}:${pad(secs)}`
      : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
