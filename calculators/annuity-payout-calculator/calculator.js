(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const set = (id, value) => { get(id).textContent = value; };
  const form = get('plan');
  const symbols = {USD:'$', INR:'₹', EUR:'€', GBP:'£'};
  const names = {12:'Monthly',4:'Quarterly',2:'Half-yearly',1:'Yearly'};
  const compact = new Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:3});
  let rows=[], result, symbol, money, timer, inverse=false;
  let saved=['300000','2000'];

  function plot() {
    const width = get('chart').clientWidth, height = get('chart').clientHeight;
    if (!width || !rows.length) return;
    const max = Math.max(1,...rows.map(row => Math.max(row.balance,row.paid)));
    const unit = 10 ** Math.floor(Math.log10(max / 4));
    const step = Math.ceil(max / 4 / unit) * unit;
    const left = width < 420 ? 61 : 70, right = width-12, bottom = height-31;
    const x = i => left+(right-left)*i/(rows.length-1);
    const y = n => bottom-(bottom-15)*n/(4*step);
    const line = key => rows.map((r,i) => (i?'L':'M')+x(i)+' '+y(r[key])).join(' ');
    const path = line('balance');
    let svg = '<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'">'+
      '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="var(--plot)" stop-opacity=".21"/><stop offset="1" stop-color="var(--plot)" stop-opacity=".02"/></linearGradient></defs>';
    for (let i=0; i<=4; i++) {
      const pos = y(i*step);
      svg += '<text x="'+(left-9)+'" y="'+(pos+4)+'" text-anchor="end">'+symbol+compact.format(i*step)+'</text>'+
        '<path d="M'+left+' '+pos+' H'+right+'" stroke="var(--line)" stroke-dasharray="4 4"/>';
    }
    const ticks = Math.min(rows.length-1,width<375 ? 3 : 5);
    for (let i=0;i<=ticks;i++) {
      const j = Math.round((rows.length-1)*i/ticks);
      const anchor = i===ticks?'end':i===0?'start':'middle';
      svg += '<text x="'+x(j)+'" y="'+(height-6)+'" text-anchor="'+anchor+'">'+(i===0?'Year ':'')+rows[j].year+'</text>';
    }
    svg += '<path d="'+path+' L'+right+' '+bottom+' H'+left+' Z" fill="url(#wash)"/>'+
      '<path d="'+path+'" fill="none" stroke="var(--plot)" stroke-width="3" stroke-linejoin="round"/>'+
      '<path d="'+line('paid')+'" fill="none" stroke="var(--green)" stroke-dasharray="6 4" stroke-width="2"/>'+
      '<circle cx="'+right+'" cy="'+y(rows.at(-1).balance)+'" r="5" fill="var(--plot)" stroke="var(--surface)" stroke-width="2"/></svg>';
    get('chart').innerHTML = svg;
  }

  function table(){
    if(!result || !get('schedule').open) return;
    const body=get('scheduleRows');
    body.replaceChildren();
    for(const row of result.rows){
      const tr=body.insertRow();
      const th=document.createElement('th');
      th.scope='row';
      th.textContent=row.year;
      tr.append(th);
      for(const k of ['opening','interest','annual','closing']) tr.insertCell().textContent=money(row[k]);
    }
  }

  function validate(id,value,message){
    const field=get(id);
    set(field.getAttribute('aria-describedby').split(' ')[0], message);
    field.setAttribute('aria-invalid',String(!!message));
    return value;
  }

  function readAmount(id,allowZero){
    const raw=get(id).value.trim();
    const s=raw.startsWith(symbol) ? raw.slice(1).trim() : raw;
    const valid=/^(?:(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{0,2})?|\.\d{1,2})$/.test(s);
    const value=Number(s.replaceAll(',',''));
    const ok=valid && value>=(allowZero ? 0 : 0.01) && value<=1e13;
    return validate(id,value,ok ? '' : 'Enter '+(allowZero ? '0' : '0.01')+' to 10 trillion with up to two decimal places.');
  }

  function update(){
    clearTimeout(timer);
    const currency=get('currency').value;
    symbol=symbols[currency];
    money=new Intl.NumberFormat(currency==='INR' ? 'en-IN' : 'en-US', {currency,style:'currency'}).format;
    document.querySelectorAll('[data-symbol]').forEach(el=>el.textContent=symbol);
    const frequency=Number(get('frequency').value);
    const due=get('timing').value==='start';
    const label=names[frequency]+' payout';
    set('inputLabel',inverse ? 'Target '+label.toLowerCase() : 'Starting fund');
    set('headline',inverse ? 'Required starting fund' : label);
    const amount=readAmount('inputAmount',false);
    const reserve=readAmount('reserve',true);
    const raw=get('rate').value.trim();
    const rate=Number(raw);
    validate('rate',rate,/^(?:\d+\.?\d*|\.\d+)$/.test(raw) && rate<=60 ? '' : 'Enter a rate from 0 to 60%.');
    const term=get('term').value.trim();
    const years=Number(term);
    validate('term',years,/^\d+$/.test(term) && years>=1 && years<=100 ? '' : 'Enter 1 to 100 whole years.');
    if(!inverse && !form.querySelector('[aria-invalid=true]') && reserve>amount)
      validate('reserve',reserve,'The reserve cannot exceed your starting fund.');
    const invalid=!!form.querySelector('[aria-invalid=true]');
    get('invalid').hidden=!invalid;
    for(const id of ['report','schedule','horizon']) get(id).hidden=invalid;
    if(invalid){
      rows=[];
      result=null;
      set('status','');
      return;
    }
    result=annuityPayout({[inverse?'payment':'fund']:amount,rate,years,reserve,frequency,due});
    const {fund,payment,total,interest,n,annual}=result;
    const primary=money(inverse ? fund : payment);
    set('amount',primary);
    get('amount').classList.toggle('long',primary.length>11);
    set('horizon',n+(n===1?' payment':' payments'));
    get('context').replaceChildren();
    const b=document.createElement('b');
    b.textContent=money(annual)+' per year';
    get('context').append(b,' · '+(due?'First payment today':'First payment after '+({12:'1 month',4:'3 months',2:'6 months',1:'1 year'})[frequency]));
    set('otherLabel',inverse ? label : 'Starting fund');
    set('other',money(inverse ? payment : fund));
    set('total',money(total));
    set('earned',money(interest));
    set('remaining',money(reserve));
    const note=reserve>fund ? 'The reserve is higher than the initial fund because part of the interest stays invested.' :
      (payment>0 && payment<0.005 ? 'Each payment is less than 0.01 in this currency. Totals use unrounded amounts.' : '');
    set('notice',note);
    get('notice').hidden=!note;
    rows=[{year:0,balance:fund,paid:0},...result.rows.map(r=>({year:r.year,balance:r.closing,paid:r.year*annual}))];
    plot();
    table();
    timer=setTimeout(()=>set('status',get('headline').textContent+' '+primary+'. '+get('context').textContent),350);
  }

  function mode(reverse){
    saved[Number(inverse)]=get('inputAmount').value;
    inverse=reverse;
    get('inputAmount').value=saved[Number(inverse)];
    get('reverse').setAttribute('aria-pressed',String(inverse));
    get('forward').setAttribute('aria-pressed',String(!inverse));
    set('submitLabel',inverse ? 'Calculate starting fund' : 'Calculate payout');
    update();
  }

  function reset(example){
    form.reset();
    inverse=false;
    saved=['300000','2000'];
    get('schedule').open=false;
    if(example==='inr'){
      get('currency').value='INR';
      get('inputAmount').value='1000000';
    }
    if(example==='reserve') get('reserve').value='50000';
    if(example==='due') get('timing').value='start';
    mode(example==='goal');
  }

  get('download').addEventListener('click',()=>{
    if(!result) return;
    const currency=get('currency').value;
    const data=[['Year','Opening fund','Interest','Payouts','Closing fund','Currency','Nominal annual rate (%)','Payments per year','Timing','Payment amount']];
    for(const row of result.rows) data.push([row.year,...[row.opening,row.interest,row.annual,row.closing].map(n=>n.toFixed(2)),
      currency,Number(get('rate').value),Number(get('frequency').value),get('timing').value,result.payment.toFixed(2)]);
    const csv=data.map(r=>r.join(',')).join('\r\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    link.download='annuity-payouts-'+currency+'.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
  get('resetPlan').addEventListener('click',()=>reset());
  get('forward').addEventListener('click',()=>mode(false));
  get('reverse').addEventListener('click',()=>mode(true));
  get('schedule').addEventListener('toggle',table);
  document.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{
    reset(button.dataset.example);
    get('inputAmount').focus({preventScroll:true});
    get('tool').scrollIntoView();
  }));
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    update();
    const target=form.querySelector('[aria-invalid=true]') || get('result');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:result && narrow.matches ? 'start' : 'nearest'});
  });
  const narrow=matchMedia('(max-width:850px)');
  const toc=()=>{get('contents').open=!narrow.matches;};
  narrow.addEventListener('change',toc);
  toc();
  if('ResizeObserver' in window) new ResizeObserver(plot).observe(get('chart'));
  else window.addEventListener('resize',plot);
  mode(false);
})();
