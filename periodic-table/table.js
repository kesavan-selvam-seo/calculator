(() => {
  const dataNode = document.getElementById('pt-data');
  if (!dataNode) return;
  const elements = JSON.parse(dataNode.textContent);
  const input = document.getElementById('pt-search');
  const results = document.getElementById('pt-results');
  const status = document.getElementById('pt-status');
  const detail = document.getElementById('pt-detail');
  const cells = [...document.querySelectorAll('.pt-cell')];
  function showElement(number, scroll) {
    const e = elements.find(item => item.number === number);
    if (!e) return;
    detail.replaceChildren();
    const heading = document.createElement('p');
    const name = document.createElement('strong');
    name.textContent = `${e.name} (${e.symbol}) · Atomic number ${e.number}`;
    heading.append(name);
    const facts = document.createElement('p');
    facts.textContent = `${e.category} · Period ${e.period} · Reference mass ${e.atomic_mass} u`;
    const config = document.createElement('p');
    config.textContent = `Electron configuration: ${e.configuration || 'Not available'}`;
    detail.append(heading, facts, config);
    if (number <= 20) {
      const a = document.createElement('a');
      a.href = `/periodic-table/${e.name.toLowerCase()}/`;
      a.textContent = `Read the ${e.name} study guide`;
      detail.append(a);
    }
    if (scroll) document.querySelector('.pt-selected').scrollIntoView({block:'nearest', behavior:'smooth'});
  }
  function filter() {
    const term = input.value.trim().toLowerCase();
    const matches = elements.filter(e => !term || e.name.toLowerCase().includes(term) || e.symbol.toLowerCase() === term || String(e.number) === term);
    const numbers = new Set(matches.map(e => e.number));
    cells.forEach(cell => {
      const match = numbers.has(Number(cell.dataset.number));
      cell.style.visibility = match ? '' : 'hidden';
      cell.tabIndex = match ? 0 : -1;
    });
    status.textContent = term ? `${matches.length} matching element${matches.length === 1 ? '' : 's'}.` : 'Showing all 118 elements.';
    results.replaceChildren();
    results.hidden = !term || !matches.length;
    if (term) matches.forEach(e => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${e.number} · ${e.symbol} ${e.name}`;
      b.addEventListener('click', () => showElement(e.number, true));
      results.append(b);
    });
  }
  input.addEventListener('input', filter);
  document.getElementById('pt-clear').addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
  cells.filter(cell => cell.tagName === 'BUTTON').forEach(cell => cell.addEventListener('click', () => showElement(Number(cell.dataset.number), true)));
})();
