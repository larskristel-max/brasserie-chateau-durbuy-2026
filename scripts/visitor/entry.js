(() => {
  const panel = document.getElementById('age-entry');
  const content = document.getElementById('review-content');
  const enter = document.getElementById('age-enter');
  const ageKey = 'brasserie-age-18';
  function confirmed() {
    try { return window.sessionStorage.getItem(ageKey) === 'yes'; }
    catch { return false; }
  }
  const languages = [...panel.querySelectorAll('.locales a')];
  const routes = new Set([location.pathname, ...languages.map(link => link.pathname)]);
  for (const link of content.querySelectorAll('a[href][hreflang],a[href][data-lang]')) {
    if (routes.has(link.pathname) && !link.closest('.modal-lang-switcher')) languages.push(link);
  }
  function destination() {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); }
    catch { return null; }
    return content.contains(target) ? target : null;
  }
  function preserveFragment() {
    const hash = destination() ? location.hash : '';
    for (const link of languages) link.hash = hash;
  }
  window.addEventListener('hashchange', preserveFragment);
  document.addEventListener('review-nav', preserveFragment);

  function lock() {
    document.body.setAttribute('data-check', '');
    content.inert = true;
    panel.hidden = false;
    document.dispatchEvent(new Event('review-locked'));
    preserveFragment();
    panel.scrollTop = 0;
    panel.focus({preventScroll:true});
  }
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.querySelector('.choices a').click();
    }
    if (event.key !== 'Tab') return;
    const items = panel.querySelectorAll('a[href],button:not([hidden])');
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && [panel, first].includes(document.activeElement)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  function reveal(keyboard = false) {
    preserveFragment();
    panel.hidden = true;
    content.inert = false;
    document.body.removeAttribute('data-check');
    document.dispatchEvent(new Event('review-entered'));
    const close = content.querySelector('#contactModal[data-open="true"] .contact-modal-close');
    const fragment = destination();
    const target = close || fragment || content.querySelector('main h1') ||
      content.querySelector('h1') || content.querySelector('main');
    if (target) {
      if (!target.matches('a,button,input,textarea,select,[tabindex]')) target.tabIndex = -1;
      // A pointer arrival should not frame the whole display heading.
      if (!fragment && target.matches('h1')) {
        target.toggleAttribute('data-auto-heading', !keyboard);
        target.addEventListener('blur', () => target.removeAttribute('data-auto-heading'), {once:true});
      }
      target.focus({preventScroll:true});
    }
    if (!close && fragment) fragment.scrollIntoView({behavior:'instant'});
    else window.scrollTo({top:0,behavior:'instant'});
    window.dispatchEvent(new Event('resize'));
  }
  enter.addEventListener('click', event => {
    if (!event.isTrusted || panel.hidden) return;
    try { window.sessionStorage.setItem(ageKey, 'yes'); }
    catch { /* The visitor can still enter this document. */ }
    reveal(event.detail === 0);
  });
  enter.hidden = false;
  function checkEntry() {
    if (confirmed()) reveal();
    else lock();
  }
  checkEntry();
  // Native fragment scrolling can move focus back to body after parsing.
  function restorePanelFocus() {
    if (!panel.hidden && !panel.contains(document.activeElement)) panel.focus({preventScroll:true});
  }
  window.addEventListener('load', () => requestAnimationFrame(restorePanelFocus), {once:true});
  window.addEventListener('hashchange', restorePanelFocus);
  // Cover the page before a cache snapshot and recheck on restoration.
  window.addEventListener('pagehide', event => { if (event.persisted) lock(); });
  window.addEventListener('pageshow', event => { if (event.persisted) checkEntry(); });
})();
