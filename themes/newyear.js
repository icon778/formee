/* =========================================================
   Her' World — New Year 2027 Effects
   File: themes/newyear.js
   - Gold Confetti & Soft Fireworks Canvas
   - Floating 2027 Countdown Badge (Myanmar Time UTC+6:30)
   ========================================================= */
(function () {
  if (window.__herWorldNewYearLoaded) return;
  window.__herWorldNewYearLoaded = true;

  // ---------- 1) Canvas: Gold Confetti + Soft Fireworks ----------
  const canvas = document.createElement('canvas');
  canvas.id = 'ny-fx-canvas';
  canvas.style.cssText = [
    'position: fixed',
    'inset: 0',
    'width: 100%',
    'height: 100%',
    'pointer-events: none',
    'z-index: 4'
  ].join(';');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const palette = ['#ffe694', '#f5c542', '#fde8b8', '#f4b6a0', '#ff85c0', '#ffffff'];

  // Gold Confetti / Sparkles
  const confetti = Array.from({ length: 34 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    w: Math.random() * 5 + 2.5,
    h: Math.random() * 3 + 1.5,
    vy: Math.random() * 0.75 + 0.35,
    vx: (Math.random() - 0.5) * 0.45,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.05,
    color: palette[Math.floor(Math.random() * palette.length)],
    alpha: Math.random() * 0.5 + 0.35
  }));

  // Fireworks Particles
  let sparks = [];
  let nextBurstAt = performance.now() + 900;

  function spawnFirework() {
    const cx = W * (0.16 + Math.random() * 0.68);
    const cy = H * (0.12 + Math.random() * 0.36);
    const color = palette[Math.floor(Math.random() * (palette.length - 1))];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const spd = 1.2 + Math.random() * 2.2;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
        size: 1.5 + Math.random() * 1.4,
        color
      });
    }
  }

  function animate(now) {
    ctx.clearRect(0, 0, W, H);

    // Draw Confetti
    for (const c of confetti) {
      c.y += c.vy;
      c.x += c.vx + Math.sin(now * 0.001 + c.angle) * 0.15;
      c.angle += c.spin;
      if (c.y > H + 12) {
        c.y = -10;
        c.x = Math.random() * W;
      }
      if (c.x > W + 12) c.x = -10;
      if (c.x < -12) c.x = W + 10;

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    // Periodically trigger gentle firework bursts
    if (now >= nextBurstAt) {
      spawnFirework();
      nextBurstAt = now + 2400 + Math.random() * 2600;
    }

    // Draw Fireworks
    const alive = [];
    for (const s of sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.032; // soft gravity
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.life -= s.decay;
      if (s.life > 0) {
        ctx.save();
        ctx.globalAlpha = s.life * 0.9;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        alive.push(s);
      }
    }
    sparks = alive;

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // ---------- 2) 2027 Countdown Badge (Myanmar Time UTC+6:30) ----------
  const targetMs = new Date('2027-01-01T00:00:00+06:30').getTime();

  const badge = document.createElement('div');
  badge.id = 'ny-countdown-badge';
  badge.title = 'Tap to minimize / expand';
  badge.innerHTML = '<span>🎆</span><span class="ny-text-wrap"><span id="ny-cd-label">2027 အထိ</span> <span id="ny-cd-time" class="ny-time">--</span></span>';
  badge.addEventListener('click', () => {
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
