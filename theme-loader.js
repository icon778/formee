/* =========================================================
   Her' World — Instant Theme Loader (Zero Flash on Refresh)
   File: theme-loader.js
   ========================================================= */
(function () {
  const THEME_CACHE_KEY = 'formee_active_theme';
  const CSS_CACHE_KEY = 'formee_active_theme_css';
  const JS_CACHE_KEY = 'formee_active_theme_js';
  const LINK_ID = 'her-active-theme-css';
  const SCRIPT_ID = 'her-active-theme-js';
  const GUARD_ID = 'her-theme-guard';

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
    style.textContent = 'html.her-theme-loading body { opacity: 0 !important; } html body { transition: opacity 0.14s ease; }';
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
  if (cachedTheme && cachedTheme !== 'default' && cachedCss) {
    addGuard();
    injectCss(cachedCss, removeGuard);
    if (cachedJs) injectJs(cachedJs);
  } else if (!cachedTheme) {
    // ပထမဆုံးအကြိမ် ဖွင့်သူအတွက် ခနလေးဖုံးထားပြီး theme.json ဖတ်မယ်
    addGuard();
  }

  // ---- Step 2: နောက်ကွယ်မှာ Admin ပြောင်းထားလား GitHub/Vercel ကနေ စစ်မယ် ----
  const ts = Date.now();
  Promise.all([
    fetch(`theme.json?t=${ts}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { theme: 'default' })),
    fetch(`themes/index.json?t=${ts}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : []))
  ])
    .then(([activeCfg, list]) => {
      const activeId = (activeCfg && activeCfg.theme) || 'default';
      const themes = Array.isArray(list) ? list : [];
      const found = themes.find((t) => t.id === activeId);
      const nextCss = found && found.css ? found.css : '';
      const nextJs = found && found.js ? found.js : '';

      localStorage.setItem(THEME_CACHE_KEY, activeId);
      localStorage.setItem(CSS_CACHE_KEY, nextCss);
      localStorage.setItem(JS_CACHE_KEY, nextJs);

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
