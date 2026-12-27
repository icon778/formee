/* =========================================================
   Her' World — Centered Big Gift Box + Custom HTML Box + Hold & Tilt
   File: gift-loader.js
   - Gift Box drops down to the CENTER of index.html, bigger & clearer
   - Supports custom `boxHtml` per gift in gifts.json (fallback to presets)
   - Interactive "Hold & Tilt" + gentle hand-held sway animation
   - After 4.5s, asks "သိမ်းထားမလား?" -> saves to localStorage (formee_saved_gifts)
   ========================================================= */
(function () {
  if (window.__herWorldGiftLoaded) return;
  window.__herWorldGiftLoaded = true;

  const SEEN_KEY = 'formee_seen_gift_ids';
  const SAVED_KEY = 'formee_saved_gifts';
  const ASK_DELAY_MS = 4500;

  const BOX_META = {
    rose:   { icon: '🎁', bg: 'linear-gradient(135deg,#ff4d88,#b91c5c)', border: '#ffb3c6', glow: 'rgba(255,77,136,.58)' },
    gold:   { icon: '🎁', bg: 'linear-gradient(135deg,#f5c542,#a86f0c)', border: '#fff2b2', glow: 'rgba(245,197,66,.6)'  },
    choco:  { icon: '🍫', bg: 'linear-gradient(135deg,#6d3221,#2c120d)', border: '#e0a987', glow: 'rgba(196,125,90,.55)' },
    sakura: { icon: '🌸', bg: 'linear-gradient(135deg,#f9a8d4,#be185d)', border: '#fce7f3', glow: 'rgba(249,168,212,.6)' },
    royal:  { icon: '👑', bg: 'linear-gradient(135deg,#7c3aed,#312e81)', border: '#fde68a', glow: 'rgba(167,139,250,.58)' },
    letter: { icon: '💌', bg: 'linear-gradient(135deg,#fb7185,#881337)', border: '#fecdd3', glow: 'rgba(251,113,133,.58)' }
  };

  function getJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  function getSeenIds() {
    const arr = getJson(SEEN_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function markSeen(id) {
    if (!id) return;
    const list = getSeenIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(SEEN_KEY, JSON.stringify(list.slice(-150)));
    }
  }

  function saveGiftToDevice(gift) {
    const list = getJson(SAVED_KEY, []);
    const arr = Array.isArray(list) ? list : [];
    const gid = gift.id || gift.title;
    if (!arr.some((x) => (x.id || x.title) === gid)) {
      arr.push({ ...gift, savedAt: new Date().toISOString() });
      localStorage.setItem(SAVED_KEY, JSON.stringify(arr));
    }
  }

  function isTransparentImageUrl(url) {
    return /\.(png|webp)(\?|$)/i.test(url || '') || /^data:image\/(png|webp)/i.test(url || '');
  }

  function makeHtmlTransparent(html) {
    const override = '<style>html,body{background:transparent!important;background-color:transparent!important;background-image:none!important;overflow:hidden!important;}</style>';
    const src = String(html || '');
    if (/<\/head>/i.test(src)) return src.replace(/<\/head>/i, override + '</head>');
    return override + src;
  }

  function injectStyles() {
    if (document.getElementById('hw-gift-styles')) return;
    const st = document.createElement('style');
    st.id = 'hw-gift-styles';
    st.textContent = `
      /* Soft backdrop behind centered unopened Gift Box */
      #hw-gift-box-layer {
        position: fixed;
        inset: 0;
        z-index: 9998;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        background: radial-gradient(circle at 50% 50%, rgba(18, 6, 16, 0.56) 0%, rgba(8, 3, 10, 0.34) 70%);
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);
        transition: opacity .28s ease;
        font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
      }
      #hw-gift-box-layer.hide {
        opacity: 0;
        pointer-events: none;
      }

      /* Big Centered Gift Box Button */
      #hw-gift-fab {
        position: relative;
        width: 140px;
        height: 140px;
        border-radius: 34px;
        border: 2px solid #ffb3c6;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 4.1rem;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        animation: hwGiftDropCenter 1.15s cubic-bezier(.22, 1, .36, 1) forwards,
                   hwGiftBob 2.6s ease-in-out 1.15s infinite;
        will-change: transform;
        padding: 0;
        overflow: visible;
      }
      /* Custom HTML box uses a wider frameless stage */
      #hw-gift-fab.is-custom-box {
        width: 230px;
        height: 230px;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
      }
      #hw-gift-fab.is-custom-box iframe {
        width: 100%;
        height: 100%;
        border: none;
        pointer-events: none; /* Tapping anywhere opens the gift */
        background: transparent !important;
      }
      #hw-gift-fab:active { transform: scale(.93); }

      #hw-gift-fab .hw-new-badge {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 20px;
        height: 20px;
        border-radius: 999px;
        background: #ff2e7a;
        border: 2.5px solid #120810;
        box-shadow: 0 0 14px rgba(255,46,122,.95);
        animation: hwPulse 1.4s ease-in-out infinite;
        z-index: 3;
      }

      .hw-gift-tap-label {
        padding: 7px 16px;
        border-radius: 999px;
        background: rgba(24, 9, 22, 0.78);
        border: 1px solid rgba(255, 195, 222, 0.36);
        color: #ffeef6;
        font-size: 0.84rem;
        font-weight: 600;
        letter-spacing: 0.02em;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        pointer-events: none;
      }
      .hw-gift-skip {
        margin-top: 2px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(20, 8, 18, 0.48);
        color: rgba(255, 232, 244, 0.78);
        font-family: inherit;
        font-size: 0.74rem;
        padding: 5px 14px;
        border-radius: 999px;
        cursor: pointer;
      }

      @keyframes hwGiftDropCenter {
        0%   { transform: translateY(-70vh) rotate(-14deg) scale(0.7); opacity: 0; }
        16%  { opacity: 1; }
        58%  { transform: translateY(18px) rotate(5deg) scale(1.06, 0.94); }
        75%  { transform: translateY(-12px) rotate(-3deg) scale(0.98, 1.03); }
        100% { transform: translateY(0) rotate(-1.5deg) scale(1); opacity: 1; }
      }
      @keyframes hwGiftBob {
        0%,100% { transform: translateY(0) rotate(-1.5deg); }
        50%     { transform: translateY(-10px) rotate(1.8deg); }
      }
      @keyframes hwPulse {
        0%,100% { transform: scale(1); opacity: 1; }
        50%     { transform: scale(1.22); opacity: 0.78; }
      }

      /* Fullscreen Gift Viewer Overlay */
      #hw-gift-screen {
        position: fixed;
        inset: 0;
        z-index: 10000;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        background: rgba(8, 3, 10, 0.56) !important;
        backdrop-filter: blur(4px) !important;
        -webkit-backdrop-filter: blur(4px) !important;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity .35s ease;
        font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
        touch-action: none;
      }
      #hw-gift-screen.open { opacity: 1; pointer-events: auto; }
      #hw-gift-stage {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        perspective: 900px;
        overflow: hidden;
      }

      .hw-hold-wrap {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-style: preserve-3d;
        transition: transform 0.3s cubic-bezier(.22, .61, .36, 1);
        will-change: transform;
      }
      .hw-hold-wrap.is-idle { animation: hwGentleHold 4.6s ease-in-out infinite; }
      .hw-hold-wrap.is-holding { animation: none; transition: none; }
      @keyframes hwGentleHold {
        0%, 100% { transform: translateY(0) rotateZ(-1.6deg) rotateY(-2deg); }
        50%      { transform: translateY(-6px) rotateZ(1.6deg) rotateY(2deg); }
      }

      #hw-gift-stage iframe {
        width: 100%;
        height: 100%;
        border: none;
        display: block;
        background: transparent !important;
      }
      #hw-gift-stage img {
        max-width: 92vw;
        max-height: 82vh;
        object-fit: contain;
        border-radius: 18px;
        filter: drop-shadow(0 16px 36px rgba(0, 0, 0, 0.55));
        pointer-events: none;
      }
      #hw-gift-stage img.hw-cutout {
        border-radius: 0;
        filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.6));
      }
      .hw-gift-audio-wrap {
        width: min(88vw, 340px);
        padding: 18px 16px;
        border-radius: 22px;
        background: rgba(20, 8, 18, 0.72);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 175, 215, 0.34);
      }
      .hw-gift-note-only {
        max-width: 84vw;
        padding: 20px 22px;
        border-radius: 22px;
        background: rgba(20, 8, 18, 0.65);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 175, 215, 0.3);
        color: #ffeef6;
        font-size: 1.02rem;
        line-height: 1.85;
        text-align: center;
        white-space: pre-wrap;
      }

      #hw-gift-x {
        position: fixed;
        top: max(16px, env(safe-area-inset-top));
        right: 16px;
        z-index: 10002;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(15, 7, 14, 0.42);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        color: rgba(255, 240, 248, 0.92);
        font-size: 0.95rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      #hw-hold-hint {
        position: fixed;
        left: 50%;
        bottom: calc(max(24px, env(safe-area-inset-bottom)) + 56px);
        transform: translateX(-50%);
        z-index: 10001;
        font-size: 0.72rem;
        color: rgba(255, 232, 206, 0.8);
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.65);
        pointer-events: none;
        white-space: nowrap;
        transition: opacity 0.4s ease;
      }
      #hw-hold-hint.hide { opacity: 0; }

      #hw-save-bar {
        position: fixed;
        left: 50%;
        bottom: max(24px, env(safe-area-inset-bottom));
        transform: translate(-50%, 30px);
        z-index: 10002;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 14px;
        border-radius: 999px;
        background: rgba(22, 9, 20, 0.78);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 175, 215, 0.36);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
        color: #fff0f7;
        font-size: 0.82rem;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        transition: opacity .35s ease, transform .35s ease;
      }
      #hw-save-bar.show { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
      .hw-save-btn {
        border: none;
        border-radius: 999px;
        padding: 7px 14px;
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
      }
      .hw-save-yes {
        background: linear-gradient(135deg, #ff69b4, #d93888);
        color: #fff;
      }
      .hw-save-no {
        background: rgba(255, 255, 255, 0.14);
        color: #f3d6e4;
      }

      #hw-gift-toast {
        position: fixed;
        bottom: 26px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10005;
        padding: 9px 16px;
        border-radius: 999px;
        background: rgba(32, 12, 28, 0.94);
        border: 1px solid rgba(255, 133, 192, 0.55);
        color: #fff;
        font-size: 0.82rem;
        font-weight: 600;
        opacity: 0;
        pointer-events: none;
        transition: opacity .25s ease;
      }
      #hw-gift-toast.show { opacity: 1; }
    `;
    document.head.appendChild(st);
  }

  function showMiniToast(msg) {
    let t = document.getElementById('hw-gift-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'hw-gift-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function initUnreadGift(gifts) {
    if (!Array.isArray(gifts) || !gifts.length) return;
    const seen = getSeenIds();
    const newestUnread = [...gifts].reverse().find((g) => g && !seen.includes(g.id || g.title));
    if (!newestUnread) return;

    injectStyles();

    const meta = BOX_META[newestUnread.boxStyle] || BOX_META.rose;
    const hasCustomBox = Boolean(newestUnread.boxHtml && String(newestUnread.boxHtml).trim());

    const layer = document.createElement('div');
    layer.id = 'hw-gift-box-layer';

    const fab = document.createElement('button');
    fab.id = 'hw-gift-fab';
    fab.type = 'button';

    if (hasCustomBox) {
      fab.classList.add('is-custom-box');
      const bf = document.createElement('iframe');
      bf.setAttribute('sandbox', 'allow-scripts');
      bf.setAttribute('allowtransparency', 'true');
      bf.srcdoc = makeHtmlTransparent(newestUnread.boxHtml);
      fab.appendChild(bf);
      const badge = document.createElement('span');
      badge.className = 'hw-new-badge';
      fab.appendChild(badge);
    } else {
      fab.style.background = meta.bg;
      fab.style.borderColor = meta.border;
      fab.style.boxShadow = `0 18px 46px rgba(0,0,0,.6), 0 0 34px ${meta.glow}`;
      fab.innerHTML = `<span>${meta.icon}</span><span class="hw-new-badge"></span>`;
    }

    const tapLabel = document.createElement('div');
    tapLabel.className = 'hw-gift-tap-label';
    tapLabel.textContent = newestUnread.title ? `${newestUnread.title} — နှိပ်ဖွင့်ပါ` : 'လက်ဆောင်လေး နှိပ်ဖွင့်ပါ 💝';

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'hw-gift-skip';
    skipBtn.textContent = 'ပိတ်မယ်';

    layer.appendChild(fab);
    layer.appendChild(tapLabel);
    layer.appendChild(skipBtn);
    document.body.appendChild(layer);

    const screen = document.createElement('div');
    screen.id = 'hw-gift-screen';
    screen.innerHTML = `
      <div id="hw-gift-stage"></div>
      <button type="button" id="hw-gift-x" aria-label="Close">✕</button>
      <div id="hw-hold-hint">လက်နဲ့ ဘေးစောင်းဆွဲပြီး ပန်းစီးကို ကိုင်လှုပ်ကြည့်ပါ</div>
      <div id="hw-save-bar">
        <span>💝 သိမ်းထားမလား?</span>
        <button type="button" class="hw-save-btn hw-save-yes" id="hw-save-yes">သိမ်းမယ်</button>
        <button type="button" class="hw-save-btn hw-save-no" id="hw-save-no">မသိမ်းဘူး</button>
      </div>
    `;
    document.body.appendChild(screen);

    let askTimer = null;
    let holdWrap = null;
    let isHolding = false, startX = 0, startY = 0;

    const stage = document.getElementById('hw-gift-stage');
    const holdHint = document.getElementById('hw-hold-hint');

    stage.addEventListener('pointerdown', (e) => {
      if (!holdWrap || newestUnread.type === 'audio') return;
      isHolding = true;
      startX = e.clientX; startY = e.clientY;
      holdWrap.classList.remove('is-idle');
      holdWrap.classList.add('is-holding');
      holdHint?.classList.add('hide');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isHolding || !holdWrap) return;
      const dx = Math.max(-150, Math.min(150, e.clientX - startX));
      const dy = Math.max(-150, Math.min(150, e.clientY - startY));
      holdWrap.style.transform =
        `translate3d(${(dx * 0.14).toFixed(1)}px, ${(dy * 0.08).toFixed(1)}px, 0) ` +
        `rotateX(${(-dy * 0.09).toFixed(1)}deg) ` +
        `rotateY(${(dx * 0.13).toFixed(1)}deg) ` +
        `rotateZ(${(dx * 0.05).toFixed(1)}deg)`;
    });

    function releaseHold() {
      if (!isHolding) return;
      isHolding = false;
      if (holdWrap) {
        holdWrap.classList.remove('is-holding');
        holdWrap.style.transform = 'rotateX(0deg) rotateY(0deg) rotateZ(0deg)';
        setTimeout(() => {
          if (!isHolding && holdWrap) holdWrap.classList.add('is-idle');
        }, 320);
      }
    }
    window.addEventListener('pointerup', releaseHold);
    window.addEventListener('pointercancel', releaseHold);

    function closeAndDismiss(toastMsg) {
      clearTimeout(askTimer);
      window.removeEventListener('pointerup', releaseHold);
      window.removeEventListener('pointercancel', releaseHold);
      markSeen(newestUnread.id || newestUnread.title);
      screen.classList.remove('open');
      layer.classList.add('hide');
      setTimeout(() => {
        screen.remove();
        layer.remove();
      }, 300);
      if (toastMsg) showMiniToast(toastMsg);
    }

    function openGift() {
      layer.classList.add('hide');
      stage.innerHTML = '';
      holdWrap = document.createElement('div');
      holdWrap.className = newestUnread.type === 'audio' ? 'hw-hold-wrap' : 'hw-hold-wrap is-idle';

      if (holdHint) {
        holdHint.style.display = newestUnread.type === 'audio' ? 'none' : 'block';
        holdHint.classList.remove('hide');
      }

      if (newestUnread.type === 'html') {
        const iframe = document.createElement('iframe');
        iframe.setAttribute('sandbox', 'allow-scripts');
        iframe.setAttribute('allowtransparency', 'true');
        iframe.srcdoc = makeHtmlTransparent(newestUnread.content || '');
        holdWrap.appendChild(iframe);
      } else if (newestUnread.type === 'photo') {
        const src = newestUnread.media || newestUnread.content || '';
        const img = document.createElement('img');
        img.src = src;
        if (isTransparentImageUrl(src)) img.classList.add('hw-cutout');
        img.alt = newestUnread.title || 'Gift';
        holdWrap.appendChild(img);
      } else if (newestUnread.type === 'audio') {
        const wrap = document.createElement('div');
        wrap.className = 'hw-gift-audio-wrap';
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.style.width = '100%';
        audio.src = newestUnread.media || newestUnread.content || '';
        audio.addEventListener('ended', () => {
          document.getElementById('hw-save-bar')?.classList.add('show');
        });
        wrap.appendChild(audio);
        holdWrap.appendChild(wrap);
      } else {
        const div = document.createElement('div');
        div.className = 'hw-gift-note-only';
        div.textContent = newestUnread.content || newestUnread.note || '';
        holdWrap.appendChild(div);
      }

      stage.appendChild(holdWrap);
      screen.classList.add('open');

      clearTimeout(askTimer);
      askTimer = setTimeout(() => {
        document.getElementById('hw-save-bar')?.classList.add('show');
      }, ASK_DELAY_MS);
    }

    fab.addEventListener('click', openGift);
    skipBtn.addEventListener('click', () => closeAndDismiss(''));
    document.getElementById('hw-gift-x').addEventListener('click', () => closeAndDismiss(''));
    document.getElementById('hw-save-no').addEventListener('click', () => closeAndDismiss(''));
    document.getElementById('hw-save-yes').addEventListener('click', () => {
      saveGiftToDevice(newestUnread);
      closeAndDismiss('✅ သိမ်းထားပြီးပါပြီ 💖');
    });
  }

  function start() {
    fetch(`gifts.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => initUnreadGift(list))
      .catch(() => {});
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
