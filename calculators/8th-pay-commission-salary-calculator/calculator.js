(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const set = (id, value) => { get(id).textContent = value; };
  const form = get('plan'), level = get('level');
  const fields = [...form.querySelectorAll('input')];
  const factors = [...form.querySelectorAll('[data-f]')];
  const moneyFormat = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
  const money = n => moneyFormat.format(Math.round(Math.abs(n))*(n<0 && n<=-0.5?-1:1));
  const signed = n => (n>=0.5?'+':'')+money(n);
  const factorText = n => n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:4})+'×';
  const narrow = matchMedia('(max-width:850px)');
  const sync = () => { get('contents').open = !narrow.matches; };
  sync();
  get('details').open = !narrow.matches;
  narrow.addEventListener('change',sync);
  let output = [], timer;

  function parse(input) {
    const raw = input.value.trim(), unit = input.dataset.unit;
    if (unit==='₹') {
      const s = raw.replace(/^₹\s*/,'');
      if (!/^(?:\d+|\d{1,2}(?:,\d{2})+,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(s)) return NaN;
      return Number(s.replaceAll(',',''));
    }
    const s = (unit==='%' ? raw.replace(/%$/,'') : raw.replace(/[x×]$/i,'')).trim();
    return /^(?:\d+(?:\.\d{0,4})?|\.\d{1,4})?$/.test(s) && s ? Number(s) : NaN;
  }

  function update(submit=false) {
    clearTimeout(timer);
    const p = {}, errors = {};
    for (const input of fields) {
      const n = parse(input), low = Number(input.dataset.min), high = Number(input.dataset.max);
      p[input.id] = n;
      if (!input.value.trim()) errors[input.id]='Enter a value.';
      else if (!Number.isFinite(n)) errors[input.id]='Check number format.';
      else if (n<low || n>high) errors[input.id]='Use '+low+' to '+high.toLocaleString('en-IN')+'.';
    }
    factors.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.f)===p.factor)));
    const estimate = f=>payBreakdown(p.basic,f,p.nextOther,p.nextDed,p.nextDa,p.nextHra);
    let a, b;
    if (!Object.keys(errors).length) {
      a = payBreakdown(p.basic,1,p.nowOther,p.nowDed,p.nowDa,p.nowHra);
      b = estimate(p.factor);
      if (a.net < -1e-7) errors.nowDed='Above gross pay of '+money(a.gross)+'.';
      if (b.net < -1e-7) errors.nextDed='Above gross pay of '+money(b.gross)+'.';
    }
    for (const input of fields) {
      const error = errors[input.id] || '';
      if (error) input.setAttribute('aria-invalid','true');
      else input.removeAttribute('aria-invalid');
      set(input.id+'Error',error);
    }
    const first = fields.find(input=>errors[input.id]);
    get('invalid').hidden = !first;
    for (const id of ['mult','forecast','comparison']) get(id).hidden = !!first;
    document.querySelector('a[href="#comparison"]').hidden = !!first;
    if (first) {
      set('status','Check the highlighted fields.');
      if (get('details').contains(first)) get('details').open = true;
      if (submit) first.focus();
      return;
    }

    set('assumptions','DA '+p.nowDa+'% → '+p.nextDa+'% · HRA '+p.nowHra+'% → '+p.nextHra+
      '% · Other pay '+money(a.other)+' → '+money(b.other)+' · Deductions '+money(a.deductions)+' → '+money(b.deductions));
    const diff = b.net-a.net;
    const pct = a.net>1e-7 ? ' ('+(diff>0?'+':'')+(diff/a.net*100).toFixed(2)+'%)' : '';
    const change = signed(diff)+pct+' per month';
    set('mult',factorText(p.factor));
    set('amount',money(b.net));
    set('difference',change);
    get('difference').classList.toggle('negative',diff<0);
    set('currentNet',money(a.net));
    set('futureNet',money(b.net));
    const max = Math.max(a.net,b.net,0.01);
    get('barA').style.width = Math.max(0,a.net/max*100)+'%';
    get('barB').style.width = Math.max(0,b.net/max*100)+'%';
    const names = {basic:'Basic pay',da:'DA',hra:'HRA',other:'Other pay',gross:'Gross salary',deductions:'Deductions',net:'In-hand pay'};
    output = [['Monthly salary (INR)','Current','Illustrative 8th CPC estimate'],['Factor',1,p.factor],
      ['DA rate (%)',p.nowDa,p.nextDa],['HRA rate (%)',p.nowHra,p.nextHra]];
    for (const [key,label] of Object.entries(names)) {
      set('a-'+key,money(a[key]));
      set('b-'+key,money(b[key]));
      output.push([label,a[key].toFixed(2),b[key].toFixed(2)]);
    }
    output.push([],['Illustrative factor','Basic (INR)','Gross (INR)','In hand (INR)']);
    const presets = factors.map(button=>Number(button.dataset.f));
    if (!presets.includes(p.factor)) presets.push(p.factor);
    const tiles = get('tiles');
    tiles.replaceChildren();
    for (const f of presets.sort((x,y)=>x-y)) {
      const alt = estimate(f);
      const tile = document.createElement('div');
      if (p.factor===f) tile.className='chosen';
      const head = document.createElement('b'), net=document.createElement('strong'), detail=document.createElement('span');
      head.textContent = factorText(f)+(p.factor===f?' · Selected':'');
      net.textContent = alt.net < -1e-7 ? 'Check deductions' : money(alt.net);
      detail.textContent = 'Basic '+money(alt.basic);
      tile.append(head,net,detail);
      tiles.append(tile);
      output.push([f,alt.basic.toFixed(2),alt.gross.toFixed(2),alt.net < -1e-7?'Deductions exceed gross':alt.net.toFixed(2)]);
    }
    set('explain','At '+factorText(p.factor)+', your in-hand pay would '+(Math.abs(diff)<0.005?'stay the same.':
      (diff>0?'rise':'fall')+' by '+money(Math.abs(diff)*12)+' over 12 unchanged months.'));
    timer=setTimeout(()=>set('status','Estimated monthly in-hand pay '+money(b.net)+'. Change '+change),300);
    if (submit) {
      get('result').focus({preventScroll:true});
      get('result').scrollIntoView({block:narrow.matches?'start':'nearest'});
    }
  }

  level.addEventListener('change',()=>{
    if (level.value) get('basic').value = Number(level.value).toLocaleString('en-IN');
    else { get('basic').focus(); get('basic').select(); }
    update();
  });
  form.addEventListener('input',event=>{
    if (event.target===level) return;
    if (event.target===get('basic')) level.value='';
    update();
  });
  form.addEventListener('focusout',event=>{
    const input = event.target;
    if (input.dataset.unit==='₹' && !input.hasAttribute('aria-invalid'))
      input.value = parse(input).toLocaleString('en-IN',{maximumFractionDigits:2});
  });
  factors.forEach(button=>button.addEventListener('click',()=>{
    get('factor').value=button.dataset.f;
    update();
  }));
  form.addEventListener('submit',e=>{e.preventDefault();update(true)});
  form.addEventListener('reset',()=>setTimeout(()=>update(),0));
  get('csv').addEventListener('click',()=>{
    const a=document.createElement('a');
    const csv=output.map(row=>row.join(',')).join('\r\n');
    a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    a.download='8th-cpc-salary-comparison.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  window.addEventListener('pageshow',()=>update());
  update();
})();
