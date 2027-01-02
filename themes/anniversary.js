/* =========================================================
   Her' World — Anniversary Day FX (Rose Gold & Soft Champagne)
   File: themes/anniversary.js
   - Live Dual Timezone Clock: Japan (JST) & Myanmar (MMT) — 12h AM/PM
   - No Countdown
   - Falling soft rose petals + golden/blush heart & circle bokeh
   - Tap anywhere -> burst of hearts (❤️) & rose petals
   - Double-tap anywhere -> big Heart-shaped (❤️) sparkle burst!
   - Lightweight & touch-safe (pointer-events: none canvas)
   ========================================================= */
(function () {
  if (window.__herWorldAnniversaryLoaded) return;
  window.__herWorldAnniversaryLoaded = true;

  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  const CHAMPAGNE = '#f5d08a';
  const BLUSH = '#f9a8d4';
  const PEARL = '#fff5f8';
  const ROSE_PETAL_COLORS = [
    'rgba(249, 168, 212, 0.80)', // Blush Rose
    'rgba(244, 114, 182, 0.68)', // Soft Pink Rose
    'rgba(255, 228, 238, 0.74)', // Soft Pearl Pink
    'rgba(245, 208, 138, 0.64)'  // Champagne Gold Petal
  ];
  const BOKEH_COLORS = [
    'rgba(245, 208, 138, ',
    'rgba(249, 168, 212, ',
    'rgba(255, 245, 248, '
  ];
  const HEART_PALETTE = [
    '#f9a8d4',
    '#f472b6',
    '#f5d08a',
    '#fff5f8',
    '#fb7185'
  ];

  const REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Inject Clock Pill Style (matches newyear.js #ny27-clock-pill) ----------
  const style = document.createElement('style');
  style.textContent = `
    #ani-clock-pill {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 9991;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 5px 13px;
      border-radius: 999px;
      background: rgba(34, 15, 34, 0.80);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(245, 208, 138, 0.38);
      font-size: 11px;
      color: #fff5f8;
      white-space: nowrap;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4), 0 0 16px rgba(249, 168, 212, 0.16);
      font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
      pointer-events: none;
    }
    .ani-clk {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-variant-numeric: tabular-nums;
      color: #fff5f8;
      font-weight: 600;
    }
    .ani-clk span {
      color: #f5d08a;
      font-weight: 700;
    }
    .ani-sep {
      width: 1px;
      height: 11px;
      background: rgba(249, 168, 212, 0.35);
    }
  `;
  document.head.appendChild(style);

  // ---------- Live Dual-Timezone Clock (12h AM/PM, No Countdown) ----------
  function fmtTime(tz) {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(new Date());
  }

  function init() {
    // 1. Candlelight ambient glow behind content
    if (!document.getElementById('ani-candle-glow')) {
      const glow = document.createElement('div');
      glow.id = 'ani-candle-glow';
      document.body.prepend(glow);
    }

    // 2. Dual-TZ Clock Pill at top center
    let pill = document.getElementById('ani-clock-pill');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'ani-clock-pill';
      pill.innerHTML = `
        <span class="ani-clk">🇯🇵 <span id="ani-time-jp">--:--</span></span>
        <span class="ani-sep"></span>
        <span class="ani-clk">🇲🇲 <span id="ani-time-mm">--:--</span></span>
      `;
      document.body.appendChild(pill);
    }
    const jpEl = document.getElementById('ani-time-jp');
    const mmEl = document.getElementById('ani-time-mm');
    function updateClocks() {
      if (jpEl) jpEl.textContent = fmtTime('Asia/Tokyo');
      if (mmEl) mmEl.textContent = fmtTime('Asia/Yangon');
    }
    updateClocks();
    setInterval(updateClocks, 15000);

    // 3. Background Canvas: Falling Rose Petals & Floating Heart/Circle Bokeh
    const bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'ani-fx-canvas';
    bgCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
    document.body.prepend(bgCanvas);
    const bgCtx = bgCanvas.getContext('2d');

    // 4. Foreground Canvas: Tap & Double-Tap Heart/Petal Bursts
    const clickCanvas = document.createElement('canvas');
    clickCanvas.id = 'ani-click-fx';
    clickCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998';
    document.body.appendChild(clickCanvas);
    const clickCtx = clickCanvas.getContext('2d');

    let W = 0, H = 0;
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
    window.addEventListener('resize', resize, { passive: true });

    const isMobile = W < 640;
    const PETAL_COUNT = REDUCED_MOTION ? 10 : isMobile ? 22 : 34;
    const BOKEH_COUNT = REDUCED_MOTION ? 12 : isMobile ? 24 : 38;

    const petals = [];
    const bokehs = [];
    let clickSparks = [];
    let clickRings = [];

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function createPetal(initialSpread) {
      return {
        x: rand(-20, W + 20),
        y: initialSpread ? rand(-H, H) : rand(-60, -15),
        size: rand(7, 15),
        vy: rand(0.35, 0.92),
        vx: rand(-0.22, 0.34),
        swayAmp: rand(0.35, 1.15),
        swaySpeed: rand(0.008, 0.022),
        swayPhase: rand(0, Math.PI * 2),
        angle: rand(0, Math.PI * 2),
        spin: rand(-0.018, 0.018),
        tilt: rand(0.45, 1.0),
        tiltSpeed: rand(0.01, 0.026),
        color: ROSE_PETAL_COLORS[Math.floor(Math.random() * ROSE_PETAL_COLORS.length)]
      };
    }

    function createBokeh(initialSpread) {
      const isHeart = Math.random() < 0.3;
      return {
        x: rand(0, W),
        y: initialSpread ? rand(0, H) : H + rand(10, 40),
        radius: isHeart ? rand(5, 11) : rand(2, 6.5),
        vy: rand(-0.18, -0.46),
        vx: rand(-0.12, 0.12),
        alphaBase: rand(0.18, 0.52),
        twinklePhase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(0.015, 0.04),
        isHeart,
        colorPrefix: BOKEH_COLORS[Math.floor(Math.random() * BOKEH_COLORS.length)]
      };
    }

    for (let i = 0; i < PETAL_COUNT; i++) petals.push(createPetal(true));
    for (let i = 0; i < BOKEH_COUNT; i++) bokehs.push(createBokeh(true));

    function drawHeart(ctx, size) {
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.15, 0, size);
      ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.15, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
      ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      ctx.closePath();
    }

    function drawPetal(ctx, size, tilt) {
      const w = size * 0.62 * Math.max(0.32, Math.abs(Math.cos(tilt)));
      const h = size;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.5);
      ctx.bezierCurveTo(w, -h * 0.35, w * 1.1, h * 0.35, 0, h * 0.5);
      ctx.bezierCurveTo(-w * 1.1, h * 0.35, -w, -h * 0.35, 0, -h * 0.5);
      ctx.closePath();
    }

    // Single tap: cute burst of hearts, rose petals & champagne sparkles
    function spawnTapBurst(x, y) {
      const count = REDUCED_MOTION ? 8 : 16;
      clickRings.push({ x, y, r: 5, maxR: 52, life: 0.6, color: Math.random() < 0.5 ? CHAMPAGNE : BLUSH });
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
        const speed = rand(1.2, 3.6);
        const roll = Math.random();
        const type = roll < 0.48 ? 'heart' : roll < 0.82 ? 'petal' : 'spark';
        clickSparks.push({
          type, x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.5, 1.4),
          gravity: type === 'spark' ? 0.03 : 0.042,
          drag: 0.98,
          size: type === 'heart' ? rand(9, 16) : type === 'petal' ? rand(8, 14) : rand(2, 4),
          life: 1,
          decay: rand(0.015, 0.025),
          angle: rand(0, Math.PI * 2),
          spin: rand(-0.07, 0.07),
          tilt: rand(0, Math.PI),
          color: type === 'heart'
            ? HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)]
            : type === 'petal'
            ? ROSE_PETAL_COLORS[Math.floor(Math.random() * ROSE_PETAL_COLORS.length)]
            : Math.random() < 0.6 ? CHAMPAGNE : PEARL
        });
      }
      if (clickSparks.length > 360) clickSparks = clickSparks.slice(clickSparks.length - 360);
    }

    // Double-tap: romantic big parametric Heart burst
    function spawnHeartBurst(x, y) {
      const count = 44;
      const scale = 0.26 + Math.random() * 0.07;
      clickRings.push({ x, y, r: 4, maxR: 76, life: 0.85, color: BLUSH });
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const jitter = 0.92 + Math.random() * 0.16;
        clickSparks.push({
          type: 'spark',
          x, y,
          vx: hx * scale * jitter,
          vy: hy * scale * jitter,
          gravity: 0.018,
          drag: 0.965,
          size: rand(2.3, 3.8),
          life: 1,
          decay: rand(0.012, 0.018),
          angle: 0,
          spin: 0,
          tilt: 0,
          color: HEART_PALETTE[i % HEART_PALETTE.length]
        });
      }
      if (clickSparks.length > 420) clickSparks = clickSparks.slice(clickSparks.length - 420);
      if (navigator.vibrate) navigator.vibrate([25, 30, 40]);
    }

    let lastTapAt = 0, lastTapX = 0, lastTapY = 0;
    document.addEventListener('pointerdown', (e) => {
      const nowMs = Date.now();
      const dist = Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY);
      if (nowMs - lastTapAt < 320 && dist < 44) {
        spawnHeartBurst(e.clientX, e.clientY);
        lastTapAt = 0;
        return;
      }
      lastTapAt = nowMs;
      lastTapX = e.clientX;
      lastTapY = e.clientY;
      spawnTapBurst(e.clientX, e.clientY);
    }, { passive: true });

    let lastTime = performance.now();
    function tick(now) {
      const dt = Math.min((now - lastTime) / 16.67, 2.2);
      lastTime = now;

      // Background canvas
      bgCtx.clearRect(0, 0, W, H);

      for (let i = 0; i < bokehs.length; i++) {
        const b = bokehs[i];
        b.y += b.vy * dt;
        b.x += b.vx * dt;
        b.twinklePhase += b.twinkleSpeed * dt;
        if (b.y < -30) { bokehs[i] = createBokeh(false); continue; }
        if (b.x < -30) b.x = W + 25;
        if (b.x > W + 30) b.x = -25;

        const twinkle = 0.55 + 0.45 * Math.sin(b.twinklePhase);
        const alpha = b.alphaBase * twinkle;

        bgCtx.save();
        bgCtx.translate(b.x, b.y);
        if (b.isHeart) {
          bgCtx.fillStyle = b.colorPrefix + alpha.toFixed(3) + ')';
          bgCtx.shadowColor = b.colorPrefix + (alpha * 0.85).toFixed(3) + ')';
          bgCtx.shadowBlur = 10;
          drawHeart(bgCtx, b.radius);
          bgCtx.fill();
        } else {
          const grad = bgCtx.createRadialGradient(0, 0, 0, 0, 0, b.radius * 2.2);
          grad.addColorStop(0, b.colorPrefix + alpha.toFixed(3) + ')');
          grad.addColorStop(0.5, b.colorPrefix + (alpha * 0.35).toFixed(3) + ')');
          grad.addColorStop(1, b.colorPrefix + '0)');
          bgCtx.fillStyle = grad;
          bgCtx.beginPath();
          bgCtx.arc(0, 0, b.radius * 2.2, 0, Math.PI * 2);
          bgCtx.fill();
        }
        bgCtx.restore();
      }

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
        p.tilt += p.tiltSpeed * dt;
        if (p.y > H + 30 || p.x < -50 || p.x > W + 50) { petals[i] = createPetal(false); continue; }

        bgCtx.save();
        bgCtx.translate(p.x, p.y);
        bgCtx.rotate(p.angle);
        bgCtx.fillStyle = p.color;
        bgCtx.shadowColor = 'rgba(249, 168, 212, 0.28)';
        bgCtx.shadowBlur = 6;
        drawPetal(bgCtx, p.size, p.tilt);
        bgCtx.fill();
        bgCtx.restore();
      }

      // Foreground canvas (tap & double-tap bursts)
      clickCtx.clearRect(0, 0, W, H);

      const nextRings = [];
      for (const ring of clickRings) {
        ring.r += (ring.maxR - ring.r) * 0.14 * dt;
        ring.life -= 0.036 * dt;
        if (ring.life > 0) {
          clickCtx.save();
          clickCtx.globalAlpha = ring.life;
          clickCtx.strokeStyle = ring.color;
          clickCtx.lineWidth = 1.8;
          clickCtx.beginPath();
          clickCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          clickCtx.stroke();
          clickCtx.restore();
          nextRings.push(ring);
        }
      }
      clickRings = nextRings;

      const nextSparks = [];
      for (const s of clickSparks) {
        s.vx *= Math.pow(s.drag, dt);
        s.vy = s.vy * Math.pow(s.drag, dt) + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.angle += s.spin * dt;
        s.tilt += 0.05 * dt;
        s.life -= s.decay * dt;
        if (s.life > 0) {
          clickCtx.save();
          clickCtx.globalAlpha = Math.max(0, s.life);
          clickCtx.translate(s.x, s.y);
          clickCtx.rotate(s.angle);
          clickCtx.fillStyle = s.color;
          if (s.type === 'heart') {
            clickCtx.shadowColor = s.color;
            clickCtx.shadowBlur = 8;
            clickCtx.translate(0, -s.size * 0.45);
            drawHeart(clickCtx, s.size);
            clickCtx.fill();
          } else if (s.type === 'petal') {
            drawPetal(clickCtx, s.size, s.tilt);
            clickCtx.fill();
          } else {
            clickCtx.shadowColor = s.color;
            clickCtx.shadowBlur = 7;
            clickCtx.beginPath();
            clickCtx.arc(0, 0, s.size * Math.max(0.4, s.life), 0, Math.PI * 2);
            clickCtx.fill();
          }
          clickCtx.restore();
          nextSparks.push(s);
        }
      }
      clickSparks = nextSparks;

      if (!document.hidden) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => requestAnimationFrame(tick), 250);
      }
    }

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
