(() => {
  const TITLE = 'вход через мессенджер max';
  const SELECTOR = '#modal, .modal, [role="dialog"], dialog, .yui3-widget';
  const observed = new WeakSet();
  let pending = false;

  function dismiss(el) {
    if (!el.isConnected) return;
    if (el.matches('[data-region="modal-container"]') && !el.classList.contains('show')) return;
    const close = el.querySelector('[data-action="hide"], [data-dismiss="modal"], [aria-label="Закрыть"], .close, .yui3-widget-hd .yui3-button');
    if (close) close.click();
    else el.remove();
  }

  function observe(root) {
    if (observed.has(root)) return;
    observed.add(root);
    new MutationObserver(scheduleScan).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  }

  function scan(root) {
    observe(root);
    if (root instanceof ShadowRoot) {
      // The Dekanat dialog is drawn as a PNG in a closed shadow root.
      // Match the known image instead of removing unrelated shadow dialogs.
      const styles = Array.from(root.querySelectorAll('style'), style => style.textContent).join('');
      const marker = 'iVBORw0KGgoAAAANSUhEUgAACCAAAAM0CAYAAABgFsGhAAEAAElEQVR42uzdd7QkRdmA8WeXJWcQCaIE5QXEQFDMiJGgIAIqBkAUFXPAjDmiIILhQzBhBgQEQQFBxIQIKmACXkEkKDnntPv90b26zM7s3umamTvh+Z1zD+zMdKjq6uqq6goz5syZgyRJkiRJkiRJkiRJ';
      const dialog = root.querySelector('dialog');
      if (styles.includes(marker)) {
        if (dialog) dialog.close();
        root.host.remove();
        return;
      }
    }
    for (const el of root.querySelectorAll(SELECTOR)) {
      const text = (el.textContent || '').toLowerCase();
      if (text.includes(TITLE) && text.includes('привязать')) dismiss(el);
    }
    for (const el of root.querySelectorAll('*')) {
      const shadow = chrome.dom?.openOrClosedShadowRoot(el) || el.shadowRoot;
      if (shadow) scan(shadow);
      if (!/^(H[1-6]|DIV|SPAN)$/.test(el.tagName) && el.getAttribute('role') !== 'heading') continue;
      if (!(el.textContent || '').toLowerCase().includes(TITLE)) continue;
      if (Array.from(el.children).some(child => (child.textContent || '').toLowerCase().includes(TITLE))) continue;
      let parent = el.parentElement;
      while (parent && parent !== document.body) {
        if ((parent.textContent || '').toLowerCase().includes('привязать')) {
          dismiss(parent);
          break;
        }
        parent = parent.parentElement;
      }
    }
  }

  function scheduleScan() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; scan(document); });
  }

  observe(document);
  setInterval(scheduleScan, 2000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleScan, { once: true });
  else scheduleScan();
})();
