(() => {
  "use strict";
  const main = document.querySelector("main.ws");
  if (!main) return;
  const finder = main.querySelector("#kid-find");
  if (finder) {
    finder.hidden = false;
    finder.addEventListener("submit", event => {
      event.preventDefault();
      const level = finder.elements.level.value;
      const subject = finder.elements.subject.value;
      if (level) location.assign("/worksheets/" + level + "/" + (subject ? subject + "/" : ""));
    });
  }

  const filters = main.querySelector("[data-filters]");
  if (filters) {
    const field = filters.querySelector("input");
    const buttons = [...filters.querySelectorAll("[data-filter]")];
    const cards = [...main.querySelectorAll("[data-subject]")];
    const result = filters.querySelector("[role=status]");
    const clear = filters.querySelector("[data-clear]");
    const normal = t => t.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
    const terms = text => normal(text).split(" ").filter(Boolean).map(t =>
      t.length > 3 && t.endsWith("s") && !["maths","class"].includes(t) ? t.slice(0,-1) : t);
    const index = cards.map(card => terms(card.dataset.subject+" "+card.dataset.keywords+" "+card.querySelector("h3").textContent));
    let choice = "all";
    function update() {
      let total = 0;
      const words = terms(field.value);
      cards.forEach((card,i) => {
        card.hidden = !(choice === "all" || choice === card.dataset.subject) ||
          !words.every(word => index[i].some(term => term.startsWith(word)));
        if (!card.hidden) total++;
      });
      buttons.forEach(button => button.setAttribute("aria-pressed",String(choice === button.dataset.filter)));
      result.textContent = total ? "Showing "+total+" of "+cards.length+" worksheets" : "No worksheets found. Try another topic or clear the filters.";
      clear.hidden = !field.value && choice === "all";
    }
    buttons.forEach(button => button.addEventListener("click", () => { choice = button.dataset.filter; update(); }));
    clear.addEventListener("click",() => {choice = "all"; field.value = ""; update(); field.focus();});
    field.addEventListener("input",update);
    filters.hidden = false;
    update();
  }

  const sheets = [...main.querySelectorAll(".ws-sheet")];
  if (!sheets.length) return;
  let selected;
  function choose() {
    const active = selected || sheets.find(s => "#"+s.id === location.hash) || sheets[0];
    sheets.forEach(s => s.classList.toggle("ws-print",s === active));
  }
  function reset() {
    selected = undefined;
    sheets.forEach(s => s.classList.remove("ws-print"));
  }
  window.addEventListener("beforeprint",choose);
  window.addEventListener("afterprint",reset);
  sheets.forEach(sheet => {
    const button = sheet.querySelector("[data-print]");
    button.hidden = false;
    button.addEventListener("click", () => {
      selected = sheet;
      choose();
      window.print();
    });
  });
})();
