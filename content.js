(() => {
  const MAX_LINK_SELECTOR = 'a[href*="/auth/max"]';
  const MODAL_SELECTOR = '#modal, .modal';

  function isMaxModal(el) {
    if (!(el instanceof Element)) return false;
    if (!el.matches(MODAL_SELECTOR)) return false;
    if (el.querySelector(MAX_LINK_SELECTOR)) return true;

    const text = (el.textContent || '').toLowerCase();
    return text.includes('мессенджер max') && text.includes('привязать');
  }

  function removeMaxModals(root = document) {
    let removed = false;

    if (root instanceof Element) {
      const ancestor = root.closest(MODAL_SELECTOR);
      if (ancestor && isMaxModal(ancestor)) {
        dismissModal(ancestor);
        removed = true;
      } else if (isMaxModal(root)) {
        dismissModal(root);
        removed = true;
      }
    }

    if (!removed && root && typeof root.querySelectorAll === 'function') {
      for (const el of root.querySelectorAll(MODAL_SELECTOR)) {
        if (isMaxModal(el)) {
          dismissModal(el);
          removed = true;
        }
      }
    }

    if (removed) {
      if (document.body && document.body.style.overflow === 'hidden') {
        document.body.style.overflow = '';
      }
      if (document.documentElement && document.documentElement.style.overflow === 'hidden') {
        document.documentElement.style.overflow = '';
      }
    }

    return removed;
  }

  function dismissModal(el) {
    const close = el.querySelector('[data-action="hide"]');
    if (close && el.matches('[data-region="modal-container"]')) {
      close.click();
    } else {
      el.remove();
    }
  }

  removeMaxModals(document);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        removeMaxModals(node);
      }
    }
  });

  if (document.documentElement) {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  document.addEventListener('DOMContentLoaded', () => removeMaxModals(document), {
    once: true,
  });
})();
