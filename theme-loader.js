/* =========================================================
   Her' World — Instant Theme Loader + Built-in PIN Lock
   File: theme-loader.js
   - Preview any theme without changing Admin: ?theme=anniversary
   ========================================================= */
(function () {
  /* ---------------- Built-in PIN Lock (Zero Extra Request) ---------------- */
  (function initPinLock() {
    const PIN_CODE = '8222';
    const SESSION_KEY = 'formee_pin_unlocked';
    const RELOCK_MS = 2500; // Home screen ထွက်ပြီး 2.5s ကျော်မှ ပြန်ဝင်ရင် PIN ပြန်တောင်းမယ်

    const path = location.pathname.replace(/\/+$/, '');
    const isIndex = path === '' || path === '/index.html';
    if (!isIndex) return;

    let hiddenAt = 0;
    let overlay = null;
    let input = '';

    function isUnlocked() {
      try { return sessionStorage.getItem(SESSION_KEY) === '1'; }
      catch { return false; }
    }
    function setUnlocked(val) {
      try {
        if (val) sessionStorage.setItem(SESSION_KEY, '1');
        else sessionStorage.removeItem(SESSION_KEY);
      } catch {}
    }

    const style = document.createElement('style');
    style.id = 'hw-pin-style';
    style.textContent = `
      html.hw-locked, html.hw-locked body {
        overflow: hidden !important;
        background: #120810 !important;
      }
      html.hw-locked body > *:not(#hw-pin-lock) {
        visibility: hidden !important;
      }
      #hw-pin-lock {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 28px 20px max(28px, env(safe-area-inset-bottom));
        background: radial-gradient(circle at 50% 18%, #2e1326 0%, #170a14 55%, #0f060d 100%);
        color: #fff4f8;
        font-family: 'Inter', 'Noto Sans Myanmar', system-ui, -apple-system, sans-serif;
        transition: opacity 0.28s ease, transform 0.28s ease;
        -webkit-user-select: none;
        user-select: none;
        touch-action: manipulation;
      }
      #hw-pin-lock.hw-unlocking {
        opacity: 0;
        transform: scale(1.03);
        pointer-events: none;
      }
      .hw-pin-icon {
        width: 54px;
        height: 54px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        background: linear-gradient(145deg, rgba(244,114,182,0.22), rgba(232,74,146,0.12));
        border: 1px solid rgba(244,114,182,0.35);
        box-shadow: 0 8px 28px rgba(232,74,146,0.22);
        margin-bottom: 14px;
      }
      .hw-pin-title {
        font-size: 22px;
        font-weight: 600;
        letter-spacing: 0.03em;
        color: #ffe8f2;
        margin: 0;
      }
      .hw-pin-sub {
        font-size: 13px;
        color: rgba(255,224,238,0.68);
        margin: 6px 0 26px;
      }
      .hw-pin-dots {
        display: flex;
        gap: 16px;
        margin-bottom: 34px;
      }
      .hw-pin-dots.hw-shake {
        animation: hwPinShake 0.36s ease;
      }
      .hw-pin-dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        border: 1.5px solid rgba(255,212,232,0.45);
        background: transparent;
        transition: background 0.14s ease, border-color 0.14s ease, transform 0.14s ease;
      }
      .hw-pin-dot.filled {
        background: #f472b6;
        border-color: #f9a8d4;
        transform: scale(1.16);
        box-shadow: 0 0 12px rgba(244,114,182,0.65);
      }
      .hw-pin-dots.hw-error .hw-pin-dot {
        background: #fb7185;
        border-color: #fda4af;
        box-shadow: 0 0 12px rgba(251,113,133,0.7);
      }
      .hw-pin-pad {
        display: grid;
        grid-template-columns: repeat(3, 74px);
        gap: 14px 20px;
      }
      .hw-pin-key {
        width: 74px;
        height: 74px;
        border-radius: 50%;
        border: 1px solid rgba(255,220,236,0.14);
        background: rgba(255,255,255,0.06);
        color: #fff6fa;
        font-family: inherit;
        font-size: 25px;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.12s ease, transform 0.08s ease;
      }
      .hw-pin-key:active {
        background: rgba(244,114,182,0.28);
        transform: scale(0.93);
      }
      .hw-pin-key.hw-empty {
        background: transparent;
        border-color: transparent;
        pointer-events: none;
      }
      .hw-pin-key.hw-del {
        font-size: 20px;
        color: rgba(255,220,236,0.82);
      }
      .hw-pin-msg {
        min-height: 18px;
        margin-top: 22px;
        font-size: 12px;
        color: #fda4af;
      }
      @keyframes hwPinShake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-10px); }
        40% { transform: translateX(10px); }
        60% { transform: translateX(-6px); }
        80% { transform: translateX(6px); }
      }
    `;
    (document.head || document.documentElement).appendChild(style);

    function showLock() {
      document.documentElement.classList.add('hw-locked');
      if (overlay) return;

      const mount = () => {
        if (!document.body || overlay) return;
        input = '';

        overlay = document.createElement('div');
        overlay.id = 'hw-pin-lock';
        overlay.innerHTML = `
          <div class="hw-pin-icon">🔒</div>
          <h1 class="hw-pin-title">Her' World</h1>
          <p class="hw-pin-sub">PIN ဂဏန်း ၄ လုံး ရိုက်ထည့်ပါ</p>
          <div class="hw-pin-dots" id="hw-pin-dots">
            <span class="hw-pin-dot"></span>
            <span class="hw-pin-dot"></span>
            <span class="hw-pin-dot"></span>
            <span class="hw-pin-dot"></span>
          </div>
          <div class="hw-pin-pad">
            <button class="hw-pin-key" data-k="1">1</button>
            <button class="hw-pin-key" data-k="2">2</button>
            <button class="hw-pin-key" data-k="3">3</button>
            <button class="hw-pin-key" data-k="4">4</button>
            <button class="hw-pin-key" data-k="5">5</button>
            <button class="hw-pin-key" data-k="6">6</button>
            <button class="hw-pin-key" data-k="7">7</button>
            <button class="hw-pin-key" data-k="8">8</button>
            <button class="hw-pin-key" data-k="9">9</button>
            <button class="hw-pin-key hw-empty" tabindex="-1"></button>
            <button class="hw-pin-key" data-k="0">0</button>
            <button class="hw-pin-key hw-del" data-k="del">⌫</button>
          </div>
          <div class="hw-pin-msg" id="hw-pin-msg"></div>
        `;
        document.body.appendChild(overlay);

        const dotsWrap = overlay.querySelector('#hw-pin-dots');
        const dots = overlay.querySelectorAll('.hw-pin-dot');
        const msgEl = overlay.querySelector('#hw-pin-msg');

        function updateDots() {
          dots.forEach((d, i) => d.classList.toggle('filled', i < input.length));
        }

        function unlock() {
          setUnlocked(true);
          overlay.classList.add('hw-unlocking');
          document.documentElement.classList.remove('hw-locked');
          setTimeout(() => {
            if (overlay) { overlay.remove(); overlay = null; }
          }, 290);
        }

        overlay.querySelector('.hw-pin-pad').addEventListener('click', (e) => {
          const btn = e.target.closest('.hw-pin-key');
          if (!btn) return;
          const k = btn.dataset.k;
          if (!k) return;

          msgEl.textContent = '';
          if (k === 'del') {
            input = input.slice(0, -1);
            updateDots();
            return;
          }
          if (input.length >= 4) return;
          input += k;
          updateDots();

          if (input.length === 4) {
            if (input === PIN_CODE) {
              setTimeout(unlock, 110);
            } else {
              dotsWrap.classList.add('hw-error', 'hw-shake');
              msgEl.textContent = 'PIN မှားနေပါတယ် ပြန်ကြိုးစားပါ';
              if (navigator.vibrate) navigator.vibrate(120);
              setTimeout(() => {
                dotsWrap.classList.remove('hw-error', 'hw-shake');
                input = '';
                updateDots();
              }, 420);
            }
          }
        });
      };

      if (document.body) mount();
      else document.addEventListener('DOMContentLoaded', mount, { once: true });
    }

    if (!isUnlocked()) showLock();

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
      } else if (document.visibilityState === 'visible' && hiddenAt > 0) {
        if (Date.now() - hiddenAt >= RELOCK_MS) {
          setUnlocked(false);
          showLock();
        }
        hiddenAt = 0;
      }
    });
  })();

  /* ---------------- Theme Loader ---------------- */
  const THEME_CACHE_KEY = 'formee_active_theme';
  const CSS_CACHE_KEY = 'formee_active_theme_css';
  const JS_CACHE_KEY = 'formee_active_theme_js';
  const LINK_ID = 'her-active-theme-css';
  const SCRIPT_ID = 'her-active-theme-js';
  const GUARD_ID = 'her-theme-guard';

  const previewThemeId = (new URLSearchParams(location.search).get('theme') || '').trim();
  const cachedTheme = localStorage.getItem(THEME_CACHE_KEY) || '';
  const cachedCss = localStorage.getItem(CSS_CACHE_KEY) || '';
  const cachedJs = localStorage.getItem(JS_CACHE_KEY) || '';

  function removeGuard() {
    const g = document.getElementById(GUARD_ID);
    if (g) g.remove();
    document.documentElement.classList.remove('her-theme-loading');
  }

  function addGuard() {
    if (document.getElementById(GUARD_ID)) return;
    const style = document.createElement('style');
    style.id = GUARD_ID;
    style.textContent = 'html.her-theme-loading:not(.hw-locked) body { opacity: 0 !important; } html body { transition: opacity 0.14s ease; }';
    (document.head || document.documentElement).appendChild(style);
    document.documentElement.classList.add('her-theme-loading');
    // Fail-safe: ဘာပဲဖြစ်ဖြစ် 450ms ကျော်ရင် ပြန်ဖော်ပေးမယ်
    setTimeout(removeGuard, 450);
  }

  function injectCss(href, onDone) {
    let link = document.getElementById(LINK_ID);
    if (!href) {
      if (link) link.remove();
      if (onDone) onDone();
      return;
    }
    if (link && link.getAttribute('data-base-href') === href) {
      if (onDone) onDone();
      return;
    }
    if (link) link.remove();
    link = document.createElement('link');
    link.id = LINK_ID;
    link.rel = 'stylesheet';
    link.setAttribute('data-base-href', href);
    link.href = href;
    if (onDone) {
      link.onload = onDone;
      link.onerror = onDone;
    }
    (document.head || document.documentElement).appendChild(link);
  }

  function injectJs(src) {
    if (!src) return;
    const existing = document.getElementById(SCRIPT_ID);
    if (existing && existing.getAttribute('data-base-src') === src) return;
    if (existing) existing.remove();

    const run = () => {
      const s = document.createElement('script');
      s.id = SCRIPT_ID;
      s.src = src;
      s.defer = true;
      s.setAttribute('data-base-src', src);
      (document.body || document.documentElement).appendChild(s);
    };

    if (document.body) {
      run();
    } else {
      document.addEventListener('DOMContentLoaded', run, { once: true });
    }
  }

  // ---- Step 1: Paint မစခင် Cached Theme ကို ချက်ချင်း ထည့်မယ် ----
  if (previewThemeId) {
    addGuard();
  } else if (cachedTheme && cachedTheme !== 'default' && cachedCss) {
    addGuard();
    injectCss(cachedCss, removeGuard);
    if (cachedJs) injectJs(cachedJs);
  } else if (!cachedTheme) {
    addGuard();
  }

  // ---- Step 2: နောက်ကွယ်မှာ Admin ပြောင်းထားလား GitHub/Vercel ကနေ စစ်မယ် ----
  const ts = Date.now();
  Promise.all([
    previewThemeId
      ? Promise.resolve({ theme: previewThemeId })
      : fetch(`theme.json?t=${ts}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { theme: 'default' })),
    fetch(`themes/index.json?t=${ts}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : []))
  ])
    .then(([activeCfg, list]) => {
      const activeId = (activeCfg && activeCfg.theme) || 'default';
      const themes = Array.isArray(list) ? list : [];
      const found = themes.find((t) => t.id === activeId);
      const nextCss = found && found.css ? found.css : '';
      const nextJs = found && found.js ? found.js : '';

      // Preview mode မဟုတ်မှ localStorage cache ကို update လုပ်မယ်
      if (!previewThemeId) {
        localStorage.setItem(THEME_CACHE_KEY, activeId);
        localStorage.setItem(CSS_CACHE_KEY, nextCss);
        localStorage.setItem(JS_CACHE_KEY, nextJs);
      }

      if (activeId === 'default' || !nextCss) {
        injectCss('', removeGuard);
      } else {
        injectCss(nextCss, removeGuard);
        if (nextJs) injectJs(nextJs);
      }
    })
    .catch(() => {
      removeGuard();
    });

  // Auto-load standalone Gift Box widget on index.html
  if (!document.getElementById('hw-gift-loader-script')) {
    const gs = document.createElement('script');
    gs.id = 'hw-gift-loader-script';
    gs.src = 'gift-loader.js';
    gs.defer = true;
    (document.head || document.documentElement).appendChild(gs);
  }
})();
