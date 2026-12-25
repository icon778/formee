(function () {
  const CACHE_KEY = 'formee_active_theme';

  function injectCSS(href) {
    if (!href) return;
    const old = document.getElementById('dynamic-theme-css');
    if (old) old.remove();
    const link = document.createElement('link');
    link.id = 'dynamic-theme-css';
    link.rel = 'stylesheet';
    link.href = `${href}?t=${Date.now()}`;
    document.head.appendChild(link);
  }

  function injectJS(src) {
    if (!src) return;
    const old = document.getElementById('dynamic-theme-js');
    if (old) old.remove();
    const s = document.createElement('script');
    s.id = 'dynamic-theme-js';
    s.src = `${src}?t=${Date.now()}`;
    document.body.appendChild(s);
  }

  function clearCustomTheme() {
    document.getElementById('dynamic-theme-css')?.remove();
    document.getElementById('dynamic-theme-js')?.remove();
    document.body?.removeAttribute('data-theme');
  }

  async function loadActiveTheme() {
    try {
      const [activeRes, listRes] = await Promise.all([
        fetch(`theme.json?t=${Date.now()}`, { cache: 'no-store' }),
        fetch(`themes/index.json?t=${Date.now()}`, { cache: 'no-store' })
      ]);
      if (!activeRes.ok || !listRes.ok) return;

      const activeData = await activeRes.json();
      const themes = await listRes.json();
      const themeId = (activeData && activeData.theme) || 'default';
      localStorage.setItem(CACHE_KEY, themeId);

      if (themeId === 'default') {
        clearCustomTheme();
        return;
      }

      const found = Array.isArray(themes) ? themes.find(t => t.id === themeId) : null;
      if (!found) {
        clearCustomTheme();
        return;
      }

      document.body?.setAttribute('data-theme', found.id);
      if (found.css) injectCSS(found.css);
      if (found.js) injectJS(found.js);
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadActiveTheme);
  } else {
    loadActiveTheme();
  }
})();
