(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const set=(id,value)=>{get(id).textContent=value;};
  const form=get('plan');
  const symbols={USD:'$',INR:'₹',EUR:'€',GBP:'£'};
  const compact=new Intl.NumberFormat('en-US',{notation:'compact',maximumSignificantDigits:3});
  const axisValue=n=>n>=1e12?n.toExponential(1):compact.format(n);
  let rows=[],result,symbol,money,timer,inverse=false;
  let saved=['500','100000'];

  function plot() {
    const width = get('chart').clientWidth, height = get('chart').clientHeight;
    if (!width || !rows.length) return;
    const max = Math.max(1,...rows.map(row => Math.max(row.balance,row.paid)));
    const unit=10 ** Math.floor(Math.log10(max/4));
    const step=Math.ceil(max/4/unit)*unit;
    const left = width < 420 ? 70 : 79, right = width-12, bottom = height-31;
    const x = i => left+(right-left)*i/(rows.length-1);
    const y = n => bottom-(bottom-15)*n/(4*step);
    const line = key => rows.map((r,i) => (i?'L':'M')+x(i)+' '+y(r[key])).join(' ');
    const path = line('balance');
    let svg = '<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'">'+
      '<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="var(--plot)" stop-opacity=".21"/><stop offset="1" stop-color="var(--plot)" stop-opacity=".02"/></linearGradient></defs>';
    for (let i=0; i<=4; i++) {
      const pos = y(i*step);
      svg += '<text x="'+(left-9)+'" y="'+(pos+4)+'" text-anchor="end">'+symbol+axisValue(i*step)+'</text>'+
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
    if(!result || !get('schedule').open)return;
    const body=get('scheduleRows');
    body.replaceChildren();
    for(const row of result.rows){
      const tr=body.insertRow(),th=document.createElement('th');
      th.scope='row';th.textContent=row.year;tr.append(th);
      for(const k of ['opening','annual','interest','closing'])tr.insertCell().textContent=money(row[k]);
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
    const fmt=new Intl.NumberFormat(currency==='INR'?'en-IN':'en-US',{currency,style:'currency'});
    money=n=>Math.abs(n)>=1e15?symbol+n.toExponential(4):fmt.format(Math.abs(n)<0.005?0:n);
    document.querySelectorAll('[data-symbol]').forEach(el=>el.textContent=symbol);
    const custom=get('frequency').value==='custom';
    get('customField').hidden=!custom;
    const freqRaw=custom?get('custom').value.trim():get('frequency').value;
    const frequency=Number(freqRaw);
    validate('custom',frequency,!custom||(/^\d+$/.test(freqRaw)&&frequency>=1&&frequency<=365)?'':'Enter 1 to 365 whole payments per year.');
    const due=get('timing').value==='start';
    set('timingHelp',due?'Annuity due. Payments are made at the start of each period.':'Ordinary annuity. Payments are made at the end of each period.');
    set('inputLabel',inverse?'Target future balance':'Regular payment');
    set('headline',inverse?'Required payment':'Future value');
    const amount=readAmount('inputAmount',true);
    const raw=get('rate').value.trim(),rate=Number(raw);
    validate('rate',rate,/^(?:\d+\.?\d*|\.\d+)$/.test(raw)&&rate<=100?'':'Enter a rate from 0 to 100%.');
    const term=get('term').value.trim(),years=Number(term);
    validate('term',years,/^\d+$/.test(term)&&years>=1&&years<=100?'':'Enter 1 to 100 whole years.');
    const invalid=!!form.querySelector('[aria-invalid=true]');
    get('invalid').hidden=!invalid;
    for(const id of ['report','schedule','horizon','comparison'])get(id).hidden=invalid;
    if(invalid){rows=[];result=null;set('status','');return;}
    result=annuityValues({[inverse?'goal':'payment']:amount,rate,years,frequency,due});
    const {future,present,payment,total,interest,n,effective,otherFuture}=result;
    const primary=money(inverse?payment:future);
    set('amount',primary);
    get('amount').classList.toggle('long',primary.length>11);
    set('horizon',n+(n===1?' payment':' payments'));
    get('context').replaceChildren();
    const b=document.createElement('b');
    b.textContent=inverse?money(future)+' target balance':money(interest)+' interest earned';
    get('context').append(b,inverse?' · per payment':' · over '+years+(years===1?' year':' years'));
    set('present',money(present));set('other',money(total));set('earned',money(interest));set('extra',effective.toFixed(2)+'%');
    set('ordinaryValue',money(due?otherFuture:future));set('dueValue',money(due?future:otherFuture));
    const notes=[];
    if(inverse)notes.push('Goal calculations use an unrounded contribution. Actual deposits rounded to cents may change the final value.');
    if(payment>0&&payment<0.005)notes.push('A payment is below 0.01 in this currency.');
    if(Math.max(future,present,total)>=1e15)notes.push('Very large values use scientific notation.');
    set('notice',notes.join(' '));get('notice').hidden=!notes.length;
    rows=[{year:0,balance:0,paid:0},...result.rows.map(r=>({year:r.year,balance:r.closing,paid:r.year*payment*frequency}))];
    plot();table();
    timer=setTimeout(()=>set('status',get('headline').textContent+' '+primary+'. '+get('context').textContent),350);
  }
  function mode(reverse){
    saved[Number(inverse)]=get('inputAmount').value;
    inverse=reverse;
    get('inputAmount').value=saved[Number(inverse)];
    get('forward').setAttribute('aria-pressed',String(!inverse));
    get('reverse').setAttribute('aria-pressed',String(inverse));
    set('submitLabel',inverse?'Calculate required payment':'Calculate annuity value');
    update();
  }
  function reset(example){
    form.reset();inverse=false;saved=['500','100000'];get('schedule').open=false;
    if(example==='inr'){
      get('currency').value='INR';get('inputAmount').value='5000';
      get('rate').value='7';get('term').value='15';
    }
    if(example==='due')get('timing').value='start';
    if(example==='zero')get('rate').value='0';
    mode(example==='goal');
  }
  get('download').addEventListener('click',()=>{
    if(!result)return;
    const currency=get('currency').value, freq=get('frequency').value==='custom'?Number(get('custom').value):Number(get('frequency').value);
    const data=[['Year','Opening balance','Contributions','Interest','Closing balance','Currency','Nominal annual rate (%)','Payments per year','Timing','Payment amount']];
    for(const row of result.rows)data.push([row.year,...[row.opening,row.annual,row.interest,row.closing].map(n=>n.toFixed(2)),currency,Number(get('rate').value),freq,get('timing').value,result.payment.toFixed(8)]);
    const csv=data.map(row=>row.join(',')).join('\r\n');
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    link.download='annuity-growth-'+currency+'.csv';document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
  get('resetPlan').addEventListener('click',()=>reset());
  get('forward').addEventListener('click',()=>mode(false));
  get('reverse').addEventListener('click',()=>mode(true));
  get('schedule').addEventListener('toggle',table);
  document.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{
    reset(button.dataset.example);get('inputAmount').focus({preventScroll:true});get('tool').scrollIntoView();
  }));
  form.addEventListener('input',update);
  form.addEventListener('change',update);
  form.addEventListener('submit',e=>{
    e.preventDefault();update();
    const target=form.querySelector('[aria-invalid=true]')||get('result');
    target.focus({preventScroll:true});target.scrollIntoView({block:result&&narrow.matches?'start':'nearest'});
  });
  const narrow=matchMedia('(max-width:850px)'),toc=()=>{get('contents').open=!narrow.matches;};
  narrow.addEventListener('change',toc);toc();
  if('ResizeObserver' in window)new ResizeObserver(plot).observe(get('chart'));
  else window.addEventListener('resize',plot);
  mode(false);
})();
