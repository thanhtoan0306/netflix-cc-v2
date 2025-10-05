(() => {
  const OVERLAY_ID = 'ncc-overlay';
  const PINYIN_ID = 'ncc-overlay-pinyin';

  function ensureOverlay() {
    let overlay = document.getElementById(OVERLAY_ID);
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = OVERLAY_ID;
      document.documentElement.appendChild(overlay);
    }
    let pinyin = document.getElementById(PINYIN_ID);
    if (!pinyin) {
      pinyin = document.createElement('div');
      pinyin.id = PINYIN_ID;
      overlay.insertAdjacentElement('afterend', pinyin);
    }
    return overlay;
  }

  function setOverlayText(text) {
    const overlay = ensureOverlay();
    let py = '';
    if (window.pinyinPro && typeof window.pinyinPro.pinyin === 'function') {
      try {
        py = window.pinyinPro.pinyin(text || '', { toneType: 'mark', type: 'string' });
      } catch (_) {}
    }
    overlay.textContent = py || '';

    // Hide secondary pinyin line if present since overlay now shows pinyin
    const pinyinEl = document.getElementById(PINYIN_ID);
    if (pinyinEl) {
      pinyinEl.textContent = '';
      pinyinEl.style.display = 'none';
    }
  }

  function applySettings({ hidden, fontSize, opacity }) {
    const overlay = ensureOverlay();
    if (typeof hidden === 'boolean') {
      overlay.classList.toggle('ncc-hidden', hidden);
    }
    if (typeof fontSize === 'number') {
      overlay.style.setProperty('--ncc-font-size', fontSize + 'px');
    }
    if (typeof opacity === 'number') {
      overlay.style.setProperty('--ncc-bg-opacity', String(opacity));
    }
  }

  function loadSettingsAndApply() {
    chrome.storage.sync.get(['nccHidden', 'nccFontSize', 'nccOpacity'], (res) => {
      applySettings({
        hidden: Boolean(res.nccHidden),
        fontSize: typeof res.nccFontSize === 'number' ? res.nccFontSize : undefined,
        opacity: typeof res.nccOpacity === 'number' ? res.nccOpacity : undefined,
      });
    });
  }

  function findNetflixSubtitleRoot() {
    const candidates = [
      '.player-timedtext',
      '.player-timedtext-text-container',
      '.player-timedtext-tray',
      '[data-uia="player-subs-title"]',
      'video + div'
    ];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return document.body || document.documentElement;
  }

  function extractCaptionTextFromNode(node) {
    const textNodes = [];
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT, null);
    while (walker.nextNode()) {
      const el = walker.currentNode;
      if (!(el instanceof HTMLElement)) continue;
      const computed = getComputedStyle(el);
      if (computed.visibility === 'hidden' || computed.display === 'none' || computed.opacity === '0') continue;
      if (el.childElementCount === 0 && el.textContent && el.textContent.trim()) {
        textNodes.push(el.textContent.trim());
      }
    }
    return textNodes.join(' ').replace(/\s+/g, ' ').trim();
  }

  function startObservers() {
    const root = findNetflixSubtitleRoot();
    if (!root) return;

    const updateFromRoot = () => {
      const captionSelectors = [
        '.player-timedtext .player-timedtext-text-container',
        '.player-timedtext',
        '[class*="timedtext"]',
        '[data-uia="player-subs-title"]'
      ];
      let text = '';
      for (const sel of captionSelectors) {
        const el = document.querySelector(sel);
        if (el) {
          text = extractCaptionTextFromNode(el);
          if (text) break;
        }
      }
      setOverlayText(text);
    };

    const mo = new MutationObserver(updateFromRoot);
    mo.observe(root, { subtree: true, childList: true, characterData: true });
    setInterval(updateFromRoot, 500);
  }

  function initMessaging() {
    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'NCC_TOGGLE') applySettings({ hidden: Boolean(msg.hidden) });
      if (msg.type === 'NCC_FONT_SIZE') applySettings({ fontSize: Number(msg.value) });
      if (msg.type === 'NCC_OPACITY') applySettings({ opacity: Number(msg.value) });
    });
  }

  function init() {
    ensureOverlay();
    loadSettingsAndApply();
    initMessaging();
    startObservers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();



