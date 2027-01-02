/* =========================================================
   Her' World — New Year 2027 Fireworks & Dual-TZ Celebration
   File: themes/newyear.js
   - Ultra-colorful multi-tone fireworks + confetti + tap bursts
   - Double-tap anywhere -> Heart-shaped (❤️) firework burst!
   - Web Audio API firework sound + vibration for 1 minute at midnight
   - Dual Timezone: Japan (JST UTC+9) & Myanmar (MMT UTC+6:30) — 12h AM/PM
   - Guided 3-step flow at midnight:
     1) Fireworks + Celebrate -> 2) 2026 Capsule -> 3) 10 Sky Lanterns
   - Saves 10 wishes to GitHub (wishes-2027.json via /api/wishes)
     + localStorage backup + Download / Copy JSON buttons
   - Test mode: add ?test=ny to URL to preview final 18s countdown
   ========================================================= */
(function () {
  if (window.__herWorldNewYearLoaded) return;
  window.__herWorldNewYearLoaded = true;

  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const PALETTE = [
    '#ff4fa3', '#ff85c0', '#ffe66d', '#fbbf24', '#38bdf8',
    '#22d3ee', '#a78bfa', '#c084fc', '#4ade80', '#fb7185',
    '#ff9f43', '#ffffff'
  ];
  const HEART_PALETTE = ['#ff4fa3', '#ff75b5', '#fb7185', '#fda4af', '#ffe4e6', '#fde68a'];

  const ZONES = [
    {
      id: 'jp',
      badgeLabel: '🇯🇵 JP 2027 အထိ',
      label: '🇯🇵 Japan',
      targetUtcMs: Date.UTC(2026, 11, 31, 15, 0, 0), // 2027-01-01 00:00 JST
      notiBody: 'ဂျပန်မှာ နှစ်သစ်ကူးဖို့ ၅ မိနစ်ပဲ လိုတော့တယ်! အတူ countdown လုပ်ကြမယ် 🇯🇵✨',
      heading: 'Happy New Year 2027 🇯🇵',
      sub: 'ဂျပန်စံတော်ချိန် နှစ်သစ်ကူးပါပြီ! အမှတ်တရစာစုလေးကို ဆက်ဖတ်ကြမယ်နော် 💖'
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
      tag: '2026 • FAVORITE MEMORY (1/4)',
      title: 'အမှတ်ရဆုံး အချိန်',
      body: 'ဒီတစ်နှစ်တာလုံးထဲ မင်းနဲ့အတူ ဖြတ်သန်းခဲ့ရတဲ့ အေးချမ်းတဲ့ ညနေခင်းတွေနဲ့ ရယ်မောသံတွေက အဖိုးအတန်ဆုံးပါပဲ။'
    },
    {
      tag: '2026 • GRATITUDE (2/4)',
      title: 'ကျေးဇူးတင်စရာ',
      body: 'အဝေးမှာရှိနေပေမယ့် အချိန်တိုင်း နားလည်ပေးပြီး အနားမှာ အမြဲရှိနေပေးလို့ ကျေးဇူးအများကြီးတင်ပါတယ်နော်။'
    },
    {
      tag: '2026 • ONE WORD (3/4)',
      title: '“နွေးထွေးမှု”',
      body: '၂၀၂၆ ကို စကားလုံးတစ်လုံးတည်းနဲ့ ဖော်ပြရရင် မင်းရှိနေလို့ ရခဲ့တဲ့ နွေးထွေးမှုပါပဲ။'
    },
    {
      tag: '2027 • TOGETHER (4/4)',
      title: 'နှစ်သစ်ဆုတောင်း',
      body: '၂၀၂၇ မှာလည်း ကလောလို အေးမြသာယာတဲ့ နေ့ရက်တွေ အများကြီး အတူဖြတ်သန်းကြမယ်နော် ✨'
    }
  ];

  const TEST_MODE = new URLSearchParams(location.search).get('test') === 'ny';
  const testStartMs = Date.now();
  const TEST_DURATION_MS = 18 * 1000;
  const FX_DURATION_MS = 60 * 1000; // Sound & vibration: 1 minute

  let celebrationBoostUntil = 0;
  let fxActiveUntil = 0;
  let testUnlocked = false;
  let lastVibAt = 0;
  let lastSoundAt = 0;

  // ---------- Web Audio API Firework Sound Synth ----------
  let audioCtx = null;
  let soundEnabled = true;

  function unlockAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }
  document.addEventListener('pointerdown', unlockAudio, { passive: true });

  function isFxWindowActive() {
    return Date.now() < fxActiveUntil;
  }

  function playFireworkSound(big) {
    if (!soundEnabled || !isFxWindowActive() || !audioCtx || audioCtx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - lastSoundAt < 140) return;
    lastSoundAt = nowMs;

    const t = audioCtx.currentTime;
    const dur = big ? 0.52 : 0.34;
    const sampleRate = audioCtx.sampleRate;
    const len = Math.floor(sampleRate * dur);
    const buffer = audioCtx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, big ? 2.1 : 2.6);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(big ? 920 : 680, t);
    filter.frequency.exponentialRampToValueAtTime(95, t + dur);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(big ? 0.34 : 0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(t);

    const pop = audioCtx.createOscillator();
    const popGain = audioCtx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(big ? 165 : 220, t);
    pop.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    popGain.gain.setValueAtTime(big ? 0.18 : 0.1, t);
    popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    pop.connect(popGain);
    popGain.connect(audioCtx.destination);
    pop.start(t);
    pop.stop(t + 0.16);
  }

  function vibrateBurst(big) {
    if (!navigator.vibrate || !isFxWindowActive()) return;
    const nowMs = performance.now();
    if (nowMs - lastVibAt < (big ? 160 : 220)) return;
    lastVibAt = nowMs;
    navigator.vibrate(big ? 42 : 22);
  }

  function isNewYearUnlocked() {
    if (TEST_MODE) return testUnlocked;
    return Date.now() >= ZONES[0].targetUtcMs;
  }

  // ---------- Inject Styles ----------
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
      box-shadow: 0 8px 24px rgba(0,0,0,0.45); cursor: pointer; position: relative; transition: transform 0.2s ease;
    }
    .ny27-fab:active { transform: scale(0.92); }
    .ny27-fab-lock {
      position: absolute; right: -2px; bottom: -2px; font-size: 11px;
      background: #1d0d1a; border: 1px solid rgba(255,214,234,0.4); border-radius: 999px;
      width: 18px; height: 18px; display: flex; align-items: center; justify-content: center;
    }
    .ny27-fab.is-open .ny27-fab-lock { display: none; }

    #ny27-toast {
      position: fixed; bottom: 144px; left: 50%; transform: translateX(-50%) translateY(10px);
      z-index: 9999; padding: 9px 16px; border-radius: 999px; font-size: 12px;
      background: rgba(24,10,22,0.92); border: 1px solid rgba(255,195,224,0.45);
      color: #ffe8f2; box-shadow: 0 12px 28px rgba(0,0,0,0.55); opacity: 0; pointer-events: none;
      transition: all 0.22s ease; white-space: nowrap; font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
    }
    #ny27-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    #ny27-lantern-layer { position: fixed; inset: 0; pointer-events: none; z-index: 9992; overflow: hidden; }
    .ny27-lantern {
      position: fixed; bottom: -120px; width: 64px; display: flex; flex-direction: column; align-items: center;
      animation: ny27Float var(--dur, 13s) ease-in-out var(--delay, 0s) forwards;
    }
    .ny27-lantern-body {
      width: 44px; height: 58px; border-radius: 16px 16px 10px 10px;
      background: radial-gradient(circle at 50% 68%, #fff8cc 0%, #ffb347 45%, #d95d24 100%);
      box-shadow: 0 0 26px rgba(255,180,71,0.85), inset 0 -6px 12px rgba(255,255,255,0.68);
    }
    .ny27-lantern-msg {
      margin-top: 6px; font-size: 10px; max-width: 118px; text-align: center; line-height: 1.25;
      color: #fff0cc; text-shadow: 0 2px 6px rgba(0,0,0,0.92); word-break: break-word;
    }
    @keyframes ny27Float {
      0% { transform: translate(0, 0) scale(0.84); opacity: 0; }
      8% { opacity: 1; }
      38% { transform: translate(var(--swayA, 16px), -38vh) scale(0.95); }
      72% { transform: translate(var(--swayB, -16px), -78vh) scale(0.82); }
      100% { transform: translate(var(--swayA, 12px), -122vh) scale(0.6); opacity: 0; }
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
      background: radial-gradient(circle at center, rgba(30,8,24,0.42), rgba(8,2,10,0.72));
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
      align-items: center; justify-content: center; padding: 16px; color: #fdeef5;
      background: rgba(10,4,10,0.82); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
    }
    .ny27-modal.show { display: flex; }
    .ny27-card {
      width: 100%; max-width: 376px; max-height: 86vh; overflow-y: auto; border-radius: 26px; padding: 20px;
      background: linear-gradient(160deg, rgba(58,20,46,0.95), rgba(22,8,18,0.97));
      border: 1px solid rgba(255,204,228,0.34); box-shadow: 0 24px 60px rgba(0,0,0,0.65); position: relative;
    }
    .ny27-bars { display: flex; gap: 5px; margin-bottom: 18px; }
    .ny27-bar { flex: 1; height: 3px; border-radius: 99px; background: rgba(255,255,255,0.2); }
    .ny27-bar.done { background: #ff99c8; }
    .ny27-bar.active { background: #ffe4b5; }
    .ny27-btn {
      padding: 11px 20px; border-radius: 999px; border: none; font-weight: 700; font-size: 13px;
      background: linear-gradient(135deg, #ff7bb8, #f59e0b); color: #1b0b15; cursor: pointer;
    }
    .ny27-btn-ghost {
      padding: 8px 12px; border-radius: 999px; border: 1px solid rgba(255,214,234,0.34);
      background: rgba(255,255,255,0.06); color: #ffe4f1; font-size: 11.5px; font-weight: 600; cursor: pointer;
    }
    .ny27-close {
      position: absolute; top: 14px; right: 14px; width: 30px; height: 30px;
      border-radius: 999px; border: 1px solid rgba(255,255,255,0.25);
      background: rgba(0,0,0,0.28); color: #fff; cursor: pointer;
    }
    .ny27-wish-list { display: flex; flex-direction: column; gap: 7px; margin-bottom: 14px; }
    .ny27-wish-row { display: flex; align-items: center; gap: 8px; }
    .ny27-wish-idx { width: 20px; font-size: 11px; color: #fde68a; font-weight: 700; text-align: right; flex-shrink: 0; }
    .ny27-wish-input {
      flex: 1; border-radius: 12px; padding: 8px 10px; border: 1px solid rgba(255,210,232,0.28);
      background: rgba(0,0,0,0.3); color: #fff; font-size: 12.5px; outline: none; font-family: inherit;
    }
    .ny27-wish-input:focus { border-color: #ff99c8; }
    .ny27-json-bar {
      margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,214,234,0.18);
      display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;
    }
  `;
  document.head.appendChild(style);

  // ---------- Canvas 1: Background Sky Rockets + Gold Confetti ----------
  const bgCanvas = document.createElement('canvas');
  bgCanvas.id = 'ny-fx-canvas';
  bgCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
  document.body.appendChild(bgCanvas);
  const bgCtx = bgCanvas.getContext('2d');

  // ---------- Canvas 2: Foreground Tap / Double-Tap Heart Fireworks ----------
  const clickCanvas = document.createElement('canvas');
  clickCanvas.id = 'ny-click-fx';
  clickCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998';
  document.body.appendChild(clickCanvas);
  const clickCtx = clickCanvas.getContext('2d');

  let W = 0, H = 0;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    [bgCanvas, clickCanvas].forEach((c) => {
      c.width = Math.floor(W * DPR); c.height = Math.floor(H * DPR);
      c.style.width = W + 'px'; c.style.height = H + 'px';
    });
    bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    clickCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // ---------- Colorful Confetti ----------
  const confetti = Array.from({ length: 44 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    w: Math.random() * 4.8 + 2, h: Math.random() * 2.6 + 1.5,
    vy: Math.random() * 0.72 + 0.3, vx: (Math.random() - 0.5) * 0.42,
    angle: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 0.05,
    color: PALETTE[Math.floor(Math.random() * (PALETTE.length - 1))],
    alpha: Math.random() * 0.45 + 0.25
  }));

  // ---------- Ultra-Colorful Multi-Tone Sky Rockets ----------
  let rockets = [], bgSparks = [], bgRings = [];
  let nextRocketAt = performance.now() + 300;

  function pickColor(excludeWhite) {
    const max = excludeWhite ? PALETTE.length - 1 : PALETTE.length;
    return PALETTE[Math.floor(Math.random() * max)];
  }

  function launchRocket() {
    const startX = W * (0.08 + Math.random() * 0.84);
    const targetY = H * (0.1 + Math.random() * 0.4);
    rockets.push({
      x: startX, y: H + 12,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -(7.2 + Math.random() * 2.8),
      targetY, color: pickColor(true), trail: []
    });
  }

  function explodeSky(x, y, color, big) {
    const count = big ? 76 : 54;
    const colA = pickColor(true), colB = pickColor(true), colC = pickColor(false);
    bgRings.push({ x, y, r: 4, maxR: (big ? 92 : 66) + Math.random() * 28, life: 1, color: colA });
    bgRings.push({ x, y, r: 2, maxR: (big ? 54 : 38) + Math.random() * 18, life: 1, color: colB });

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = 1.6 + Math.random() * (big ? 5.0 : 3.9);
      const sparkColor = i % 4 === 0 ? color : i % 4 === 1 ? colA : i % 4 === 2 ? colB : colC;
      bgSparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life: 1, decay: 0.009 + Math.random() * 0.008,
        size: 1.7 + Math.random() * (big ? 2.5 : 2.0),
        color: sparkColor, twinkle: Math.random() * Math.PI * 2
      });
    }
    if (bgSparks.length > 720) bgSparks = bgSparks.slice(bgSparks.length - 720);

    playFireworkSound(big);
    vibrateBurst(big);
  }

  // ---------- Foreground Click & Double-Tap Heart Firework Bursts ----------
  let clickSparks = [], clickRings = [];
  function spawnTapBurst(x, y, isButton, big) {
    const col1 = pickColor(true), col2 = pickColor(true), col3 = pickColor(false);
    const count = big ? 66 : isButton ? 36 : 24;
    clickRings.push({ x, y, r: 3, maxR: big ? 82 : isButton ? 54 : 36, life: 1, color: col1 });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = (big ? 2.4 : isButton ? 2.0 : 1.5) + Math.random() * (big ? 5.0 : isButton ? 3.6 : 2.4);
      clickSparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.4,
        life: 1, decay: (big ? 0.013 : 0.019) + Math.random() * 0.012,
        size: 1.8 + Math.random() * (big ? 2.8 : 2.2),
        color: i % 3 === 0 ? col1 : i % 3 === 1 ? col2 : col3,
        heart: false
      });
    }
    if (clickSparks.length > 520) clickSparks = clickSparks.slice(clickSparks.length - 520);
    playFireworkSound(big);
    vibrateBurst(big);
  }

  function spawnHeartBurst(x, y) {
    const count = 48;
    const scale = 0.28 + Math.random() * 0.08;
    clickRings.push({ x, y, r: 4, maxR: 72, life: 1, color: '#ff4fa3' });
    for (let i = 0; i < count; i++) {
      const t = (Math.PI * 2 * i) / count;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const jitter = 0.92 + Math.random() * 0.16;
      clickSparks.push({
        x, y,
        vx: hx * scale * jitter,
        vy: hy * scale * jitter,
        life: 1,
        decay: 0.012 + Math.random() * 0.006,
        size: 2.3 + Math.random() * 1.4,
        color: HEART_PALETTE[i % HEART_PALETTE.length],
        heart: true
      });
    }
    if (clickSparks.length > 560) clickSparks = clickSparks.slice(clickSparks.length - 560);
    playFireworkSound(true);
    if (isFxWindowActive() && navigator.vibrate) navigator.vibrate([30, 35, 50]);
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

    const target = e.target;
    const isButton = !!(target && target.closest && target.closest('button, a, [role="button"], .btn, input[type="submit"]'));
    spawnTapBurst(e.clientX, e.clientY, isButton, false);
  }, { passive: true });

  // ---------- Main Animation Loop ----------
  function animate(now) {
    bgCtx.clearRect(0, 0, W, H);

    for (const c of confetti) {
      c.y += c.vy; c.x += c.vx + Math.sin(now * 0.001 + c.angle) * 0.14; c.angle += c.spin;
      if (c.y > H + 12) { c.y = -10; c.x = Math.random() * W; }
      if (c.x > W + 12) c.x = -10; if (c.x < -12) c.x = W + 10;
      bgCtx.save(); bgCtx.translate(c.x, c.y); bgCtx.rotate(c.angle);
      bgCtx.globalAlpha = c.alpha; bgCtx.fillStyle = c.color;
      bgCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); bgCtx.restore();
    }

    const boosted = Date.now() < celebrationBoostUntil;
    if (now >= nextRocketAt) {
      launchRocket();
      setTimeout(launchRocket, 180);
      if (boosted || Math.random() < 0.65) setTimeout(launchRocket, 360);
      if (boosted) setTimeout(launchRocket, 520);
      nextRocketAt = now + (boosted ? 360 + Math.random() * 280 : 1150 + Math.random() * 950);
    }

    const nextRockets = [];
    for (const r of rockets) {
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 11) r.trail.shift();
      r.x += r.vx; r.y += r.vy; r.vy += 0.06;

      for (let i = 0; i < r.trail.length; i++) {
        const pt = r.trail[i], t = (i + 1) / r.trail.length;
        bgCtx.save(); bgCtx.globalAlpha = t * 0.62; bgCtx.fillStyle = r.color;
        bgCtx.beginPath(); bgCtx.arc(pt.x, pt.y, 1.3 + t * 1.5, 0, Math.PI * 2); bgCtx.fill(); bgCtx.restore();
      }
      if (r.y <= r.targetY || r.vy >= -0.8) explodeSky(r.x, r.y, r.color, boosted);
      else nextRockets.push(r);
    }
    rockets = nextRockets;

    const nextBgRings = [];
    for (const ring of bgRings) {
      ring.r += (ring.maxR - ring.r) * 0.1; ring.life -= 0.028;
      if (ring.life > 0) {
        bgCtx.save(); bgCtx.globalAlpha = ring.life * 0.42; bgCtx.strokeStyle = ring.color; bgCtx.lineWidth = 2;
        bgCtx.beginPath(); bgCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); bgCtx.stroke(); bgCtx.restore();
        nextBgRings.push(ring);
      }
    }
    bgRings = nextBgRings;

    const nextBgSparks = [];
    for (const s of bgSparks) {
      s.x += s.vx; s.y += s.vy; s.vy += 0.032; s.vx *= 0.978; s.vy *= 0.978; s.life -= s.decay;
      if (s.life > 0) {
        const twinkle = 0.72 + Math.sin(now * 0.018 + s.twinkle) * 0.28;
        bgCtx.save(); bgCtx.globalAlpha = s.life * 0.9 * twinkle; bgCtx.fillStyle = s.color;
        bgCtx.beginPath(); bgCtx.arc(s.x, s.y, s.size * Math.max(0.45, s.life), 0, Math.PI * 2); bgCtx.fill(); bgCtx.restore();
        nextBgSparks.push(s);
      }
    }
    bgSparks = nextBgSparks;

    clickCtx.clearRect(0, 0, W, H);
    const nextClickRings = [];
    for (const ring of clickRings) {
      ring.r += (ring.maxR - ring.r) * 0.16; ring.life -= 0.042;
      if (ring.life > 0) {
        clickCtx.save(); clickCtx.globalAlpha = ring.life * 0.74; clickCtx.strokeStyle = ring.color; clickCtx.lineWidth = 2.2;
        clickCtx.beginPath(); clickCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); clickCtx.stroke(); clickCtx.restore();
        nextClickRings.push(ring);
      }
    }
    clickRings = nextClickRings;

    const nextClickSparks = [];
    for (const s of clickSparks) {
      s.x += s.vx; s.y += s.vy;
      if (s.heart) {
        s.vy += 0.018; s.vx *= 0.965; s.vy *= 0.965;
      } else {
        s.vy += 0.07; s.vx *= 0.955; s.vy *= 0.955;
      }
      s.life -= s.decay;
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

  // ---------- 3) UI Overlays ----------
  const wishRowsHtml = Array.from({ length: 10 }, (_, i) => `
    <div class="ny27-wish-row">
      <span class="ny27-wish-idx">${i + 1}.</span>
      <input class="ny27-wish-input" id="ny27-wish-${i}" type="text" maxlength="60" placeholder="ဆုတောင်း ${i + 1}..." />
    </div>
  `).join('');

  const ui = document.createElement('div');
  ui.innerHTML = `
    <div id="ny27-clock-pill">
      <span class="ny27-clk active" id="ny27-clk-jp">🇯🇵 <span id="ny27-time-jp">--:--</span></span>
      <span class="ny27-sep"></span>
      <span class="ny27-clk" id="ny27-clk-mm">🇲🇲 <span id="ny27-time-mm">--:--</span></span>
    </div>

    <div id="ny27-toast"></div>
    <div id="ny27-lantern-layer"></div>

    <div id="ny27-dock">
      <button class="ny27-fab" id="ny27-btn-sound" title="အသံဖွင့်/ပိတ် (1 min)">🔊</button>
      <button class="ny27-fab" id="ny27-btn-capsule" title="2026 Capsule">✨<span class="ny27-fab-lock">🔒</span></button>
      <button class="ny27-fab" id="ny27-btn-lantern" title="မီးပုံးပျံ ၁၀ လုံး လွှတ်မယ်">🏮<span class="ny27-fab-lock">🔒</span></button>
    </div>

    <div id="ny27-dramatic">
      <div id="ny27-dramatic-label">Countdown to 2027</div>
      <div id="ny27-dramatic-num">05:00</div>
      <button id="ny27-dramatic-min" style="margin-top:18px;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.08);color:#fde8f2;font-size:12px;pointer-events:auto;cursor:pointer;">ပိတ်ထားမယ်</button>
    </div>

    <div id="ny27-celebrate">
      <h1 id="ny27-cel-title">Happy New Year 2027!</h1>
      <p id="ny27-cel-sub" style="font-size:14px;opacity:0.92;max-width:300px;line-height:1.6;margin:0 0 8px;"></p>
      <p style="font-size:12px;color:#fda4af;margin:0 0 20px;">💡 Screen ကို နှစ်ချက်တို့ရင် အသည်းပုံ မီးပန်းပွင့်မယ် ❤️</p>
      <button class="ny27-btn" id="ny27-cel-next">✨ အမှတ်တရစာစု ဖတ်မယ် →</button>
      <button id="ny27-cel-close" style="margin-top:12px;padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:transparent;color:#fde8f2;font-size:12px;cursor:pointer;">ခဏပိတ်ထားမယ်</button>
    </div>

    <div class="ny27-modal" id="ny27-capsule-modal">
      <div class="ny27-card" id="ny27-capsule-card" style="min-height:290px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;">
        <button class="ny27-close" id="ny27-capsule-close">✕</button>
        <div>
          <div class="ny27-bars" id="ny27-capsule-bars"></div>
          <div id="ny27-cap-tag" style="font-size:11px;letter-spacing:0.14em;color:#fbbf24;margin-bottom:10px;"></div>
          <h2 id="ny27-cap-title" style="font-size:22px;font-weight:700;margin:0 0 12px;color:#fff0f7;"></h2>
          <p id="ny27-cap-body" style="font-size:14px;line-height:1.75;color:#f8dbe9;margin:0;"></p>
        </div>
        <div id="ny27-cap-hint" style="font-size:12px;font-weight:600;color:#fde68a;text-align:center;margin-top:20px;">နှိပ်ပြီး နောက်ကတ်ကို ကြည့်ပါ →</div>
      </div>
    </div>

    <div class="ny27-modal" id="ny27-lantern-modal">
      <div class="ny27-card">
        <button class="ny27-close" id="ny27-lantern-close">✕</button>
        <h3 style="margin:0 0 4px;font-size:18px;font-weight:700;">🏮 2027 Sky Lantern (၁၀ လုံး)</h3>
        <p style="margin:0 0 12px;font-size:12px;opacity:0.82;">စာ ၁၀ ကြောင်းအထိ ရေးပြီး တပြိုင်နက် မီးပုံးပျံ ၁၀ လုံး လွှတ်လိုက်ပါ (GitHub wishes-2027.json ထဲ အလိုအလျောက် သိမ်းပါမယ်)</p>
        <div class="ny27-wish-list">${wishRowsHtml}</div>
        <button class="ny27-btn" id="ny27-lantern-send" style="width:100%;">✨ မီးပုံးပျံ ၁၀ လုံးလုံး လွှတ်မယ်</button>
        <div class="ny27-json-bar">
          <button class="ny27-btn-ghost" id="ny27-wish-dl">📥 wishes-2027.json ဒေါင်းမယ်</button>
          <button class="ny27-btn-ghost" id="ny27-wish-copy">📋 JSON ကူးမယ်</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(ui);

  const toastEl = document.getElementById('ny27-toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // Wishes JSON helpers
  function getSavedWishesJson() {
    try {
      const saved = JSON.parse(localStorage.getItem('ny27_wishes') || '[]');
      return JSON.stringify(saved, null, 2);
    } catch {
      return '[]';
    }
  }
  function downloadWishesJson() {
    const json = getSavedWishesJson();
    if (json === '[]') { showToast('သိမ်းထားတဲ့ ဆုတောင်းစာ မရှိသေးပါဘူး'); return; }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wishes-2027.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('📥 wishes-2027.json ဒေါင်းလိုက်ပါပြီ!');
  }
  document.getElementById('ny27-wish-dl').onclick = downloadWishesJson;
  document.getElementById('ny27-wish-copy').onclick = () => {
    const json = getSavedWishesJson();
    if (json === '[]') { showToast('သိမ်းထားတဲ့ ဆုတောင်းစာ မရှိသေးပါဘူး'); return; }
    navigator.clipboard.writeText(json).then(
      () => showToast('📋 JSON ကို ကူးပြီးပါပြီ!'),
      () => showToast('ကူးလို့မရပါ — ဒေါင်းမယ်ကိုနှိပ်ပါ')
    );
  };

  // Sound toggle (turning ON starts a fresh 1-minute sound+vibrate window)
  const soundBtn = document.getElementById('ny27-btn-sound');
  soundBtn.onclick = (e) => {
    e.stopPropagation();
    unlockAudio();
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      fxActiveUntil = Date.now() + FX_DURATION_MS;
      showToast('🔊 အသံနဲ့ တုန်ခါမှု ၁ မိနစ် ဖွင့်ထားပါပြီ');
    } else {
      fxActiveUntil = 0;
      showToast('🔇 မီးပန်းအသံ ပိတ်ထားပါပြီ');
    }
    soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  };

  function syncLockIcons() {
    const open = isNewYearUnlocked();
    document.getElementById('ny27-btn-capsule').classList.toggle('is-open', open);
    document.getElementById('ny27-btn-lantern').classList.toggle('is-open', open);
  }

  // Step 2: Story Capsule -> automatically opens Step 3 (Sky Lanterns)
  let capIdx = 0;
  const capModal = document.getElementById('ny27-capsule-modal');
  function renderCapsule() {
    const c = CAPSULE_CARDS[capIdx];
    document.getElementById('ny27-capsule-bars').innerHTML = CAPSULE_CARDS
      .map((_, i) => `<div class="ny27-bar ${i < capIdx ? 'done' : i === capIdx ? 'active' : ''}"></div>`).join('');
    document.getElementById('ny27-cap-tag').textContent = c.tag;
    document.getElementById('ny27-cap-title').textContent = c.title;
    document.getElementById('ny27-cap-body').textContent = c.body;
    document.getElementById('ny27-cap-hint').textContent =
      capIdx < CAPSULE_CARDS.length - 1
        ? 'နှိပ်ပြီး နောက်ကတ်ကို ကြည့်ပါ →'
        : '🏮 ဆက်ပြီး မီးပုံးပျံ ၁၀ လုံး လွှတ်မယ် →';
  }
  function openCapsule() {
    if (!isNewYearUnlocked()) {
      showToast('🔒 နှစ်သစ်ကူးမှ အမှတ်တရစာစု ဖတ်လို့ရပါမယ်');
      return;
    }
    capIdx = 0; renderCapsule(); capModal.classList.add('show');
  }
  document.getElementById('ny27-btn-capsule').onclick = openCapsule;
  document.getElementById('ny27-cel-next').onclick = () => {
    document.getElementById('ny27-celebrate').classList.remove('show');
    openCapsule();
  };
  document.getElementById('ny27-capsule-close').onclick = (e) => { e.stopPropagation(); capModal.classList.remove('show'); };
  document.getElementById('ny27-capsule-card').onclick = () => {
    if (capIdx < CAPSULE_CARDS.length - 1) {
      capIdx++; renderCapsule();
    } else {
      capModal.classList.remove('show');
      openLantern();
    }
  };

  // Step 3: Sky Lanterns (10 lines -> 10 lanterns + GitHub API commit + localStorage backup)
  const lanternModal = document.getElementById('ny27-lantern-modal');
  const lanternLayer = document.getElementById('ny27-lantern-layer');
  function releaseLantern(text, idx) {
    const el = document.createElement('div');
    el.className = 'ny27-lantern';
    const leftVw = 3 + idx * 8.6 + (Math.random() - 0.5) * 3.2;
    el.style.left = Math.max(1, Math.min(82, leftVw)) + 'vw';
    el.style.setProperty('--delay', (idx * 0.14 + Math.random() * 0.12).toFixed(2) + 's');
    el.style.setProperty('--dur', (11.5 + Math.random() * 3.2).toFixed(2) + 's');
    el.style.setProperty('--swayA', (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 14) + 'px');
    el.style.setProperty('--swayB', (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 14) + 'px');
    el.innerHTML = `<div class="ny27-lantern-body"></div><div class="ny27-lantern-msg">${text.replace(/</g, '&lt;')}</div>`;
    lanternLayer.appendChild(el);
    setTimeout(() => el.remove(), 16500);
  }
  function openLantern() {
    if (!isNewYearUnlocked()) {
      showToast('🔒 နှစ်သစ်ရောက်မှ မီးပုံးပျံ လွှတ်လို့ရပါမယ်');
      return;
    }
    lanternModal.classList.add('show');
  }
  document.getElementById('ny27-btn-lantern').onclick = openLantern;
  document.getElementById('ny27-lantern-close').onclick = () => lanternModal.classList.remove('show');
  document.getElementById('ny27-lantern-send').onclick = () => {
    const wishes = [];
    for (let i = 0; i < 10; i++) {
      const inp = document.getElementById(`ny27-wish-${i}`);
      const val = (inp.value || '').trim();
      wishes.push(val || '2027 ✨');
      inp.value = '';
    }
    lanternModal.classList.remove('show');
    celebrationBoostUntil = Math.max(celebrationBoostUntil, Date.now() + 25000);
    fxActiveUntil = Math.max(fxActiveUntil, Date.now() + FX_DURATION_MS);
    wishes.forEach((txt, i) => releaseLantern(txt, i));
    if (navigator.vibrate) navigator.vibrate([60, 40, 80, 40, 120]);

    // Save locally as backup
    try {
      const saved = JSON.parse(localStorage.getItem('ny27_wishes') || '[]');
      saved.push({ year: 2027, date: new Date().toISOString(), wishes });
      localStorage.setItem('ny27_wishes', JSON.stringify(saved));
    } catch {}

    // Commit directly to GitHub wishes-2027.json via Vercel serverless /api/wishes
    showToast('🏮 မီးပုံးပျံ ၁၀ လုံး လွှတ်ပြီး GitHub မှာ သိမ်းနေပါတယ်...');
    fetch('/api/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wishes })
    })
      .then((r) =>
        r.ok
          ? showToast('✅ ဆုတောင်း ၁၀ ခု GitHub wishes-2027.json ထဲ သိမ်းပြီးပါပြီ!')
          : showToast('⚠️ localStorage မှာပဲ သိမ်းထားပါတယ်')
      )
      .catch(() => showToast('⚠️ localStorage မှာပဲ သိမ်းထားပါတယ်'));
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
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(new Date());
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
    syncLockIcons();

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
            if (navigator.vibrate) navigator.vibrate(38);
          } else {
            dramaticNum.textContent = `${pad(Math.floor(remSec / 60))}:${pad(remSec % 60)}`;
          }
        }
      }
    }

    // Midnight Celebration: 1-minute sound & vibration + barrage + heart bursts + unlock!
    if (remSec <= 0 && !st.celebrated && (TEST_MODE || diff > -60000)) {
      st.celebrated = true;
      if (TEST_MODE) testUnlocked = true;
      syncLockIcons();
      dramaticEl.classList.remove('show');
      document.getElementById('ny27-cel-title').textContent = z.heading;
      document.getElementById('ny27-cel-sub').textContent = z.sub;
      celebrateEl.classList.add('show');
      fxActiveUntil = Date.now() + FX_DURATION_MS;
      celebrationBoostUntil = Date.now() + FX_DURATION_MS;
      for (let i = 0; i < 6; i++) {
        setTimeout(() => {
          spawnTapBurst(W * (0.12 + Math.random() * 0.76), H * (0.14 + Math.random() * 0.42), true, true);
        }, i * 220);
      }
      setTimeout(() => spawnHeartBurst(W * 0.5, H * 0.28), 700);
      if (navigator.vibrate) navigator.vibrate([120, 60, 120, 60, 260]);
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 250);
})();
