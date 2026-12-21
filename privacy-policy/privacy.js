// The policy and all section links work without JavaScript.
(() => {
  const year = document.querySelector('[data-cpf-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  const menu = document.querySelector('.policy-toc details');
  if (!menu) return;

  const compact = window.matchMedia('(max-width: 880px)');
  const setLayout = () => { menu.open = !compact.matches; };
  setLayout();
  compact.addEventListener('change', setLayout);
  menu.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a[href^="#"]')) menu.open = false;
  });

  const entries = Array.from(menu.querySelectorAll('nav a'), link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(entry => entry.section);
  if (!entries.length) return;

  let current;
  let pending = false;
  function highlight() {
    pending = false;
    if (!menu.open) return;
    let active = entries[0];
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top > 132) break;
      active = entry;
    }
    if (active === current) return;
    if (current) current.link.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'location');
    current = active;
  }
  function requestHighlight() {
    if (!pending && menu.open) {
      pending = true;
      window.requestAnimationFrame(highlight);
    }
  }
  window.addEventListener('scroll', requestHighlight, { passive: true });
  window.addEventListener('resize', requestHighlight);
  menu.addEventListener('toggle', requestHighlight);
  highlight();
})();
