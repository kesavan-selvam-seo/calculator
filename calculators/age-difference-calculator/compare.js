(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const set=(id,v)=>{ get(id).textContent=v; };
  const form=get('plan');
  const modes=[...form.querySelectorAll('[data-mode]')];
  const mobile=matchMedia('(max-width:850px)');
  function toc(){get('contents').open=!mobile.matches;}
  toc();
  mobile.addEventListener('change',toc);
  const today=()=>{
    const d=new Date();
    return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  };
  const pad=n=>String(n).padStart(2,'0');
  const format=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const display=iso=>format.format(AgeGap.parse(iso));
  const plural=(n,word)=>word+(n===1?'':'s');
  const unit=(n,word)=>n.toLocaleString('en-US')+' '+plural(n,word);
  const phrase=(gap)=>[unit(gap.years,'year'),unit(gap.months,'month'),unit(gap.days,'day')].join(', ');
  const fieldsFor=id=>['Day','Month','Year'].map(part=>get(id+part));
  const values={age:['32','27'],year:['1995','1998']};
  let mode='date', example=true, timer, copyTimer, summary='';
  function assignDate(key,iso){
    const [y,m,d]=iso.split('-');
    get(key+'Day').value=d;
    get(key+'Month').value=String(Number(m));
    get(key+'Year').value=y;
  }
  function validateDate(key,fail){
    const [day,month,year]=fieldsFor(key);
    const d=day.value.trim(), y=year.value.trim();
    if(!/^\d{1,2}$/.test(d)||Number(d)<1||Number(d)>31) return fail(day,key,'Enter a day from 1 to 31.');
    if(!month.value) return fail(month,key,'Choose a month.');
    if(!/^\d{4}$/.test(y)||Number(y)===0) return fail(year,key,'Enter a four-digit year.');
    const iso=[y,pad(month.value),pad(d)].join('-');
    try{AgeGap.parse(iso);}catch{return fail(day,key,'That day does not exist in the selected month and year.');}
    if(iso>today()) return fail(year,key,'A date of birth cannot be in the future.');
    return iso;
  }
  function validateNumber(key,fail){
    const field=get(key), raw=field.value.trim();
    if(mode==='age'){
      if(!/^\d{1,4}$/.test(raw)) return fail(field,key,'Enter a whole age in years.');
    }else if(!/^\d{4}$/.test(raw)||Number(raw)===0||Number(raw)>Number(today().slice(0,4))){
      return fail(field,key,'Enter a four-digit birth year up to '+today().slice(0,4)+'.');
    }
    return Number(raw);
  }
  function render(submit=false){
    clearTimeout(timer);
    clearTimeout(copyTimer);
    set('copyText','Copy result');
    get('manual').hidden=true;
    form.querySelectorAll('.error').forEach(node=>{node.textContent='';});
    form.querySelectorAll('[aria-invalid]').forEach(node=>node.removeAttribute('aria-invalid'));
    let first=null;
    function fail(field,key,message){
      first ||= field;
      if(submit || field!==document.activeElement){
        field.setAttribute('aria-invalid','true');
        set(key+'Error',message);
      }
      return null;
    }
    const dates=mode==='date';
    const a=dates?validateDate('a',fail):validateNumber('numA',fail);
    const b=dates?validateDate('b',fail):validateNumber('numB',fail);
    const ref=get('ref').value;
    if(dates){
      if(!/^\d{4}-\d\d-\d\d$/.test(ref)||ref.startsWith('0000')) fail(get('ref'),'ref','Choose a valid date.');
      else if(a && b && (ref<a||ref<b)) fail(get('ref'),'ref','Choose a date on or after both births.');
    }
    get('invalid').hidden=!first;
    get('answer').hidden=get('copy').hidden=!!first;
    const title=dates?'Age gap':mode==='age'?'Age difference':'Birth year difference';
    set('resultTitle',example?'Example '+title.toLowerCase():title);
    if(first){
      set('announce','Complete both entries for a result.');
      if(submit) first.focus();
      return;
    }
    const r=dates?AgeGap.compare(a,b,ref):AgeGap.compareNumbers(a,b,mode);
    const winner=r.older?'Person '+r.older+' is older than Person '+(r.older==='A'?'B':'A')+'.':
      dates?'Both people have the same date of birth.':mode==='age'?'Both ages are equal in completed years.':'Both people were born in the same year.';
    set('older',winner);
    get('details').hidden=!dates;
    get('limited').hidden=get('exact').hidden=dates;
    get('gap').classList.toggle('single',!dates);
    const g=dates?r.gap:{years:r.difference};
    for(const key of ['years','months','days']){
      get(key).parentElement.hidden=!(key in g);
      if(key in g){
        set(key,g[key].toLocaleString('en-US'));
        set(key+'Unit',plural(g[key],key.slice(0,-1)));
      }
    }
    if(dates){
      set('byMonth',unit(g.totalMonths,'month')+', '+unit(g.days,'day'));
      set('byWeek',unit(g.weeks,'week')+', '+unit(g.remainingDays,'day'));
      set('byDay',unit(g.totalDays,'day'));
      set('agesTitle','Ages on '+display(ref));
      set('dobA',display(a));
      set('dobB',display(b));
      set('ageA',phrase(r.a));
      set('ageB',phrase(r.b));
      const decimal=g.totalDays/365.25;
      set('decimal','Approximate gap in years: '+(decimal>0&&decimal<0.01?'less than 0.01':decimal.toFixed(2))+' (total days ÷ 365.25).');
      summary=winner+' Age gap: '+phrase(g)+' ('+unit(g.totalDays,'day')+').';
    }else{
      const note=mode==='age'?'This compares completed ages.':'This compares year numbers.';
      set('limited',note+' The birthdays determine the exact gap in months and days.');
      summary=winner+' '+(mode==='age'?'Difference in completed ages':'Difference in birth years')+': '+unit(g.years,'year')+'.';
    }
    timer=setTimeout(()=>set('announce',summary),300);
    if(submit){
      get('result-section').focus({preventScroll:true});
      get('result-section').scrollIntoView({block:mobile.matches?'start':'nearest'});
    }
  }
  function switchMode(next){
    if(mode!=='date') values[mode]=[get('numA').value,get('numB').value];
    mode=next;
    const dates=next==='date';
    for(const btn of modes) btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode));
    get('birthdays').hidden=!dates;
    get('numbers').hidden=dates;
    if(!dates){
      const ages=mode==='age';
      set('modeHelp',ages?'Use ages in completed years on the same date.':'Use four-digit years. The result compares birth years only.');
      ['A','B'].forEach((k,i)=>{
        set('numLabel'+k,'Person '+k+(ages?'’s age':'’s birth year'));
        get('num'+k).value=values[mode][i];
      });
    }
    example=dates ? get('aDay').value==='15' && get('aMonth').value==='4' && get('aYear').value==='1995' &&
        get('bDay').value==='22' && get('bMonth').value==='9' && get('bYear').value==='1998' :
        values[mode].join(',')===(mode==='age'?'32,27':'1995,1998');
    render();
  }
  modes.forEach(btn=>btn.onclick=()=>switchMode(btn.dataset.mode));
  get('today').onclick=()=>{get('ref').value=today();render()};
  get('swap').onclick=()=>{
    const pairs=mode==='date'?fieldsFor('a').map((field,i)=>[field,fieldsFor('b')[i]]):[[get('numA'),get('numB')]];
    for(const [left,right] of pairs) [left.value,right.value]=[right.value,left.value];
    example=false;
    render();
  };
  get('exact').onclick=()=>{
    switchMode('date');
    get('aDay').focus();
  };
  for(const key of ['a','b']){
    for(const input of fieldsFor(key)){
      input.addEventListener('paste',event=>{
        const value=event.clipboardData.getData('text').trim();
        const iso=value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        const local=value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
        if(!iso&&!local) return;
        event.preventDefault();
        assignDate(key,iso?value:[local[3],local[2],local[1]].join('-'));
        example=false;
        render();
      });
    }
  }
  document.querySelectorAll('[data-pair]').forEach(btn=>btn.onclick=()=>{
    const [a,b]=btn.dataset.pair.split(',');
    assignDate('a',a);assignDate('b',b);
    get('ref').value=today();
    switchMode('date');
    example=true;
    render();
    get('aDay').focus({preventScroll:true});
    get('tool').scrollIntoView({block:'start'});
  });
  get('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(summary);
      set('copyText','Copied');
      set('announce','Copied the result without dates of birth.');
      copyTimer=setTimeout(()=>set('copyText','Copy result'),2400);
    }catch{
      get('manual').hidden=false;
      get('manual').value=summary;
      get('manual').focus();
      get('manual').select();
      set('announce','Select and copy this result.');
    }
  };
  form.addEventListener('input',event=>{
    if(event.target!==get('ref')) example=false;
    render();
  });
  form.addEventListener('focusout',event=>{
    if(event.target.matches('input,select')) render();
  });
  form.addEventListener('submit',event=>{event.preventDefault();render(true)});
  form.addEventListener('reset',()=>setTimeout(()=>{
    mode='date';
    values.age=['32','27'];values.year=['1995','1998'];
    get('ref').value=today();
    switchMode('date');
  },0));
  get('ref').value=today();
  switchMode('date');
  window.addEventListener('pageshow',()=>render());
})();
