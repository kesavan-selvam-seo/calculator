(() => {
  'use strict';
  const root = document.getElementById('jm');
  if (!root) return;
  const byId = id => document.getElementById(id);
  const findAll = selector => Array.from(root.querySelectorAll(selector));

  // Both calendars and all resource links are present in the original HTML.
  const sessions = findAll('[data-month]');
  function showMonth(which) {
    sessions.forEach(button => {
      const selected = button.dataset.month === which;
      button.setAttribute('aria-pressed',String(selected));
      byId(button.getAttribute('aria-controls')).hidden = !selected;
    });
  }
  sessions.forEach(button => button.addEventListener('click', () => showMonth(button.dataset.month)));
  showMonth(Date.now() >= Date.parse('2027-01-29T00:00:00+05:30') ? '2' : '1');
  root.querySelector('.switches').hidden = false;

  // Keep the dated notice in the guide after the highlighted deadlines pass.
  if (Date.now()>=Date.parse('2027-01-06T00:00:00+05:30')) root.querySelector('.dates-headline').hidden=true;

  const checks = findAll('#jee-check input');
  function updateList() {
    const count = checks.filter(el => el.checked).length;
    byId('jee-count').textContent = count+' of '+checks.length+' ready';
    byId('jee-fill').value = count;
  }
  byId('clear-list').hidden = false;
  byId('clear-list').addEventListener('click', () => {
    checks.forEach(box => box.checked = false);
    updateList();
  });
  checks.forEach(box => box.addEventListener('change',updateList));
  updateList();

  const score = byId('score'), out = byId('estimate');
  score.hidden = false;
  score.addEventListener('input', () => {out.textContent='';});
  score.addEventListener('submit', e => {
    e.preventDefault();
    const values=[byId('correct'),byId('wrong')].map(el => el.valueAsNumber);
    const [right,wrong]=values, skipped=75-right-wrong;
    const error = values.some(n=>!Number.isInteger(n)||n<0||n>75)
      ? 'Enter a whole number from 0 to 75 in each box.'
      : skipped<0 ? 'Correct and incorrect answers together cannot exceed 75.' : '';
    out.classList.toggle('error',Boolean(error));
    out.textContent=error||'Estimated marks: '+(4*right-wrong)+' / 300 · '+skipped+' unanswered';
  });

  const box = byId('filter'), reset=byId('reset-filter');
  const groups = findAll('.group').map(group => ({
    group, label:group.querySelector('summary span').textContent,
    items:Array.from(group.querySelectorAll('a')), wasOpen:group.open
  }));
  const normalise = text => text.toLowerCase().replace(/\bjee\s*mains?\b/g,'')
    .replace(/previous\s+year\s+questions?|pyqs?/g,'pyq').replace(/maths\b/g,'mathematics')
    .replace(/application form/g,'application registration form').replace(/[^a-z0-9]+/g,' ').trim();
  let searching=false;
  function filterGuides() {
    const term = normalise(box.value);
    const words = term ? term.split(' ') : [];
    let matches=0;
    groups.forEach(({group,label,items},i) => {
      if (!searching && term) groups[i].wasOpen=group.open;
      let count=0;
      items.forEach(link=>{
        const text=normalise(label+' '+link.textContent+' '+link.getAttribute('href').replace('/jee-main/',''));
        link.hidden=!words.every(word=>text.includes(word));
        if(!link.hidden) count++;
      });
      group.querySelector('summary small').textContent=count;
      group.hidden=count===0;
      if(term)group.open=count>0;
      else if(searching)group.open=groups[i].wasOpen;
      matches+=count;
    });
    searching=Boolean(term);
    reset.hidden=!box.value;
    byId('matches').textContent= !box.value ? '' : matches===0
      ? 'No guides found. Try a subject, exam date or score.'
      : matches+(matches===1?' matching guide':' matching guides');
  }
  box.parentElement.hidden=false;
  box.addEventListener('input',filterGuides);
  reset.addEventListener('click',()=>{ box.value='';filterGuides();box.focus(); });
  function openDeepLink() {
    const target=byId(location.hash.slice(1));
    if (!target || !target.matches('#directory .group')) return;
    if (searching) {box.value='';filterGuides();}
    target.open=true;
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',openDeepLink);
  openDeepLink();

  const anchors=findAll('.toc a'), sections=findAll('article > section');
  const drawer=byId('mobile-nav');
  anchors.forEach(a=>a.addEventListener('click',()=>{drawer.open=false;}));
  let current='',scheduled=false;
  function updateNav() {
    scheduled=false;
    let id=sections[0].id;
    for(const section of sections) {
      if(section.getBoundingClientRect().top>innerHeight*.32) break;
      id=section.id;
    }
    if(innerHeight+scrollY >= document.documentElement.scrollHeight-8) id=sections.at(-1).id;
    if(id===current)return;
    current=id;
    anchors.forEach(a=>{
      if(a.hash==='#'+id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateNav);}},{passive:true});
  updateNav();
  const copy=byId('cb12-copy');
  if(navigator.clipboard) {
    copy.hidden=false;
    const label=copy.lastChild;
    copy.addEventListener('click', async()=>{
      try{await navigator.clipboard.writeText(document.querySelector('link[rel=canonical]').href);label.textContent=' Copied';}
      catch{label.textContent=' Copy unavailable';}
      setTimeout(()=>label.textContent=' Copy link',2500);
    });
  }
  if(byId('year'))byId('year').textContent=new Date().getFullYear();
})();
