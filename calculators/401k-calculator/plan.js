(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const set = (id, value) => { get(id).textContent = value; };
  const form = get('plan');
  const fields = [...form.querySelectorAll('[data-min]')];
  const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  const money = n => usd.format(Math.abs(n)<0.5 ? 0 : n);
  const compact = new Intl.NumberFormat('en-US', {notation:'compact', maximumSignificantDigits:3});
  let rows = [], report = [], timer;
  const table = get('years');

  function plot() {
    const width = get('chart').clientWidth, height = get('chart').clientHeight;
    if (!width || !rows.length) return;
    const max = Math.max(1,...rows.map(row => Math.max(row.balance,row.paid)));
    const unit = 10 ** Math.floor(Math.log10(max / 4));
    const step = Math.ceil(max / 4 / unit) * unit;
    const left = width < 420 ? 52 : 62, right = width-12, bottom = height-31;
    const x = i => left+(right-left)*i/(rows.length-1);
    const y = n => bottom-(bottom-15)*n/(4*step);
    const line = key => rows.map((r,i) => (i?'L':'M')+x(i)+' '+y(r[key])).join(' ');
    const path = line('balance');
    let svg = '<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'">'+
      '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="var(--plot)" stop-opacity=".21"/><stop offset="1" stop-color="var(--plot)" stop-opacity=".02"/></linearGradient></defs>';
    for (let i=0; i<=4; i++) {
      const pos = y(i*step);
      svg += '<text x="'+(left-9)+'" y="'+(pos+4)+'" text-anchor="end">$'+compact.format(i*step)+'</text>'+
        '<path d="M'+left+' '+pos+' H'+right+'" stroke="var(--line)" stroke-dasharray="4 4"/>';
    }
    const ticks = Math.min(rows.length-1,width<375 ? 3 : 5);
    for (let i=0;i<=ticks;i++) {
      const j = Math.round((rows.length-1)*i/ticks);
      const anchor = i===ticks?'end':i===0?'start':'middle';
      svg += '<text x="'+x(j)+'" y="'+(height-6)+'" text-anchor="'+anchor+'">'+(i===0?'Age ':'')+rows[j].age+'</text>';
    }
    svg += '<path d="'+path+' L'+right+' '+bottom+' H'+left+' Z" fill="url(#wash)"/>'+
      '<path d="'+path+'" fill="none" stroke="var(--plot)" stroke-width="3" stroke-linejoin="round"/>'+
      '<path d="'+line('paid')+'" fill="none" stroke="var(--green)" stroke-dasharray="6 4" stroke-width="2"/>'+
      '<circle cx="'+right+'" cy="'+y(rows.at(-1).balance)+'" r="5" fill="var(--plot)" stroke="var(--surface)" stroke-width="2"/></svg>';
    get('chart').innerHTML = svg;
  }

  function renderTable() {
    if (!get('schedule').open) return;
    table.innerHTML = report.map(([age,...values]) => '<tr><th scope="row">'+age+'</th>'+
      values.map(n=>'<td>'+money(n)+'</td>').join('')+'</tr>').join('');
  }
  function readInputs(submit) {
    const data = {periods:Number(get('periods').value),catchUp:get('catchUp').checked};
    let firstError;
    for (const field of fields) {
      const key = field.id, low = Number(field.dataset.min), high = Number(field.dataset.max);
      const dollars = key==='salary'||key==='balance';
      const raw = field.value.trim().replace(/−/g,'-');
      const clean = dollars ? raw.replace(/^\$\s*/,'') :
        field.inputMode==='decimal' ? raw.replace(/%$/,'').trim() : raw;
      const pattern = dollars ? /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/ : /^-?(?:\d+(?:\.\d*)?|\.\d+)$/;
      const n = Number(clean.replaceAll(',',''));
      let error = '';
      if (!raw) error = 'Enter a value.';
      else if (!pattern.test(clean) || (field.inputMode==='numeric' && !Number.isInteger(n)))
        error = dollars ? 'Use dollars, e.g. 25,000.' : field.inputMode==='numeric' ? 'Use a whole age.' : 'Use a number, e.g. 5.5.';
      else if (n<low || n>high) error = 'Enter '+low+' to '+high.toLocaleString('en-US')+'.';
      else if (key==='retire' && n<=data.age) error = 'Use an age above '+data.age+'.';
      if (error) firstError ||= field;
      if (error && (submit || field!==document.activeElement || field.hasAttribute('aria-invalid'))) {
        field.setAttribute('aria-invalid','true');
        set(key+'-error',error);
      } else {
        field.removeAttribute('aria-invalid');
        set(key+'-error','');
      }
      data[key] = error ? NaN : n;
    }
    if (firstError && submit) {
      if (get('advanced').contains(firstError)) get('advanced').open=true;
      firstError.focus();
    }
    return firstError ? null : data;
  }
  function update(submit=false) {
    clearTimeout(timer);
    const p = readInputs(submit);
    get('invalid').hidden = !!p;
    for (const id of ['forecast','insight','horizon']) get(id).hidden = !p;
    if (!p) {
      set('matchHelp','Enter the employer match rate and the share of pay eligible for matching.');
      set('status','Check your inputs to update the projection.');
      return;
    }
    rows = project401k(p);
    const years = p.retire-p.age, first = rows[1], last = rows.at(-1);
    const real = (n,i) => n/(1+p.inflation/100)**i;
    const amount = money(last.balance);
    set('matchHelp',p.match*p.cap===0 ? 'No employer match is included in this projection.' :
      'Your employer adds '+Number(p.match.toFixed(3))+'¢ per dollar on the first '+p.cap+'% of pay you contribute.');
    set('horizon',years+(years===1?' year':' years')+' · Age '+p.retire);
    set('amount',amount);
    get('amount').classList.toggle('long',amount.length>12);
    set('today',money(real(last.balance,years)));
    set('infl',p.inflation+'%');
    set('initial',money(p.balance));
    set('own',money(last.totalEmployee));
    set('employer',money(last.totalMatch));
    set('gain',money(last.balance-last.paid));
    const capped = rows.find(r=>r.limited);
    get('notice').hidden = !capped;
    if (capped) set('notice','A contribution or matching limit first affects your projection in the year you turn '+capped.age+'. The estimate uses 2027 limits throughout.');
    get('first').innerHTML = 'You add <b>'+money(first.employee)+'</b> and your employer adds <b>'+money(first.employer)+'</b>, for a total of <b>'+money(first.employee+first.employer)+'</b>.';
    const rate = p.rate<=99 ? p.rate+1 : p.rate-1;
    const alt = project401k({...p,rate}).at(-1);
    const diff = alt.balance-last.balance;
    set('what','What if you contribute '+Number(rate.toFixed(6))+'%?');
    get('delta').innerHTML = Math.abs(diff)<.5 ? 'Your estimated balance stays the same to the nearest dollar. Check your salary and contribution limits.' :
      'At age '+p.retire+', you could have <b>'+money(alt.balance)+'</b>, about <b>'+money(Math.abs(diff))+(diff>0?' more':' less')+'</b> than this projection.';
    report = rows.slice(1).map((r,i)=>[r.age,r.salary,r.employee,r.employer,r.gain,r.balance,real(r.balance,i+1)]);
    plot();
    renderTable();
    timer = setTimeout(()=>set('status','Projected balance at age '+p.retire+' is '+amount+'.'),350);
    if (submit) {
      get('result').focus({preventScroll:true});
      get('result').scrollIntoView({block:'nearest'});
      if (get('result').getBoundingClientRect().top < 75 || narrow.matches) get('result').scrollIntoView({block:'start'});
    }
  }
  get('download').addEventListener('click',()=>{
    const lines = ['End age,Salary,Employee,Employer,Gain or loss,Balance,Inflation-adjusted balance',
      ...report.map(([age,...ns])=>[age,...ns.map(n=>n.toFixed(2))].join(','))];
    const a = document.createElement('a');
    a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.download='401k-projection.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  form.addEventListener('input',()=>update());
  form.addEventListener('focusout',e=>{
    const field = e.target;
    if (!field.dataset.min) return;
    update();
    if (['balance','salary'].includes(field.id) && !field.hasAttribute('aria-invalid')) {
      field.value=Number(field.value.trim().replace(/^\$\s*/,'').replaceAll(',','')).toLocaleString('en-US',{maximumFractionDigits:2});
    }
  });
  form.addEventListener('submit',e=>{e.preventDefault();update(true)});
  form.addEventListener('reset',()=>setTimeout(()=>{get('advanced').open=false;update()},0));
  get('schedule').addEventListener('toggle',renderTable);
  const narrow = matchMedia('(max-width:850px)');
  const sync = ()=>{get('contents').open=!narrow.matches};
  sync();
  narrow.addEventListener('change',sync);
  window.addEventListener('pageshow',()=>update());
  update();
  if ('ResizeObserver' in window) new ResizeObserver(plot).observe(get('chart'));
  else window.addEventListener('resize',plot);
})();
