/* =========================================================
   Her' World — Anniversary Theme FX
   File: themes/anniversary.js
   - Rose Gold & Soft Champagne candlelit ambience
   - Live Dual Timezone Clock: Japan (JST) & Myanmar (MMT) in 12h AM/PM
   - Falling soft rose petals + golden heart/circle bokeh
   - Tap/click anywhere -> bursts of hearts (❤️) & rose petals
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
    'rgba(249, 168, 212, 0.78)',
    'rgba(244, 114, 182, 0.68)',
    'rgba(255, 228, 238, 0.72)',
    'rgba(245, 208, 138, 0.62)'
  ];
  const BOKEH_COLORS = [
    'rgba(245, 208, 138, ',
    'rgba(249, 168, 212, ',
    'rgba(255, 245, 248, '
  ];
  const BURST_HEART_COLORS = [
    '#f9a8d4',
    '#f472b6',
    '#f5d08a',
    '#fff5f8',
    '#fb7185'
  ];

  const REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const jpFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
  const mmFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Yangon',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  function createDualClockPill() {
    let pill = document.querySelector('.ani-badge-pill');
    if (!pill) {
      pill = document.createElement('div');
      pill.className = 'ani-badge-pill';
      pill.innerHTML =
        '<span class="ani-dot"></span>' +
        '<span class="ani-tz-item">🇯🇵 <span class="ani-tz-time" id="ani-time-jp">--:--</span></span>' +
        '<span class="ani-tz-sep">•</span>' +
        '<span class="ani-tz-item">🇲🇲 <span class="ani-tz-time" id="ani-time-mm">--:--</span></span>';
      document.body.appendChild(pill);
    }

    const jpEl = document.getElementById('ani-time-jp');
    const mmEl = document.getElementById('ani-time-mm');

    function updateClocks() {
      const now = new Date();
      if (jpEl) jpEl.textContent = jpFormatter.format(now);
      if (mmEl) mmEl.textContent = mmFormatter.format(now);
    }

    updateClocks();
    setInterval(updateClocks, 15000);
  }

  function init() {
    if (!document.getElementById('ani-candle-glow')) {
      const glow = document.createElement('div');
      glow.id = 'ani-candle-glow';
      document.body.prepend(glow);
    }

    createDualClockPill();

    let canvas = document.getElementById('ani-fx-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ani-fx-canvas';
      document.body.prepend(canvas);
    }
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * DPR);
      canvas.height = Math.floor(height * DPR);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const isMobile = width < 640;
    const PETAL_COUNT = REDUCED_MOTION ? 10 : isMobile ? 22 : 34;
    const BOKEH_COUNT = REDUCED_MOTION ? 12 : isMobile ? 24 : 38;

    const petals = [];
    const bokehs = [];
    const bursts = [];

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function createPetal(initialSpread) {
      const size = rand(7, 15);
      return {
        x: rand(-20, width + 20),
        y: initialSpread ? rand(-height, height) : rand(-60, -15),
        size,
        vy: rand(0.35, 0.95),
        vx: rand(-0.25, 0.35),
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
      const isHeart = Math.random() < 0.28;
      return {
        x: rand(0, width),
        y: initialSpread ? rand(0, height) : height + rand(10, 40),
        radius: isHeart ? rand(5, 11) : rand(2, 6.5),
        vy: rand(-0.18, -0.48),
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

    function drawHeart(size) {
      ctx.beginPath();
      const topCurveHeight = size * 0.3;
      ctx.moveTo(0, topCurveHeight);
      ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      ctx.bezierCurveTo(
        -size / 2,
        (size + topCurveHeight) / 2,
        0,
        (size + topCurveHeight) / 1.15,
        0,
        size
      );
      ctx.bezierCurveTo(
        0,
        (size + topCurveHeight) / 1.15,
        size / 2,
        (size + topCurveHeight) / 2,
        size / 2,
        topCurveHeight
      );
      ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      ctx.closePath();
    }

    function drawPetal(size, tilt) {
      const w = size * 0.62 * Math.max(0.32, Math.abs(Math.cos(tilt)));
      const h = size;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.5);
      ctx.bezierCurveTo(w, -h * 0.35, w * 1.1, h * 0.35, 0, h * 0.5);
      ctx.bezierCurveTo(-w * 1.1, h * 0.35, -w, -h * 0.35, 0, -h * 0.5);
      ctx.closePath();
    }

    function spawnBurst(x, y) {
      const count = REDUCED_MOTION ? 8 : 16;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + rand(-0.25, 0.25);
        const speed = rand(1.1, 3.6);
        const roll = Math.random();
        const type = roll < 0.48 ? 'heart' : roll < 0.82 ? 'petal' : 'spark';

        bursts.push({
          type,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.6, 1.5),
          gravity: type === 'spark' ? 0.03 : 0.045,
          drag: 0.982,
          size: type === 'heart' ? rand(9, 17) : type === 'petal' ? rand(8, 14) : rand(2, 4.2),
          alpha: 1,
          decay: rand(0.014, 0.024),
          angle: rand(0, Math.PI * 2),
          spin: rand(-0.08, 0.08),
          tilt: rand(0, Math.PI),
          color:
            type === 'heart'
              ? BURST_HEART_COLORS[Math.floor(Math.random() * BURST_HEART_COLORS.length)]
              : type === 'petal'
              ? ROSE_PETAL_COLORS[Math.floor(Math.random() * ROSE_PETAL_COLORS.length)]
              : Math.random() < 0.6
              ? CHAMPAGNE
              : PEARL
        });
      }

      bursts.push({
        type: 'ring',
        x,
        y,
        radius: 6,
        maxRadius: 56,
        alpha: 0.55,
        decay: 0.028,
        color: Math.random() < 0.5 ? CHAMPAGNE : BLUSH
      });
    }

    function handlePointer(e) {
      if (e.touches && e.touches.length > 0) {
        const t = e.touches[0];
        spawnBurst(t.clientX, t.clientY);
      } else if (typeof e.clientX === 'number') {
        spawnBurst(e.clientX, e.clientY);
      }
    }
    window.addEventListener('pointerdown', handlePointer, { passive: true });

    let lastTime = performance.now();

    function tick(now) {
      const dt = Math.min((now - lastTime) / 16.67, 2.2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < bokehs.length; i++) {
        const b = bokehs[i];
        b.y += b.vy * dt;
        b.x += b.vx * dt;
        b.twinklePhase += b.twinkleSpeed * dt;

        if (b.y < -30) {
          bokehs[i] = createBokeh(false);
          continue;
        }
        if (b.x < -30) b.x = width + 25;
        if (b.x > width + 30) b.x = -25;

        const twinkle = 0.55 + 0.45 * Math.sin(b.twinklePhase);
        const alpha = b.alphaBase * twinkle;

        ctx.save();
        ctx.translate(b.x, b.y);
        if (b.isHeart) {
          ctx.fillStyle = b.colorPrefix + alpha.toFixed(3) + ')';
          ctx.shadowColor = b.colorPrefix + (alpha * 0.85).toFixed(3) + ')';
          ctx.shadowBlur = 10;
          drawHeart(b.radius);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, b.radius * 2.2);
          grad.addColorStop(0, b.colorPrefix + alpha.toFixed(3) + ')');
          grad.addColorStop(0.5, b.colorPrefix + (alpha * 0.35).toFixed(3) + ')');
          grad.addColorStop(1, b.colorPrefix + '0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, b.radius * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.y > height + 30 || p.x < -50 || p.x > width + 50) {
          petals[i] = createPetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.shadowColor = 'rgba(249, 168, 212, 0.28)';
        ctx.shadowBlur = 6;
        drawPetal(p.size, p.tilt);
        ctx.fill();
        ctx.restore();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const s = bursts[i];
        s.alpha -= s.decay * dt;
        if (s.alpha <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        if (s.type === 'ring') {
          s.radius += (s.maxRadius - s.radius) * 0.12 * dt;
          ctx.save();
          ctx.globalAlpha = Math.max(0, s.alpha);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          continue;
        }

        s.vx *= Math.pow(s.drag, dt);
        s.vy = s.vy * Math.pow(s.drag, dt) + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.angle += s.spin * dt;
        s.tilt += 0.05 * dt;

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.fillStyle = s.color;

        if (s.type === 'heart') {
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 8;
          ctx.translate(0, -s.size * 0.45);
          drawHeart(s.size);
          ctx.fill();
        } else if (s.type === 'petal') {
          drawPetal(s.size, s.tilt);
          ctx.fill();
        } else {
          ctx.shadowColor = CHAMPAGNE;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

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
