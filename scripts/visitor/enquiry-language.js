// Carry only the public enquiry category across language changes.
{
  const trigger = document.querySelector('[data-open-order]');
  const standard = trigger ? '#enquiry' : '#enquiry-title';
  const trade = '#enquiry-trade';
  const links = Array.from(document.querySelectorAll(
    trigger ? '#review-content a[data-lang]' : '.info-shell .locales a[hreflang]'
  ));
  const isEnquiry = () => location.hash === standard || location.hash === trade;
  const hasDraft = () => Array.from(orderForm.querySelectorAll('input:not([type=hidden]), textarea'))
    .some(field => field.value.trim());
  function syncLinks() {
    if (!trigger || isEnquiry()) {
      for (const link of links) link.hash = isEnquiry() ? location.hash : '';
    }
  }
  function markEnquiry() {
    const next = orderType.value === 'Professionnel' ? trade : standard;
    if (location.hash !== next) history.replaceState(history.state, '', next);
    syncLinks();
  }
  function restoreEnquiry() {
    if (!isEnquiry() || document.body.hasAttribute('data-check')) return;
    if (!hasDraft()) {
      orderType.value = location.hash === trade ? 'Professionnel' : 'Particulier';
      updateOrderVat();
    }
    if (trigger && orderPanel.hidden) setOrderOpen(true);
    syncLinks();
  }
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !hasDraft()) return;
      if (!window.confirm(__DISCARD_PROMPT__)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
  }
  orderType.addEventListener('change', markEnquiry);
  orderForm.addEventListener('input', () => { if (!isEnquiry()) markEnquiry(); });
  orderForm.addEventListener('reset', () => queueMicrotask(() => { if (isEnquiry()) markEnquiry(); }));
  if (trigger) {
    orderPanel.addEventListener('enquiry-toggled', () => {
      if (!orderPanel.hidden) markEnquiry();
      else if (isEnquiry()) {
        history.replaceState(history.state, '', '#points-de-vente');
        document.dispatchEvent(new Event('review-nav'));
      }
    });
    document.addEventListener('review-entered', restoreEnquiry);
    document.addEventListener('review-nav', syncLinks);
  } else {
    restoreEnquiry();
  }
  window.addEventListener('hashchange', () => { restoreEnquiry(); syncLinks(); });
}
