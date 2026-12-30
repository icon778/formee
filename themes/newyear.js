/* =========================================================
   Her' World — New Year 2027 Fireworks & Dual-TZ Celebration
   File: themes/newyear.js
   - Atmospheric launching sky rockets + gold confetti
   - Interactive firework burst on button/screen tap or click
   - Dual Timezone Countdown: Japan (JST UTC+9) & Myanmar (MMT UTC+6:30)
   - Final 5m Dramatic Mode (05:00 -> 10..9..8.. + vibrate + midnight barrage)
   - 2026 "One Word" Story Capsule + 2027 Sky Lantern wish release
   - Test mode: add ?test=ny to URL to preview final 18s countdown
   ========================================================= */
(function () {
  if (window.__herWorldNewYearLoaded) return;
  window.__herWorldNewYearLoaded = true;

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const PALETTE = ['#ffe694', '#f5c542', '#fde8b8', '#f4b6a0', '#ff85c0', '#7dd3fc', '#ffffff'];

  const ZONES = [
    {
      id: 'jp',
      badgeLabel: '🇯🇵 JP 2027 အထိ',
      label: '🇯🇵 Japan',
      targetUtcMs: Date.UTC(2026, 11, 31, 15, 0, 0), // 2027-01-01 00:00 JST
      notiBody: 'ဂျပန်မှာ နှစ်သစ်ကူးဖို့ ၅ မိနစ်ပဲ လိုတော့တယ်! အတူ countdown လုပ်ကြမယ် 🇯🇵✨',
      heading: 'Happy New Year 2027 🇯🇵',
      sub: 'ဂျပန်စံတော်ချိန် နှစ်သစ်ကူးပါပြီ! ခဏနေ မြန်မာနှစ်သစ်ကူး ဆက်စောင့်ကြမယ်နော် 💖'
    },
    {
      id: 'mm',
      badgeLabel: '🇲🇲 MM 2027 အထိ',
      label: '🇲🇲 Myanmar',
      targetUtcMs: Date.UTC(2026, 11, 31, 17, 30, 0), // 2027-01-01 00:00 MMT
      notiBody: 'မြန်မာမှာ နှစ်သစ်ကူးဖို့ ၅ မိနစ်ပဲ လိုတော့တယ်! အခုချက်ချင်း ဝင်ကြမယ် 🇲🇲💖',
      heading: 'Happy New Year 2027 🇲🇲',
      sub: 'နှစ်သစ်မှာ မင်းအတွက် ပျော်ရွှင်မှုတွေနဲ့ နွေးထွေးမှုတွေ အပြည့်ရှိပါစေနော် 💖'
    }
  ];

  const CAPSULE_CARDS = [
    {
      tag: '2026 • FAVORITE MEMORY',
      title: 'အမှတ်ရဆုံး အချိန်',
      body: 'ဒီတစ်နှစ်တာလုံးထဲ မင်းနဲ့အတူ ဖြတ်သန်းခဲ့ရတဲ့ အေးချမ်းတဲ့ ညနေခင်းတွေနဲ့ ရယ်မောသံတွေက အဖိုးအတန်ဆုံးပါပဲ။'
    },
    {
      tag: '2026 • GRATITUDE',
      title: 'ကျေးဇူးတင်စရာ',
      body: 'အဝေးမှာရှိနေပေမယ့် အချိန်တိုင်း နားလည်ပေးပြီး အနားမှာ အမြဲရှိနေပေးလို့ ကျေးဇူးအများကြီးတင်ပါတယ်နော်။'
    },
    {
      tag: '2026 • ONE WORD',
      title: '“နွေးထွေးမှု”',
      body: '၂၀၂၆ ကို စကားလုံးတစ်လုံးတည်းနဲ့ ဖော်ပြရရင် မင်းရှိနေလို့ ရခဲ့တဲ့ နွေးထွေးမှုပါပဲ။'
    },
    {
      tag: '2027 • TOGETHER',
      title: 'နှစ်သစ်ဆုတောင်း',
      body: '၂၀၂၇ မှာလည်း ကလောလို အေးမြသာယာတဲ့ နေ့ရက်တွေ အများကြီး အတူဖြတ်သန်းကြမယ်နော် ✨'
    }
  ];

  const TEST_MODE = new URLSearchParams(location.search).get('test') === 'ny';
  const testStartMs = Date.now();
  const TEST_DURATION_MS = 18 * 1000;
  let celebrationBoostUntil = 0;

  // ---------- Inject Extra Styles (Dramatic, Capsule, Lantern, Dual Clocks) ----------
  const style = document.createElement('style');
  style.textContent = `
    #ny27-clock-pill {
      position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 9991;
      display: flex; align-items: center; gap: 10px; padding: 5px 12px; border-radius: 999px;
      background: rgba(24,10,22,0.78); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255,214,234,0.3); font-size: 11px; color: #fdeef5; white-space: nowrap;
      box-shadow: 0 8px 24px rgba(0,0,0,0.4); font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
    }
    .ny27-clk { display: inline-flex; align-items: center; gap: 4px; font-variant-numeric: tabular-nums; opacity: 0.8; }
    .ny27-clk.active { opacity: 1; color: #fde68a; font-weight: 700; }
    .ny27-sep { width: 1px; height: 11px; background: rgba(255,255,255,0.22); }

    #ny27-dock { position: fixed; right: 14px; bottom: 84px; z-index: 9990; display: flex; flex-direction: column; gap: 8px; }
    .ny27-fab {
      width: 46px; height: 46px; border-radius: 999px; border: 1px solid rgba(255,214,234,0.45);
      background: rgba(34,12,28,0.82); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      color: #ffe4f1; font-size: 20px; display: flex; align-items: center; justify-content: center;
      box-shadow: 0 8px 24px rgba(0,0,0,0.45); cursor: pointer; transition: transform 0.2s ease;
    }
    .ny27-fab:active { transform: scale(0.92); }

    #ny27-lantern-layer { position: fixed; inset: 0; pointer-events: none; z-index: 9992; overflow: hidden; }
    .ny27-lantern {
      position: fixed; bottom: -110px; width: 58px; display: flex; flex-direction: column; align-items: center;
      animation: ny27Float 13s linear forwards;
    }
    .ny27-lantern-body {
      width: 46px; height: 60px; border-radius: 16px 16px 10px 10px;
      background: radial-gradient(circle at 50% 68%, #fff6c2 0%, #ffb347 45%, #d95d24 100%);
      box-shadow: 0 0 26px rgba(255,180,71,0.82), inset 0 -6px 12px rgba(255,255,255,0.65);
    }
    .ny27-lantern-msg {
      margin-top: 6px; font-size: 10px; max-width: 112px; text-align: center;
      color: #ffecc4; text-shadow: 0 2px 6px rgba(0,0,0,0.85); white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis;
    }
    @keyframes ny27Float {
      0% { transform: translate(0, 0) scale(0.85); opacity: 0; }
      10% { opacity: 1; }
      50% { transform: translate(18px, -55vh) scale(0.96); }
      100% { transform: translate(-14px, -118vh) scale(0.62); opacity: 0; }
    }

    #ny27-dramatic {
      position: fixed; inset: 0; z-index: 9993; display: none;
      align-items: center; justify-content: center; flex-direction: column;
      background: radial-gradient(circle at center, rgba(16,6,14,0.62), rgba(5,2,8,0.88));
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      text-align: center; padding: 20px; pointer-events: none;
      font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
    }
    #ny27-dramatic.show { display: flex; }
    #ny27-dramatic-label { font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase; color: #ffd1e6; margin-bottom: 10px; }
    #ny27-dramatic-num {
      font-size: clamp(72px, 24vw, 156px); font-weight: 800; line-height: 1;
      background: linear-gradient(180deg, #fff8d6 0%, #ff9ec9 55%, #ff4fa3 100%);
      -webkit-background-clip: text; background-clip: text; color: transparent;
      filter: drop-shadow(0 0 28px rgba(255,105,180,0.62));
      transition: transform 0.2s cubic-bezier(0.22,1,0.36,1);
    }
    #ny27-dramatic-num.pulse { transform: scale(1.16); }

    #ny27-celebrate {
      position: fixed; inset: 0; z-index: 9995; display: none;
      align-items: center; justify-content: center; flex-direction: column;
      background: radial-gradient(circle at center, rgba(30,8,24,0.48), rgba(8,2,10,0.74));
      text-align: center; padding: 24px; color: #fdeef5;
      font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
    }
    #ny27-celebrate.show { display: flex; }
    #ny27-celebrate h1 {
      font-size: clamp(30px, 8.5vw, 52px); font-weight: 800; margin: 0 0 10px;
      background: linear-gradient(135deg, #fff6c2, #ff99c8, #fbbf24);
      -webkit-background-clip: text; background-clip: text; color: transparent;
      filter: drop-shadow(0 0 24px rgba(255,180,100,0.55));
    }

    .ny27-modal {
      position: fixed; inset: 0; z-index: 9996; display: none;
      align-items: center; justify-content: center; padding: 18px; color: #fdeef5;
      background: rgba(10,4,10,0.8); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
    }
    .ny27-modal.show { display: flex; }
    .ny27-card {
      width: 100%; max-width: 360px; border-radius: 26px; padding: 20px;
      background: linear-gradient(160deg, rgba(58,20,46,0.94), rgba(22,8,18,0.96));
      border: 1px solid rgba(255,204,228,0.34); box-shadow: 0 24px 60px rgba(0,0,0,0.65); position: relative;
    }
    .ny27-bars { display: flex; gap: 5px; margin-bottom: 18px; }
    .ny27-bar { flex: 1; height: 3px; border-radius: 99px; background: rgba(255,255,255,0.2); }
    .ny27-bar.done { background: #ff99c8; }
    .ny27-bar.active { background: #ffe4b5; }
    .ny27-btn {
      padding: 10px 18px; border-radius: 999px; border: none; font-weight: 700; font-size: 13px;
      background: linear-gradient(135deg, #ff7bb8, #f59e0b); color: #1b0b15; cursor: pointer;
    }
    .ny27-close {
      position: absolute; top: 14px; right: 14px; width: 30px; height: 30px;
      border-radius: 999px; border: 1px solid rgba(255,255,255,0.25);
      background: rgba(0,0,0,0.25); color: #fff; cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  // ---------- Canvas 1: Background Sky Rockets + Gold Confetti ----------
  const bgCanvas = document.createElement('canvas');
  bgCanvas.id = 'ny-fx-canvas';
  bgCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
  document.body.appendChild(bgCanvas);
  const bgCtx = bgCanvas.getContext('2d');

  // ---------- Canvas 2: Foreground Tap / Click Button Fireworks ----------
  const clickCanvas = document.createElement('canvas');
  clickCanvas.id = 'ny-click-fx';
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
  let rockets = [], bgSparks = [], bgRings = [];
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
      x: startX, y: H + 12,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(6.8 + Math.random() * 2.6),
      targetY, color, trail: []
    });
  }

  function explodeSky(x, y, color, big) {
    const count = big ? 54 : 38;
    const secondColor = pickColor(false);
    bgRings.push({ x, y, r: 4, maxR: (big ? 68 : 48) + Math.random() * 24, life: 1, color });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = 1.6 + Math.random() * (big ? 4.1 : 3.1);
      bgSparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life: 1, decay: 0.01 + Math.random() * 0.008,
        size: 1.5 + Math.random() * (big ? 2.2 : 1.6),
        color: i % 3 === 0 ? secondColor : color,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    if (bgSparks.length > 360) bgSparks = bgSparks.slice(bgSparks.length - 360);
  }

  // ---------- Foreground Click / Tap Firework Bursts ----------
  let clickSparks = [], clickRings = [];
  function spawnTapBurst(x, y, isButton, big) {
    const primary = pickColor(true);
    const secondary = pickColor(false);
    const count = big ? 48 : isButton ? 28 : 18;
    clickRings.push({ x, y, r: 3, maxR: big ? 64 : isButton ? 44 : 28, life: 1, color: primary });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = (big ? 2.2 : isButton ? 1.9 : 1.3) + Math.random() * (big ? 4.4 : isButton ? 3.2 : 2.1);
      clickSparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.4,
        life: 1, decay: (big ? 0.014 : 0.02) + Math.random() * 0.014,
        size: 1.8 + Math.random() * (big ? 2.6 : 2),
        color: i % 2 === 0 ? primary : secondary
      });
    }
    if (clickSparks.length > 280) clickSparks = clickSparks.slice(clickSparks.length - 280);
  }

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    const isButton = !!(target && target.closest && target.closest('button, a, [role="button"], .btn, input[type="submit"]'));
    spawnTapBurst(e.clientX, e.clientY, isButton, false);
  }, { passive: true });

  // ---------- Main Animation Loop ----------
  function animate(now) {
    bgCtx.clearRect(0, 0, W, H);

    for (const c of confetti) {
      c.y += c.vy;
      c.x += c.vx + Math.sin(now * 0.001 + c.angle) * 0.14;
      c.angle += c.spin;
      if (c.y > H + 12) { c.y = -10; c.x = Math.random() * W; }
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

    const boosted = Date.now() < celebrationBoostUntil;
    if (now >= nextRocketAt) {
      launchRocket();
      if (boosted || Math.random() < 0.35) setTimeout(launchRocket, 260);
      nextRocketAt = now + (boosted ? 480 + Math.random() * 420 : 2200 + Math.random() * 2400);
    }

    const nextRockets = [];
    for (const r of rockets) {
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      r.x += r.vx; r.y += r.vy; r.vy += 0.06;

      for (let i = 0; i < r.trail.length; i++) {
        const pt = r.trail[i];
        const t = (i + 1) / r.trail.length;
        bgCtx.save();
        bgCtx.globalAlpha = t * 0.55;
        bgCtx.fillStyle = r.color;
        bgCtx.beginPath(); bgCtx.arc(pt.x, pt.y, 1.2 + t * 1.4, 0, Math.PI * 2); bgCtx.fill();
        bgCtx.restore();
      }
      if (r.y <= r.targetY || r.vy >= -0.8) explodeSky(r.x, r.y, r.color, boosted);
      else nextRockets.push(r);
    }
    rockets = nextRockets;

    const nextBgRings = [];
    for (const ring of bgRings) {
      ring.r += (ring.maxR - ring.r) * 0.1; ring.life -= 0.032;
      if (ring.life > 0) {
        bgCtx.save(); bgCtx.globalAlpha = ring.life * 0.32; bgCtx.strokeStyle = ring.color; bgCtx.lineWidth = 1.6;
        bgCtx.beginPath(); bgCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); bgCtx.stroke(); bgCtx.restore();
        nextBgRings.push(ring);
      }
    }
    bgRings = nextBgRings;

    const nextBgSparks = [];
    for (const s of bgSparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.034; s.vx *= 0.978; s.vy *= 0.978; s.life -= s.decay;
      if (s.life > 0) {
        const twinkle = 0.72 + Math.sin(now * 0.018 + s.twinkle) * 0.28;
        bgCtx.save(); bgCtx.globalAlpha = s.life * 0.8 * twinkle; bgCtx.fillStyle = s.color;
        bgCtx.beginPath(); bgCtx.arc(s.x, s.y, s.size * Math.max(0.45, s.life), 0, Math.PI * 2); bgCtx.fill(); bgCtx.restore();
        nextBgSparks.push(s);
      }
    }
    bgSparks = nextBgSparks;

    clickCtx.clearRect(0, 0, W, H);
    const nextClickRings = [];
    for (const ring of clickRings) {
      ring.r += (ring.maxR - ring.r) * 0.16; ring.life -= 0.045;
      if (ring.life > 0) {
        clickCtx.save(); clickCtx.globalAlpha = ring.life * 0.65; clickCtx.strokeStyle = ring.color; clickCtx.lineWidth = 2;
        clickCtx.beginPath(); clickCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); clickCtx.stroke(); clickCtx.restore();
        nextClickRings.push(ring);
      }
    }
    clickRings = nextClickRings;

    const nextClickSparks = [];
    for (const s of clickSparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.07; s.vx *= 0.955; s.vy *= 0.955; s.life -= s.decay;
      if (s.life > 0) {
        clickCtx.save(); clickCtx.globalAlpha = s.life; clickCtx.fillStyle = s.color;
        clickCtx.beginPath(); clickCtx.arc(s.x, s.y, s.size * Math.max(0.4, s.life), 0, Math.PI * 2); clickCtx.fill(); clickCtx.restore();
        nextClickSparks.push(s);
      }
    }
    clickSparks = nextClickSparks;

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // ---------- 3) UI Overlays (Clocks, Badge, Dock, Dramatic, Celebrate, Modals) ----------
  const ui = document.createElement('div');
  ui.innerHTML = `
    <div id="ny27-clock-pill">
      <span class="ny27-clk active" id="ny27-clk-jp">🇯🇵 <span id="ny27-time-jp">--:--</span></span>
      <span class="ny27-sep"></span>
      <span class="ny27-clk" id="ny27-clk-mm">🇲🇲 <span id="ny27-time-mm">--:--</span></span>
    </div>

    <div id="ny27-lantern-layer"></div>

    <div id="ny27-dock">
      <button class="ny27-fab" id="ny27-btn-capsule" title="2026 Capsule">✨</button>
      <button class="ny27-fab" id="ny27-btn-lantern" title="မီးပုံးပျံ လွှတ်မယ်">🏮</button>
    </div>

    <div id="ny27-dramatic">
      <div id="ny27-dramatic-label">Countdown to 2027</div>
      <div id="ny27-dramatic-num">05:00</div>
      <button id="ny27-dramatic-min" style="margin-top:18px;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.08);color:#fde8f2;font-size:12px;pointer-events:auto;cursor:pointer;">ပိတ်ထားမယ်</button>
    </div>

    <div id="ny27-celebrate">
      <h1 id="ny27-cel-title">Happy New Year 2027!</h1>
      <p id="ny27-cel-sub" style="font-size:14px;opacity:0.92;max-width:300px;line-height:1.6;margin:0 0 20px;"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <button class="ny27-btn" id="ny27-cel-lantern">🏮 မီးပုံးပျံ လွှတ်မယ်</button>
        <button id="ny27-cel-close" style="padding:10px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.3);background:transparent;color:#fde8f2;font-size:13px;cursor:pointer;">ပိတ်မယ်</button>
      </div>
    </div>

    <div class="ny27-modal" id="ny27-capsule-modal">
      <div class="ny27-card" id="ny27-capsule-card" style="min-height:280px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;">
        <button class="ny27-close" id="ny27-capsule-close">✕</button>
        <div>
          <div class="ny27-bars" id="ny27-capsule-bars"></div>
          <div id="ny27-cap-tag" style="font-size:11px;letter-spacing:0.16em;color:#fbbf24;margin-bottom:10px;"></div>
          <h2 id="ny27-cap-title" style="font-size:22px;font-weight:700;margin:0 0 12px;color:#fff0f7;"></h2>
          <p id="ny27-cap-body" style="font-size:14px;line-height:1.75;color:#f8dbe9;margin:0;"></p>
        </div>
        <div style="font-size:11px;opacity:0.65;text-align:center;margin-top:20px;">နှိပ်ပြီး နောက်ကတ်ကို ကြည့်ပါ →</div>
      </div>
    </div>

    <div class="ny27-modal" id="ny27-lantern-modal">
      <div class="ny27-card">
        <button class="ny27-close" id="ny27-lantern-close">✕</button>
        <h3 style="margin:0 0 6px;font-size:18px;font-weight:700;">🏮 2027 Sky Lantern</h3>
        <p style="margin:0 0 14px;font-size:12px;opacity:0.8;">နှစ်သစ်ဆုတောင်းလေး ရေးပြီး ကောင်းကင်ပေါ် လွှတ်လိုက်ပါ</p>
        <textarea id="ny27-lantern-input" rows="3" maxlength="90" placeholder="ဥပမာ - 2027 မှာ အတူကလောသွားကြမယ်..." style="width:100%;border-radius:14px;padding:10px 12px;border:1px solid rgba(255,210,232,0.3);background:rgba(0,0,0,0.28);color:#fff;font-size:13px;outline:none;resize:none;"></textarea>
        <button class="ny27-btn" id="ny27-lantern-send" style="width:100%;margin-top:12px;">✨ လွှတ်မယ်</button>
      </div>
    </div>
  `;
  document.body.appendChild(ui);

  // Story Capsule logic
  let capIdx = 0;
  const capModal = document.getElementById('ny27-capsule-modal');
  function renderCapsule() {
    const c = CAPSULE_CARDS[capIdx];
    document.getElementById('ny27-capsule-bars').innerHTML = CAPSULE_CARDS
      .map((_, i) => `<div class="ny27-bar ${i < capIdx ? 'done' : i === capIdx ? 'active' : ''}"></div>`).join('');
    document.getElementById('ny27-cap-tag').textContent = c.tag;
    document.getElementById('ny27-cap-title').textContent = c.title;
    document.getElementById('ny27-cap-body').textContent = c.body;
  }
  document.getElementById('ny27-btn-capsule').onclick = () => { capIdx = 0; renderCapsule(); capModal.classList.add('show'); };
  document.getElementById('ny27-capsule-close').onclick = (e) => { e.stopPropagation(); capModal.classList.remove('show'); };
  document.getElementById('ny27-capsule-card').onclick = () => {
    if (capIdx < CAPSULE_CARDS.length - 1) { capIdx++; renderCapsule(); }
    else { capModal.classList.remove('show'); }
  };

  // Sky Lantern logic
  const lanternModal = document.getElementById('ny27-lantern-modal');
  const lanternLayer = document.getElementById('ny27-lantern-layer');
  function releaseLantern(text) {
    const el = document.createElement('div');
    el.className = 'ny27-lantern';
    el.style.left = (12 + Math.random() * 72) + 'vw';
    el.innerHTML = `<div class="ny27-lantern-body"></div><div class="ny27-lantern-msg">${text.replace(/</g, '&lt;')}</div>`;
    lanternLayer.appendChild(el);
    setTimeout(() => el.remove(), 13500);
  }
  document.getElementById('ny27-btn-lantern').onclick = () => lanternModal.classList.add('show');
  document.getElementById('ny27-cel-lantern').onclick = () => lanternModal.classList.add('show');
  document.getElementById('ny27-lantern-close').onclick = () => lanternModal.classList.remove('show');
  document.getElementById('ny27-lantern-send').onclick = () => {
    const inp = document.getElementById('ny27-lantern-input');
    const txt = (inp.value || 'Happy New Year 2027 ✨').trim();
    inp.value = '';
    lanternModal.classList.remove('show');
    releaseLantern(txt);
    try {
      const saved = JSON.parse(localStorage.getItem('ny27_wishes') || '[]');
      saved.push({ text: txt, at: new Date().toISOString() });
      localStorage.setItem('ny27_wishes', JSON.stringify(saved));
    } catch {}
  };

  // ---------- 4) Original Countdown Badge (Dual Timezone: JP -> MM) ----------
  const badge = document.createElement('div');
  badge.id = 'ny-countdown-badge';
  badge.title = 'Tap to minimize / expand';
  badge.innerHTML = '<span>🎆</span><span class="ny-text-wrap"><span id="ny-cd-label">2027 အထိ</span> <span id="ny-cd-time" class="ny-time">--</span></span>';
  badge.addEventListener('click', (e) => {
    e.stopPropagation();
    badge.classList.toggle('is-mini');
  });
  document.body.appendChild(badge);

  const dramaticEl = document.getElementById('ny27-dramatic');
  const dramaticLabel = document.getElementById('ny27-dramatic-label');
  const dramaticNum = document.getElementById('ny27-dramatic-num');
  const celebrateEl = document.getElementById('ny27-celebrate');
  const zoneState = {
    jp: { notified: false, celebrated: false, dismissed: false },
    mm: { notified: false, celebrated: false, dismissed: false }
  };
  let lastSecShown = -1;

  function pad(n) { return String(Math.floor(n)).padStart(2, '0'); }
  function fmtTime(tz) {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  }
  function getActiveZone(nowMs) {
    if (TEST_MODE) return ZONES[0];
    return nowMs < ZONES[0].targetUtcMs + 60000 ? ZONES[0] : ZONES[1];
  }

  document.getElementById('ny27-dramatic-min').onclick = () => {
    zoneState[getActiveZone(Date.now()).id].dismissed = true;
    dramaticEl.classList.remove('show');
  };
  document.getElementById('ny27-cel-close').onclick = () => {
    celebrateEl.classList.remove('show');
  };

  function updateCountdown() {
    const nowMs = Date.now();
    document.getElementById('ny27-time-jp').textContent = fmtTime('Asia/Tokyo');
    document.getElementById('ny27-time-mm').textContent = fmtTime('Asia/Yangon');

    const z = getActiveZone(nowMs);
    document.getElementById('ny27-clk-jp').classList.toggle('active', z.id === 'jp');
    document.getElementById('ny27-clk-mm').classList.toggle('active', z.id === 'mm');

    const labelEl = document.getElementById('ny-cd-label');
    const timeEl = document.getElementById('ny-cd-time');
    const diff = TEST_MODE
      ? Math.max(0, TEST_DURATION_MS - (nowMs - testStartMs))
      : z.targetUtcMs - nowMs;

    if (labelEl && timeEl) {
      if (diff <= 0) {
        labelEl.textContent = 'Happy New Year';
        timeEl.textContent = '2027 💖';
      } else {
        const totalSec = Math.floor(diff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        labelEl.textContent = z.badgeLabel;
        timeEl.textContent = days > 0
          ? `${days}ရက် ${pad(hours)}:${pad(mins)}:${pad(secs)}`
          : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
      }
    }

    const remSec = Math.ceil(diff / 1000);
    const st = zoneState[z.id];

    // Final 5-minute Dramatic Mode (300s)
    if (remSec > 0 && remSec <= 300) {
      if (!st.notified && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        st.notified = true;
        new Notification(`Her' World • ${z.label}`, { body: z.notiBody });
      }
      if (!st.dismissed) {
        dramaticEl.classList.add('show');
        dramaticLabel.textContent = `${z.label} • Countdown to 2027`;
        if (remSec !== lastSecShown) {
          lastSecShown = remSec;
          if (remSec <= 10) {
            dramaticNum.textContent = String(remSec);
            dramaticNum.classList.add('pulse');
            setTimeout(() => dramaticNum.classList.remove('pulse'), 180);
            if (navigator.vibrate) navigator.vibrate(35);
          } else {
            dramaticNum.textContent = `${pad(Math.floor(remSec / 60))}:${pad(remSec % 60)}`;
          }
        }
      }
    }

    // Midnight Celebration!
    if (remSec <= 0 && !st.celebrated && (TEST_MODE || diff > -60000)) {
      st.celebrated = true;
      dramaticEl.classList.remove('show');
      document.getElementById('ny27-cel-title').textContent = z.heading;
      document.getElementById('ny27-cel-sub').textContent = z.sub;
      celebrateEl.classList.add('show');
      celebrationBoostUntil = Date.now() + 25000;
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          spawnTapBurst(W * (0.18 + Math.random() * 0.64), H * (0.18 + Math.random() * 0.36), true, true);
        }, i * 240);
      }
      if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 260]);
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 250);
})();
