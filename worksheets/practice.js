(() => {
  "use strict";
  const root = document.querySelector("main.ws");
  if (!root) return;
  const finder = root.querySelector("#kid-find");
  if (finder) {
    const {level, subject} = finder.elements;
    const activities = subject.querySelector('option[value="activities"]');
    function sync() {
      activities.disabled = /^class-[2-5]$/.test(level.value);
      if (activities.disabled && subject.value === "activities") subject.value = "";
    }
    level.addEventListener("change",sync);
    window.addEventListener("pageshow",sync);
    sync();
    return;
  }
  function answer(raw, key, capitals) {
    let v = raw.trim().replace(/[’‘]/g,"'").replace(/\s*\/\s*/g,"/").replace(/−/g,"-").replace(/\s+/g," ");
    if (!v) return "blank";
    if (/^\d{2}:\d{2}$/.test(key) && /^\d:\d{2}$/.test(v)) v = "0" + v;
    if (/^\d+(?:\.\d+)?$/.test(key) && /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(v)) {
      return Number(v.replace(/,/g,"")) === Number(key) ? "yes" : "retry";
    }
    return (capitals ? v === key : v.toLowerCase() === key.toLowerCase()) ? "yes" : "retry";
  }
  for (const sheet of root.querySelectorAll("article.ws-sheet")) {
    const key = [...sheet.querySelectorAll(".key li")].map(el => el.textContent.trim());
    const rows = [...sheet.querySelectorAll(".problems li")];
    if (!key.length || key.length !== rows.length) continue;
    const self = sheet.hasAttribute("data-review");
    const caps = sheet.hasAttribute("data-case");
    const panel = sheet.querySelector(".check-tools");
    const report = panel.querySelector("[role=status]");
    function empty(point) {
      point.removeAttribute("data-state");
      point.lastElementChild.textContent = "";
      point.firstElementChild.removeAttribute("aria-invalid");
      report.textContent = "";
    }
    const fields = rows.map((row,i) => {
      const label = row.querySelector(".prompt");
      label.id = sheet.id+"-task-"+i;
      const box = document.createElement("div");
      box.className = "practice-field";
      const field = document.createElement("input");
      field.setAttribute("aria-label","Your answer to question "+(i+1));
      field.setAttribute("aria-describedby",label.id);
      field.type = "text";
      field.autocomplete = "off";
      field.spellcheck = false;
      field.setAttribute("autocapitalize","off");
      field.maxLength = 110;
      field.placeholder = self ? "Your response" : "Answer";
      const feedback = document.createElement("small");
      box.append(field,feedback);
      row.append(box);
      field.addEventListener("input",() => empty(box));
      return field;
    });
    sheet.classList.add("ready");
    panel.hidden = false;
    const notes = sheet.querySelector(".key");
    panel.querySelector("[data-check]").addEventListener("click",() => {
      if (self) {
        notes.open = true;
        report.textContent = "Compare the meaning of each response with the sample answers below.";
        return;
      }
      let total=0,blank=0;
      fields.forEach((field,i) => {
        const state = answer(field.value,key[i],caps);
        const box = field.parentElement;
        box.dataset.state = state;
        box.lastElementChild.textContent = {blank:"Unanswered",yes:"Correct",retry:"Try again"}[state];
        field.setAttribute("aria-invalid",String(state==="retry"));
        total += Number(state==="yes");
        blank += Number(state==="blank");
      });
      report.textContent = total+" of "+fields.length+" correct. "+(total===fields.length ? "Well done!" : blank+" unanswered. Review the marked questions or open the key below.");
    });
    panel.querySelector("[data-reset]").addEventListener("click",() => {
      fields.forEach(field => { field.value = ""; empty(field.parentElement); });
      notes.open = false;
      fields[0].focus();
    });
  }
})();
