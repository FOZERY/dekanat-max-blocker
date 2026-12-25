(() => {
  const TITLE = 'вход через мессенджер max';
  const SELECTOR = '#modal, .modal, [role="dialog"], dialog, .yui3-widget';

  function dismiss(el) {
    if (!el.isConnected || el.dataset.maxBlockerHandled) return;
    el.dataset.maxBlockerHandled = 'true';
    const close = el.querySelector('[data-action="hide"], [data-dismiss="modal"], [aria-label="Закрыть"], .close, .yui3-widget-hd .yui3-button');
    if (close) close.click();
    else el.remove();
  }

  function scan() {
    for (const el of document.querySelectorAll(SELECTOR)) {
      const text = (el.textContent || '').toLowerCase();
      if (text.includes(TITLE) && text.includes('привязать')) dismiss(el);
    }

    for (const title of document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"], div, span')) {
      if (!(title.textContent || '').toLowerCase().includes(TITLE)) continue;
      if (Array.from(title.children).some(child => (child.textContent || '').toLowerCase().includes(TITLE))) continue;
      let el = title.parentElement;
      while (el && el !== document.body) {
        const text = (el.textContent || '').toLowerCase();
        if (text.includes('привязать')) {
          dismiss(el);
          break;
        }
        el = el.parentElement;
      }
    }
  }

  let pending = false;
  function scheduleScan() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; scan(); });
  }

  new MutationObserver(scheduleScan).observe(document, { childList: true, subtree: true, characterData: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleScan, { once: true });
  else scheduleScan();
})();
