
(() => {
  const menu = document.querySelector('#nav > details.mobile-nav');
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !menu.open) return;
    if (!event.target.matches('summary.menu-toggle, a[href]') || event.target.closest('details') !== menu) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary.menu-toggle').focus();
  });
})();
