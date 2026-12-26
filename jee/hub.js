(() => {
  const hub = document.getElementById('jh');
  const options = hub.querySelector('.switches');
  const buttons = [...options.querySelectorAll('button')];
  function showRoute(selected) {
    for (const button of buttons) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    }
  }
  for (const button of buttons) button.addEventListener('click', () => showRoute(button));
  showRoute(buttons[0]);
  options.hidden = false;

  const mobile = document.getElementById('mobile-nav');
  mobile.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) mobile.open = false;
  });

  const sections = [...hub.querySelectorAll('article > section')];
  const links = [...hub.querySelectorAll('.toc a')];
  let current;
  function setActive() {
    let id = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top > 140) break;
      id = section.id;
    }
    if (id === current) return;
    current = id;
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  setActive();
  window.addEventListener('scroll', setActive, {passive: true});
  window.addEventListener('resize', setActive);
})();
