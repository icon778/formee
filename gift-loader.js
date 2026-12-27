/* =========================================================
   Her' World — Drop-In Dimmed Overlay Gift Box Viewer
   File: gift-loader.js
   - Gift Box drops down from the top with a soft bounce when a NEW unread gift exists
   - Softly dims & blurs index.html behind the gift so glowing bouquets pop clearly
   - Added: Interactive "Hold & Tilt" + gentle hand-held sway animation
   - After 4.5s, asks "သိမ်းထားမလား?" -> saves to localStorage (formee_saved_gifts)
   - Once seen/closed/saved, the Gift Box disappears completely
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
    } catch {
      return fallback;
    }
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

  // Force gift HTML background to be transparent so dimmed index.html shows behind it
  function makeHtmlTransparent(html) {
    const override = '<style>html,body{background:transparent!important;background-color:transparent!important;background-image:none!important;}</style>';
    const src = String(html || '');
    if (/<\/head>/i.test(src)) {
      return src.replace(/<\/head>/i, override + '</head>');
    }
    return override + src;
  }

  function injectStyles() {
    if (document.getElementById('hw-gift-styles')) return;
    const st = document.createElement('style');
    st.id = 'hw-gift-styles';
    st.textContent = `
      #hw-gift-fab {
        position: fixed;
        right: 16px;
        bottom: 92px;
        z-index: 60;
        width: 58px;
        height: 58px;
        border-radius: 18px;
        border: 1.5px solid #ffb3c6;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.7rem;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
        animation: hwGiftDropIn 1.25s cubic-bezier(.22, 1, .36, 1) forwards,
                   hwGiftBob 2.4s ease-in-out 1.25s infinite;
        transition: opacity .25s ease;
        will-change: transform;
      }
      #hw-gift-fab:active { transform: scale(.92); }
      #hw-gift-fab .hw-new-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        width: 14px;
        height: 14px;
        border-radius: 999px;
        background: #ff2e7a;
        border: 2px solid #120810;
        box-shadow: 0 0 10px rgba(255,46,122,.9);
        animation: hwPulse 1.4s ease-in-out infinite;
      }
      @keyframes hwGiftDropIn {
        0%   { transform: translateY(-95vh) rotate(-18deg) scale(0.92); opacity: 0; }
        12%  { opacity: 1; }
        58%  { transform: translateY(14px) rotate(6deg) scale(1.06, 0.94); }
        74%  { transform: translateY(-12px) rotate(-4deg) scale(0.98, 1.03); }
        88%  { transform: translateY(5px) rotate(2deg) scale(1.02, 0.98); }
        100% { transform: translateY(0) rotate(-3deg) scale(1); opacity: 1; }
      }
      @keyframes hwGiftBob {
        0%,100% { transform: translateY(0) rotate(-3deg); }
        50% { transform: translateY(-7px) rotate(3deg); }
      }
      @keyframes hwPulse {
        0%,100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.25); opacity: 0.75; }
      }

      /* Softly Dimmed & Slightly Blurred Overlay over index.html */
      #hw-gift-screen {
        position: fixed;
        inset: 0;
        z-index: 10000;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        background: rgba(8, 3, 10, 0.52) !important;
        backdrop-filter: blur(3px) !important;
        -webkit-backdrop-filter: blur(3px) !important;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity .35s ease;
        font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
        touch-action: none;
      }
      #hw-gift-screen.open {
        opacity: 1;
        pointer-events: auto;
      }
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

      /* Hand-held bouquet wrapper (idle sway + drag tilt) */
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
      .hw-hold-wrap.is-idle {
        animation: hwGentleHold 4.6s ease-in-out infinite;
      }
      .hw-hold-wrap.is-holding {
        animation: none;
        transition: none;
      }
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
        color-scheme: normal;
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
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55);
      }

      /* Tiny subtle close X */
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

      /* Subtle hold-and-tilt hint above save bar */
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
        opacity: 0.9;
        transition: opacity 0.4s ease;
      }
      #hw-hold-hint.hide { opacity: 0; }

      /* Delayed "Save this gift?" prompt */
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
      #hw-save-bar.show {
        opacity: 1;
        transform: translate(-50%, 0);
        pointer-events: auto;
      }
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
        box-shadow: 0 4px 12px rgba(255, 105, 180, 0.45);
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
    const fab = document.createElement('button');
    fab.id = 'hw-gift-fab';
    fab.type = 'button';
    fab.style.background = meta.bg;
    fab.style.borderColor = meta.border;
    fab.style.boxShadow = `0 10px 26px rgba(0,0,0,.52), 0 0 22px ${meta.glow}`;
    fab.innerHTML = `<span>${meta.icon}</span><span class="hw-new-badge"></span>`;
    document.body.appendChild(fab);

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
      startX = e.clientX;
      startY = e.clientY;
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
      fab.style.opacity = '0';
      setTimeout(() => {
        screen.remove();
        fab.remove();
      }, 300);
      if (toastMsg) showMiniToast(toastMsg);
    }

    function openGift() {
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
        audio.autoplay = false;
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

  if (document.body) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
