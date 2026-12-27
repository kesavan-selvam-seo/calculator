(() => {
  const field = document.getElementById('find');
  const groups = document.querySelectorAll('#directory section');
  field.hidden = false;
  field.addEventListener('input', () => {
    const words = field.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const section of groups) {
      const heading = section.querySelector('h3').textContent;
      let visible = 0;
      for (const a of section.querySelectorAll('a')) {
        const text = (heading+' '+a.textContent+' '+a.pathname).toLowerCase();
        a.hidden = !words.every(w => text.includes(w));
        if (!a.hidden) visible++;
      }
      section.hidden = !visible;
      count += visible;
    }
    document.getElementById('count').textContent = count ? count+' of 76 topics' : 'No topics found. Try a shorter search.';
  });
})();
