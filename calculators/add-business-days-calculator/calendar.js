(() => {
  'use strict';
  const {calculate,parse,iso,dayMs,weekday} = BusinessDays;
  const el = id => document.getElementById(id);
  const text = (id,value) => { el(id).textContent=value; };
  const form = el('plan');
  const toggles = [...form.querySelectorAll('[data-days]')];
  const mobile = matchMedia('(max-width:850px)');
  const toc = () => { el('contents').open=!mobile.matches; };
  toc();
  mobile.addEventListener('change',toc);
  const full = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',dateStyle:'full'});
  const short = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',dateStyle:'medium'});
  const monthName = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',month:'long',year:'numeric'});
  const monthOf = day => iso(day).slice(0,7);
  const monthIndex = day => {
    const d = new Date(day*dayMs);
    return d.getUTCFullYear()*12+d.getUTCMonth();
  };
  const pad = n => String(n).padStart(2,'0');
  function today() {
    const d=new Date();
    return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  }
  const presets = {
    none:['None','Add individual holidays below or select a 2026–2028 preset.'],
    india:['India · 3 dates','2026–2028 only. Skips 26 Jan, 15 Aug and 2 Oct. Add state, festival or workplace holidays below.'],
    us:['US federal','2026–2028 only. US federal observed dates for a Monday to Friday workweek.'],
    ew:['England & Wales','2026–2028 only. England and Wales bank holidays including substitute days.']
  };
  let direction=1, data, showing, announce, copyTimer;
  function renderMonth(index) {
    showing=index;
    const block=el('calendar');
    const prefix = String(Math.floor(index/12)).padStart(4,'0')+'-'+pad(index%12+1);
    const first=parse(prefix+'-01');
    const offset=(weekday(first)+6)%7;
    const firstMonth=monthIndex(data.start), finalMonth=monthIndex(data.end);
    el('prev').disabled = index<=Math.min(firstMonth,finalMonth);
    el('next').disabled = index>=Math.max(firstMonth,finalMonth);
    el('prev').hidden = el('next').hidden = firstMonth===finalMonth;
    document.querySelector('.jumps').hidden = firstMonth===finalMonth;
    text('month',monthName.format(first*dayMs));
    const items=document.createDocumentFragment();
    for(const name of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']){
      const header=document.createElement('span');
      header.textContent=name;
      header.setAttribute('aria-hidden','true');
      items.append(header);
    }
    const min=Math.min(data.start,data.end), max=Math.max(data.start,data.end);
    for(let i=0;i<31;i++) {
      const d=first+i;
      if(d>BusinessDays.last || monthOf(d)!==prefix) break;
      const cell=document.createElement('span');
      cell.setAttribute('role','listitem');
      if(i===0) cell.style.gridColumnStart=offset+1;
      const type=data.type(d);
      let kind='outside', label='outside the count';
      if(d>=min && d<=max) {
        kind=type==='work'?'work':'skip';
        label=type==='work'?'counted':type+' skipped';
      }
      if(d===data.start) {
        kind='start';
        label='start date, '+(data.included?'counted':'excluded');
      }
      if(d===data.end) {
        kind='end';
        label=d===data.start?'start and result date':'result date';
      }
      cell.className=kind;
      cell.textContent=String(i+1);
      cell.title=full.format(d*dayMs)+', '+label;
      cell.setAttribute('aria-label',cell.title);
      items.append(cell);
    }
    block.replaceChildren(items);
  }
  const customDates=()=>[...new Set(el('custom').value.split(/[,;\s]+/).filter(Boolean))];
  function mark(id,msg='') {
    const field=el(id);
    if(msg) field.setAttribute('aria-invalid','true');
    else field.removeAttribute('aria-invalid');
    text(id+'Error',msg);
  }
  function update(submit=false) {
    clearTimeout(announce);
    clearTimeout(copyTimer);
    text('copyText','Copy date');
    const calendar=el('preset').value, custom=customDates();
    const raw=el('days').value.trim();
    const n=/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw)?Number(raw.replaceAll(',','')):NaN;
    el('add').setAttribute('aria-pressed',String(direction===1));
    el('subtract').setAttribute('aria-pressed',String(direction===-1));
    toggles.forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.days)===n)));
    text('scope',presets[calendar][1]);
    text('choice',custom.length?(calendar==='none'?'':presets[calendar][0]+' + ')+custom.length+' custom':presets[calendar][0]);
    const errors={};
    const date=el('start').value;
    try { parse(date); } catch { errors.start='Choose a valid start date.'; }
    if(!Number.isInteger(n) || n>100000) errors.days='Enter a whole number from 0 to 100,000.';
    try { custom.forEach(parse); } catch(e) { errors.custom=e.message; }
    if(!Object.keys(errors).length) {
      try {
        data=calculate({date,days:n*direction,include:el('include').checked,weekend:el('weekend').value,calendar,custom});
      } catch(e) { errors[e.message.startsWith('Holiday')?'preset':'days']=e.message; }
    }
    for(const id of ['start','days','preset','custom']) mark(id,errors[id]);
    const first=Object.keys(errors)[0];
    el('forecast').hidden=el('copy').hidden=!!first;
    el('invalid').hidden=!first;
    if(first) {
      if(errors.custom || errors.preset) el('holidays').open=true;
      text('status',errors[first]);
      if(submit) el(first).focus();
      return;
    }
    const result=full.format(data.end*dayMs);
    text('result',result);
    el('result').dateTime=iso(data.end);
    const units=n===1?' business day':' business days';
    const action=direction===1?'forward':'backward';
    const startNote=data.included?'start counted':'start excluded';
    text('detail',n===0?'Zero days keeps the original date.':n.toLocaleString('en-US')+units+' '+action+' from '+short.format(data.start*dayMs)+' · '+startNote);
    text('elapsed',data.elapsed.toLocaleString('en-US'));
    text('rest',data.weekends.toLocaleString('en-US'));
    text('closed',data.skipped.length.toLocaleString('en-US'));
    el('skipList').hidden=!data.skipped.length;
    text('skipDates',data.skipped.map(d=>short.format(d*dayMs)).join(' · '));
    renderMonth(monthIndex(data.end));
    announce=setTimeout(()=>text('status','Result date is '+result),250);
    if(submit) {
      el('result-section').focus({preventScroll:true});
      el('result-section').scrollIntoView({block:mobile.matches?'start':'nearest'});
    }
  }
  function addClosure(){
    const field=el('extraDate');
    try { parse(field.value); } catch {
      mark('extraDate','Choose a valid date to add.');
      field.focus();
      return;
    }
    el('custom').value=[...new Set([...customDates(),field.value])].join(', ');
    field.value='';
    mark('extraDate');
    update();
    field.focus();
  }
  el('append').addEventListener('click',addClosure);
  el('extraDate').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addClosure();}});
  el('add').onclick=()=>{direction=1;update()};
  el('subtract').onclick=()=>{direction=-1;update()};
  el('today').onclick=()=>{el('start').value=today();update()};
  for(const btn of toggles) btn.onclick=()=>{el('days').value=btn.dataset.days;update()};
  el('prev').onclick=()=>renderMonth(showing-1);
  el('next').onclick=()=>renderMonth(showing+1);
  el('goStart').onclick=()=>renderMonth(monthIndex(data.start));
  el('goEnd').onclick=()=>renderMonth(monthIndex(data.end));
  el('copy').onclick=async()=>{
    const date=iso(data.end);
    try {
      await navigator.clipboard.writeText(date);
      text('copyText','Copied');
      text('status','Copied '+date);
    } catch {
      text('copyText',date);
      text('status','Copy this date manually: '+date);
    }
    clearTimeout(copyTimer);
    copyTimer=setTimeout(()=>text('copyText','Copy date'),3500);
  };
  form.addEventListener('input',event=>{
    if(event.target===el('extraDate')) {mark('extraDate');return;}
    if(event.target===el('days') && /^[-−]\d+$/.test(event.target.value.trim())){
      direction=-1;
      event.target.value=event.target.value.trim().slice(1);
    }
    update();
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(el('extraDate').value) addClosure();
    update(true);
  });
  form.addEventListener('reset',()=>setTimeout(()=>{
    direction=1;
    el('start').value=today();
    el('holidays').open=false;
    el('skipList').open=false;
    mark('extraDate');
    update();
  },0));
  el('start').value=today();
  update();
  window.addEventListener('pageshow',()=>update());
})();
