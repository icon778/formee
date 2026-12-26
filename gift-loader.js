/* =========================================================
   Her' World — Floating Gift Box & Universal Viewer
   File: gift-loader.js
   Supports: html (live sandboxed preview), photo, audio, note
   Box styles: rose, gold, choco, sakura, royal, letter
   ========================================================= */
(function () {
  if (window.__herWorldGiftLoaded) return;
  window.__herWorldGiftLoaded = true;

  const SEEN_KEY = 'formee_seen_gift_ids';
  const BOX_META = {
    rose:   { icon: '🎁', bg: 'linear-gradient(135deg,#ff4d88,#b91c5c)', border: '#ffb3c6', glow: 'rgba(255,77,136,.55)', label: 'Velvet Rose' },
    gold:   { icon: '🎁', bg: 'linear-gradient(135deg,#f5c542,#a86f0c)', border: '#fff2b2', glow: 'rgba(245,197,66,.58)', label: 'Midnight Gold' },
    choco:  { icon: '🍫', bg: 'linear-gradient(135deg,#6d3221,#2c120d)', border: '#e0a987', glow: 'rgba(196,125,90,.5)',  label: 'Chocolate Box' },
    sakura: { icon: '🌸', bg: 'linear-gradient(135deg,#f9a8d4,#be185d)', border: '#fce7f3', glow: 'rgba(249,168,212,.58)',label: 'Sakura Gift' },
    royal:  { icon: '👑', bg: 'linear-gradient(135deg,#7c3aed,#312e81)', border: '#fde68a', glow: 'rgba(167,139,250,.55)',label: 'Royal Crown' },
    letter: { icon: '💌', bg: 'linear-gradient(135deg,#fb7185,#881337)', border: '#fecdd3', glow: 'rgba(251,113,133,.55)',label: 'Love Parcel' }
  };

  function getSeenIds() {
    try {
      return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function markSeen(id) {
    if (!id) return;
    const list = getSeenIds();
    if (!list.includes(id)) {
      list.push(id);
      localStorage.setItem(SEEN_KEY, JSON.stringify(list.slice(-100)));
    }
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
        width: 56px;
        height: 56px;
        border-radius: 18px;
        border: 1.5px solid #ffb3c6;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.65rem;
        cursor: pointer;
        animation: hwGiftBob 2.6s ease-in-out infinite;
        transition: transform .18s ease;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      #hw-gift-fab:active { transform: scale(.92); }
      #hw-gift-fab .hw-gift-dot {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 20px;
        height: 20px;
        padding: 0 5px;
        border-radius: 999px;
        background: #ff2e7a;
        color: #fff;
        font-size: 0.68rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid #120810;
        box-shadow: 0 2px 8px rgba(255,46,122,.7);
      }
      @keyframes hwGiftBob {
        0%,100% { transform: translateY(0) rotate(-3deg); }
        50% { transform: translateY(-7px) rotate(3deg); }
      }
      #hw-gift-modal {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(8, 3, 10, 0.86);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      #hw-gift-modal.open { display: flex; }
      .hw-gift-sheet {
        width: 100%;
        max-width: 480px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        border-radius: 24px;
        overflow: hidden;
        background: linear-gradient(155deg, rgba(38, 16, 33, 0.96), rgba(16, 7, 15, 0.98));
        border: 1px solid rgba(255, 175, 215, 0.32);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.78);
        color: #fde8f2;
        font-family: 'Plus Jakarta Sans', 'Noto Sans Myanmar', sans-serif;
      }
      .hw-gift-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px;
        border-bottom: 1px solid rgba(255, 175, 215, 0.16);
      }
      .hw-gift-title { font-weight: 700; font-size: 0.95rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .hw-gift-close {
        border: 1px solid rgba(255, 175, 215, 0.3);
        background: rgba(255, 105, 180, 0.15);
        color: #fff;
        width: 32px;
        height: 32px;
        border-radius: 999px;
        font-size: 1rem;
        cursor: pointer;
        flex-shrink: 0;
      }
      .hw-gift-body {
        padding: 14px;
        overflow-y: auto;
        flex: 1;
      }
      .hw-gift-iframe {
        width: 100%;
        height: 62vh;
        border: none;
        border-radius: 16px;
        background: #120810;
      }
      .hw-gift-img {
        width: 100%;
        max-height: 62vh;
        object-fit: contain;
        border-radius: 16px;
        display: block;
      }
      .hw-gift-note {
        margin-top: 10px;
        font-size: 0.88rem;
        line-height: 1.7;
        white-space: pre-wrap;
        color: #f8dde9;
      }
      .hw-gift-nav {
        display: flex;
        gap: 8px;
        padding: 10px 14px 14px;
        border-top: 1px solid rgba(255, 175, 215, 0.14);
        justify-content: space-between;
        align-items: center;
      }
      .hw-gift-btn {
        border: 1px solid rgba(255, 175, 215, 0.28);
        background: rgba(255, 105, 180, 0.14);
        color: #fff;
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
      }
      .hw-gift-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    `;
    document.head.appendChild(st);
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function initGiftUI(gifts) {
    if (!Array.isArray(gifts) || !gifts.length) return;
    injectStyles();

    const ordered = [...gifts].reverse(); // newest first
    let currentIndex = 0;

    const latest = ordered[0];
    const meta = BOX_META[latest.boxStyle] || BOX_META.rose;

    // Floating Gift Box Button
    const fab = document.createElement('button');
    fab.id = 'hw-gift-fab';
    fab.type = 'button';
    fab.title = latest.title || 'Open Gift';
    fab.style.background = meta.bg;
    fab.style.borderColor = meta.border;
    fab.style.boxShadow = `0 10px 26px rgba(0,0,0,.5), 0 0 22px ${meta.glow}`;
    fab.innerHTML = `<span>${meta.icon}</span><span class="hw-gift-dot" id="hw-gift-dot" style="display:none"></span>`;

    // Modal Viewer
    const modal = document.createElement('div');
    modal.id = 'hw-gift-modal';
    modal.innerHTML = `
      <div class="hw-gift-sheet" role="dialog" aria-modal="true">
        <div class="hw-gift-head">
          <div class="hw-gift-title" id="hw-gift-title">🎁 Gift</div>
          <button type="button" class="hw-gift-close" id="hw-gift-close">✕</button>
        </div>
        <div class="hw-gift-body" id="hw-gift-body"></div>
        <div class="hw-gift-nav">
          <button type="button" class="hw-gift-btn" id="hw-gift-prev">‹ Older</button>
          <span style="font-size:0.75rem;color:#d9b2c7;" id="hw-gift-counter">1 / ${ordered.length}</span>
          <button type="button" class="hw-gift-btn" id="hw-gift-next">Newer ›</button>
        </div>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(modal);

    function updateDot() {
      const seen = getSeenIds();
      const unread = ordered.filter((g) => !seen.includes(g.id || g.title)).length;
      const dot = document.getElementById('hw-gift-dot');
      if (!dot) return;
      if (unread > 0) {
        dot.style.display = 'flex';
        dot.textContent = unread;
      } else {
        dot.style.display = 'none';
      }
    }

    function renderGift(idx) {
      const g = ordered[idx];
      if (!g) return;
      markSeen(g.id || g.title);
      updateDot();

      const gMeta = BOX_META[g.boxStyle] || BOX_META.rose;
      document.getElementById('hw-gift-title').textContent = `${gMeta.icon} ${g.title || 'Gift For You'}`;
      document.getElementById('hw-gift-counter').textContent = `${idx + 1} / ${ordered.length}`;
      document.getElementById('hw-gift-prev').disabled = idx >= ordered.length - 1;
      document.getElementById('hw-gift-next').disabled = idx <= 0;

      const body = document.getElementById('hw-gift-body');
      body.innerHTML = '';

      if (g.type === 'html') {
        const iframe = document.createElement('iframe');
        iframe.className = 'hw-gift-iframe';
        iframe.setAttribute('sandbox', 'allow-scripts');
        iframe.srcdoc = g.content || '';
        body.appendChild(iframe);
      } else if (g.type === 'photo') {
        const img = document.createElement('img');
        img.className = 'hw-gift-img';
        img.src = g.media || g.content || '';
        img.alt = g.title || 'Gift Photo';
        body.appendChild(img);
      } else if (g.type === 'audio') {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.autoplay = false;
        audio.style.width = '100%';
        audio.src = g.media || g.content || '';
        body.appendChild(audio);
      }

      const noteText = g.type === 'note' ? (g.content || g.note || '') : (g.note || '');
      if (noteText) {
        const p = document.createElement('div');
        p.className = 'hw-gift-note';
        p.innerHTML = escapeHtml(noteText);
        body.appendChild(p);
      }
    }

    fab.addEventListener('click', () => {
      currentIndex = 0;
      renderGift(currentIndex);
      modal.classList.add('open');
    });

    document.getElementById('hw-gift-close').addEventListener('click', () => {
      modal.classList.remove('open');
      document.getElementById('hw-gift-body').innerHTML = '';
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('open');
        document.getElementById('hw-gift-body').innerHTML = '';
      }
    });

    document.getElementById('hw-gift-prev').addEventListener('click', () => {
      if (currentIndex < ordered.length - 1) {
        currentIndex++;
        renderGift(currentIndex);
      }
    });

    document.getElementById('hw-gift-next').addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
        renderGift(currentIndex);
      }
    });

    updateDot();
  }

  function start() {
    fetch(`gifts.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => initGiftUI(list))
      .catch(() => {});
  }

  if (document.body) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
