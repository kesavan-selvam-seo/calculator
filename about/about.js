/* The marks example stays on this page and works without an account. */
(() => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const demo = document.querySelector('.about-demo');
  if (!demo) return;
  const marks = demo.querySelector('#about-marks');
  const answer = demo.querySelector('#about-answer');
  const method = demo.querySelector('#about-method');
  const score = demo.querySelector('#about-score');
  const tiles = demo.querySelectorAll('.demo-squares i');
  const total = Number(marks.max);

  function update() {
    const value = Number(marks.value);
    score.textContent = value + ' out of ' + total;
    marks.setAttribute('aria-valuetext', score.textContent);
    method.textContent = value + ' ÷ ' + total + ' × 100';
    answer.value = Math.round(value * 100 / total) + '%';
    tiles.forEach((tile, index) => tile.classList.toggle('filled', index < value));
  }

  marks.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
  demo.querySelector('.demo-controls').hidden = false;
})();
