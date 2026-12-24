(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const data = JSON.parse(byId('pt-data').textContent);
  const query = byId('pt-search'), family = byId('family'), preview = byId('preview');
  const plot = byId('plot'), list = byId('list'), pair = byId('comparison');
  const left = byId('left'), right = byId('right');
  const cells = Array.from(plot.querySelectorAll('.cell'));
  const rows = Array.from(list.querySelectorAll('tbody tr'));
  const families = Array.from(document.querySelectorAll('[data-family]'));
  const aliases = {13:'aluminum',16:'sulphur',55:'cesium',74:'wolfram'};
  const cfg = e => e.configuration.replace(/([spdf])(\d+)/g, '$1<sup>$2</sup>') + (e.number >= 104 ? ' (predicted)' : '');
  const position = e => (e.group ? 'Group ' + e.group : e.category) + ' · Period ' + e.period;
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  let selected = 6, visible = data, listing = matchMedia('(max-width: 799px)').matches;
  function select(e, reveal = false) {
    selected = e.number;
    const index = selected - 1;
    document.querySelectorAll('.stage [aria-pressed=true]').forEach(el => el.setAttribute('aria-pressed','false'));
    cells[index].setAttribute('aria-pressed','true');
    rows[index].querySelector('button').setAttribute('aria-pressed','true');
    const guide = selected <= 110 ? '<a href="/periodic-table/'+e.name.toLowerCase()+'/">Study guide</a>' : '';
    preview.innerHTML = '<div class="emblem '+e.kind+'" aria-hidden="true">'+e.number+'<b>'+e.symbol+'</b>'+e.weight+'</div>'+
      '<div class="facts"><h2>'+e.name+' ('+e.symbol+')</h2><p>Atomic number '+selected+' · '+position(e)+'</p>'+
      '<p>Atomic weight '+(e.weight==='—'?'unassigned':e.weight)+' · Shells '+e.shells.join(', ')+'</p>'+
      '<p>'+cfg(e)+'</p>'+guide+'<button type="button" id="compareThis">Compare '+e.symbol+' →</button></div>';
    if (reveal && (preview.getBoundingClientRect().top < 74 || preview.getBoundingClientRect().bottom > innerHeight))
      preview.scrollIntoView({block:'center',behavior:motion});
  }
  function paint() {
    plot.hidden = listing || !visible.length;
    list.hidden = !listing || !visible.length;
    preview.hidden = !visible.length;
    byId('empty').hidden = visible.length > 0;
    byId('hint').hidden = visible.length === 0;
    byId('hint').textContent = listing ? 'Select a name for details. Scroll across for more properties.' :
      (plot.scrollWidth>plot.clientWidth ? 'Scroll sideways to see all 18 groups.' : 'Groups run down the columns. Periods run across the rows.');
    document.querySelector('.stage').classList.toggle('listing',listing);
    byId('chartView').setAttribute('aria-pressed',String(!listing));
    byId('listView').setAttribute('aria-pressed',String(listing));
  }
  function centerMatch() {
    const el=cells[selected-1];
    if (!listing && visible.length && plot.scrollWidth>plot.clientWidth) {
      const box=el.getBoundingClientRect();
      plot.scrollLeft+=box.left-plot.getBoundingClientRect().left-(plot.clientWidth-box.width)/2;
    }
  }
  function filter() {
    const t=query.value.toLowerCase().trim();
    const pool=data.filter(e=>!family.value || e.kind===family.value);
    const exact=pool.find(e=>e.symbol.toLowerCase()===t || String(e.number)===t || e.name.toLowerCase()===t || aliases[e.number]===t);
    visible=exact?[exact]:pool.filter(e=>!t || e.name.toLowerCase().includes(t) || (aliases[e.number]||'').includes(t));
    const hits=new Set(visible.map(e=>e.number));
    cells.forEach((cell,i)=>{cell.disabled=!hits.has(i+1); rows[i].hidden=cell.disabled;});
    families.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===family.value)));
    byId('pt-status').textContent=visible.length+' element'+(visible.length===1?'':'s')+(t||family.value?' found':'');
    if(visible.length) select(!t && !family.value?data[5]:visible[0]);
    paint();
    list.scrollTop=0;
    list.scrollLeft=0;
    if (family.value || t) centerMatch();
    else plot.scrollLeft=0;
  }
  function compare() {
    const a=data[Number(left.value)-1], b=data[Number(right.value)-1];
    const values=[['Atomic number',e=>e.number],['Atomic weight',e=>e.weight],['Group or series',e=>e.group||e.category],['Period',e=>e.period],['Shells',e=>e.shells.join(', ')],['Configuration',cfg]];
    if(a.number<=20 && b.number<=20) values.push(['Example valency',e=>e.valency]);
    const diff=Math.abs(a.number-b.number), larger=a.number>b.number?a:b;
    byId('versus').innerHTML=diff===0?'<p>Choose a different element in either menu.</p>':
      '<table><thead><tr><th>Property</th><th>'+a.name+' ('+a.symbol+')</th><th>'+b.name+' ('+b.symbol+')</th></tr></thead><tbody>'+
      values.map(([label,get])=>'<tr><th scope="row">'+label+'</th><td>'+get(a)+'</td><td>'+get(b)+'</td></tr>').join('')+
      '</tbody></table><p>'+larger.name+' has '+diff+' more proton'+(diff===1?'':'s')+' per atom than '+(larger===a?b:a).name.toLowerCase()+'.'+
      (a.group && a.group===b.group ? ' Both are in group '+a.group+'.' : a.period===b.period?' Both are in period '+a.period+'.':'')+'</p>';
  }
  function openPair(open) {
    pair.hidden=!open;
    byId('compare').textContent=open?'Close comparison':'Compare elements';
    byId('compare').setAttribute('aria-expanded',String(open));
    if(open){
      left.value=String(selected);
      if(left.value===right.value) right.value=selected===8?'6':'8';
      compare();
      pair.scrollIntoView({block:'nearest',behavior:motion});
    }
  }
  byId('compare').addEventListener('click',()=>openPair(pair.hidden));
  preview.addEventListener('click',event=>{if(event.target.id==='compareThis'){openPair(true);right.focus({preventScroll:true});}});
  [left,right].forEach(el=>el.addEventListener('change',compare));
  document.querySelector('.stage').addEventListener('click',event=>{
    const b=event.target.closest('button[data-n]');
    if(b)select(data[Number(b.dataset.n)-1],true);
  });
  query.addEventListener('input',filter);
  family.addEventListener('change',filter);
  families.forEach(btn=>btn.addEventListener('click',()=>{
    family.value=family.value===btn.dataset.family?'':btn.dataset.family;
    query.value='';filter();
    if(preview.getBoundingClientRect().top<72) byId('chart').scrollIntoView({behavior:motion});
  }));
  function reset(){query.value='';family.value='';openPair(false);filter();query.focus();}
  byId('reset').addEventListener('click',reset);
  byId('clear').addEventListener('click',reset);
  byId('chartView').addEventListener('click',()=>{listing=false;paint();centerMatch();});
  byId('listView').addEventListener('click',()=>{listing=true;paint();});
  const quiz=byId('quiz'), output=quiz.querySelector('output');
  quiz.addEventListener('change',event=>{
    const p=event.target.closest('fieldset').querySelector('p');
    const correct=event.target.value==='1';
    p.dataset.reason ||= p.textContent;
    p.className=correct?'yes':'no';
    p.textContent=(correct?'Correct. ':'Try again. ')+p.dataset.reason;
    p.hidden=false;
    const answers=Array.from(quiz.querySelectorAll('input:checked'));
    output.textContent=answers.length+' of 3 answered · '+answers.filter(x=>x.value==='1').length+' correct';
  });
  quiz.addEventListener('reset',()=>{quiz.querySelectorAll('fieldset p').forEach(p=>p.hidden=true);output.textContent='0 of 3 answered';});
  filter();
})();
