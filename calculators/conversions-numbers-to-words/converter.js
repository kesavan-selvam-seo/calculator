(()=>{
'use strict';
const HI=["शून्य","एक","दो","तीन","चार","पाँच","छह","सात","आठ","नौ","दस","ग्यारह","बारह","तेरह","चौदह","पंद्रह","सोलह","सत्रह","अठारह","उन्नीस","बीस","इक्कीस","बाईस","तेईस","चौबीस","पच्चीस","छब्बीस","सत्ताईस","अट्ठाईस","उनतीस","तीस","इकतीस","बत्तीस","तैंतीस","चौंतीस","पैंतीस","छत्तीस","सैंतीस","अड़तीस","उनतालीस","चालीस","इकतालीस","बयालीस","तैंतालीस","चवालीस","पैंतालीस","छियालीस","सैंतालीस","अड़तालीस","उनचास","पचास","इक्यावन","बावन","तिरपन","चौवन","पचपन","छप्पन","सत्तावन","अट्ठावन","उनसठ","साठ","इकसठ","बासठ","तिरसठ","चौंसठ","पैंसठ","छियासठ","सड़सठ","अड़सठ","उनहत्तर","सत्तर","इकहत्तर","बहत्तर","तिहत्तर","चौहत्तर","पचहत्तर","छिहत्तर","सतहत्तर","अठहत्तर","उनासी","अस्सी","इक्यासी","बयासी","तिरासी","चौरासी","पचासी","छियासी","सत्तासी","अट्ठासी","नवासी","नब्बे","इक्यानवे","बानवे","तिरानवे","चौरानवे","पंचानवे","छियानवे","सत्तानवे","अट्ठानवे","निन्यानवे"],REG={"ta":{"small":["பூஜ்ஜியம்","ஒன்று","இரண்டு","மூன்று","நான்கு","ஐந்து","ஆறு","ஏழு","எட்டு","ஒன்பது","பத்து","பதினொன்று","பன்னிரண்டு","பதின்மூன்று","பதினான்கு","பதினைந்து","பதினாறு","பதினேழு","பதினெட்டு","பத்தொன்பது"],"tens":["","","இருபது","முப்பது","நாற்பது","ஐம்பது","அறுபது","எழுபது","எண்பது","தொண்ணூறு"],"hundred":"நூறு"},"te":{"small":["సున్నా","ఒకటి","రెండు","మూడు","నాలుగు","ఐదు","ఆరు","ఏడు","ఎనిమిది","తొమ్మిది","పది","పదకొండు","పన్నెండు","పదమూడు","పద్నాలుగు","పదిహేను","పదహారు","పదిహేడు","పద్దెనిమిది","పంతొమ్మిది"],"tens":["","","ఇరవై","ముప్పై","నలభై","యాభై","అరవై","డెబ్బై","ఎనభై","తొంభై"],"hundred":"వంద"},"ml":{"small":["പൂജ്യം","ഒന്ന്","രണ്ട്","മൂന്ന്","നാല്","അഞ്ച്","ആറ്","ഏഴ്","എട്ട്","ഒൻപത്","പത്ത്","പതിനൊന്ന്","പന്ത്രണ്ട്","പതിമൂന്ന്","പതിനാല്","പതിനഞ്ച്","പതിനാറ്","പതിനേഴ്","പതിനെട്ട്","പത്തൊൻപത്"],"tens":["","","ഇരുപത്","മുപ്പത്","നാൽപ്പത്","അമ്പത്","അറുപത്","എഴുപത്","എൺപത്","തൊണ്ണൂറ്"],"hundred":"നൂറ്"}};
const EN=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],T=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];

function parse(raw){
  let s=String(raw).trim().replace(/\u2212/g,'-').replace(/[\u00a0\u202f]/g,' ');
  if (!s) throw Error('Enter a number to convert.');
  if (s.length>90) throw Error('Enter a shorter number, up to 15 digits before the decimal.');
  let sign=s.match(/^[+-]/)?.[0]||'';
  if (sign) s=s.slice(1).trimStart();
  const prefix=s.match(/^(?:₹|INR|Rs\.?|\$|USD)/i)?.[0];
  const unit=!prefix?'':/^(\$|USD)/i.test(prefix)?'usd':'inr';
  if (unit){
    s=s.slice(prefix.length).trimStart();
    if (!sign && /^[+-]/.test(s)) {sign=s[0];s=s.slice(1);}
  }
  if (s.includes(',' ) && !/^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(s))
    throw Error('Check the commas. Try 1,25,000 or 125,000.');
  if (s.includes(' ') && !/^\d{1,3}(?: \d{3})+(?:\.\d+)?$/i.test(s)) throw Error('Check the spaces between digits.');
  const parts=s.replace(/[, ]/g,'').match(/^(\d*)(?:\.(\d+))?(?:e([+-]?\d{1,2}))?$/i);
  if (!parts || !(parts[1]||parts[2])) throw Error('Enter digits such as 125000 or an amount like ₹1,250.75.');
  const digits=parts[1]+(parts[2]||''), point=parts[1].length+Number(parts[3]||0);
  const i=(point<=0?'0':digits.slice(0,point).padEnd(point,'0')).replace(/^0+(?=\d)/,'');
  const d=(point<0?'0'.repeat(-point):'')+digits.slice(Math.max(0,point));
  if(i.length>15||d.length>12) throw Error('Use up to 15 digits before the decimal point and 12 after it.');
  return {i,d,unit,neg:sign==='-'&&/[1-9]/.test(i+d)};
}
function small(n,l='en',and=false){if(l==='hi')return n<100?HI[n]:HI[Math.floor(n/100)]+' सौ'+(n%100?' '+HI[n%100]:'');if(n<20)return EN[n];if(n<100)return T[Math.floor(n/10)]+(n%10?'-'+EN[n%10]:'');return EN[Math.floor(n/100)]+' hundred'+(n%100?(and?' and ':' ')+small(n%100,l,and):'')}
function integer(i,s='indian',l='en',and=false){let n=BigInt(i);if(!n)return l==='hi'?HI[0]:EN[0];const ind=s==='indian',sc=ind?(l==='hi'?['','हज़ार','लाख','करोड़','अरब','खरब','नील']:['','thousand','lakh','crore','arab','kharab','neel']):(l==='hi'?['','हज़ार','मिलियन','बिलियन','ट्रिलियन']:['','thousand','million','billion','trillion']);if(ind&&n>=10000000n&&n<100000000000000n){const q=n/10000000n,r=n%10000000n;return integer(String(q),s,l,and)+' '+sc[3]+(r?(and&&r<100n&&l==='en'?' and ':' ')+integer(String(r),s,l,and):'')}let g=[],k=0;while(n){const div=ind&&k>0?100n:1000n,v=Number(n%div);if(v)g.unshift({v,k});n/=div;k++}return g.map(({v,k},j)=>(and&&l==='en'&&j===g.length-1&&j>0&&k===0&&v<100?'and ':'')+small(v,l,and)+(k?' '+sc[k]:'')).join(' ')}
function regional(p,l){const n=Number(p.i),d=REG[l];if(p.neg||p.d||n>100)throw Error('This language supports whole numbers 0 to 100. Use English or Hindi for other numbers.');if(n===100)return d.hundred;if(n<20)return d.small[n];const ten=Math.floor(n/10),one=n%10;if(!one)return d.tens[ten];if(l==='ta')return ['','','இருபத்து','முப்பத்து','நாற்பத்து','ஐம்பத்து','அறுபத்து','எழுபத்து','எண்பத்து','தொண்ணூற்று'][ten]+' '+d.small[one];if(l==='ml')return ['','','ഇരുപത്തി','മുപ്പത്തി','നാൽപ്പത്തി','അമ്പത്തി','അറുപത്തി','എഴുപത്തി','എൺപത്തി','തൊണ്ണൂറ്റി'][ten]+' '+d.small[one];return d.tens[ten]+' '+d.small[one]}
function casing(s,style){if(style==='upper')return s.toUpperCase();if(style==='lower')return s.toLowerCase();if(style==='title')return s.replace(/\b[a-z]/g,x=>x.toUpperCase());return s.charAt(0).toUpperCase()+s.slice(1)}
function group(i,ind){if(ind&&i.length>3)return i.slice(0,-3).replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+i.slice(-3);return i.replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function plain(p,s,l,and){return (p.neg?(l==='hi'?'ऋण ':'minus '):'')+integer(p.i,s,l,and)+(p.d?' '+(l==='hi'?'दशमलव':'point')+' '+[...p.d].map(x=>l==='hi'?HI[+x]:EN[+x]).join(' '):'')}
function money(p,type,round=false,and=false){if(p.neg)throw Error('Currency wording requires a non-negative amount.');if(p.d.length>2&&!round)throw Error('Use at most two currency decimal places, or explicitly enable rounding.');let whole=BigInt(p.i),minor=BigInt((p.d+'00').slice(0,2));if(round&&p.d.length>2&&+p.d[2]>=5)minor++;if(minor===100n){whole++;minor=0n}if(String(whole).length>15)throw Error('Rounded amount exceeds the supported range.');const s=type==='inr'?'indian':'international',u=type==='inr'?(whole===1n?'rupee':'rupees'):(whole===1n?'dollar':'dollars'),sub=type==='inr'?(minor===1n?'paisa':'paise'):(minor===1n?'cent':'cents');return {words:integer(String(whole),s,'en',and)+' '+u+(minor?' and '+small(Number(minor),'en',and)+' '+sub:'')+' only',i:String(whole),d:String(minor).padStart(2,'0'),neg:false}}


function convert(raw,{format='plain',lang='en',system='indian',style='sentence',brit=false,round=false}={}){
  const p=parse(raw);
  if(p.unit && format!=='plain' && p.unit!==format) throw Error('The currency symbol and selected currency do not match. Check the amount.');
  const unit=p.unit || (format==='plain'?'':format);
  if(unit && lang!=='en') throw Error('Choose English for currency wording or remove the currency symbol.');
  const regionalMode=Object.hasOwn(REG,lang);
  const isIndian=unit?unit==='inr':system==='indian';
  const value=unit?money(p,unit,round,brit):p;
  const number=ind=>(value.neg?'-':'')+(unit==='inr'?'₹':unit?'$':'')+group(value.i,ind)+(value.d?'.'+value.d:'');
  const scale=ind=>ind?'indian':'international';
  const words=casing(unit?value.words:regionalMode?regional(p,lang):plain(p,scale(isIndian),lang,brit),style);
  const alternate=unit||regionalMode?'':casing(plain(p,scale(!isIndian),lang,brit),style);
  return {words,alternate,display:number(isIndian),second:number(!isIndian),unit,isIndian,regionalMode,rounded:!!unit&&p.d.length>2};
}
function bulkRows(raw,options){
  const rows=raw.split(/\r\n?|\n/).map((v,i)=>({v:v.trim(),line:i+1})).filter(row=>row.v);
  if(!rows.length || rows.length>100) throw Error('Paste 1 to 100 numbers, one per line.');
  return rows.map(({line,v})=>{
    try {return {line,...convert(v,options)};}
    catch(e){return {line,error:e.message};}
  });
}
function csv(rows){
  const data=[['Line','Number','In words','Other system','Status'],...rows.map(r=>[r.line,r.display||'',r.words||'',r.alternate||'',r.error||(r.rounded?'Rounded':'OK')])];
  return '\uFEFF'+data.map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n');
}
if(typeof document==='undefined'){module.exports={convert,parse,small,bulkRows,csv};return;}

function readLink(){
  const hash=window.location.hash;
  if(hash.startsWith('#n=')) {
    try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
  }
  return hash;
}
const savedHash=readLink();
if(savedHash==='#embed')document.documentElement.classList.add('embedded');

const $=id=>document.getElementById(id);
const form=$('convert-form'),num=$('number'),list=$('numbers'),format=$('format'),lang=$('lang'),system=$('system');
const canonical=document.querySelector('link[rel=canonical]').href;
let bulk=false,current=null;
const options=()=>({format:format.value,lang:lang.value,system:system.value,style:$('style').value,brit:$('brit').checked,round:$('round').checked});
const say=(id,t)=>{$(id).textContent=t};
function clear(){
  if (current && window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
  current=null;
  $('error').hidden=true;
  $('answer').hidden=true;
  $('sample').hidden=false;
  $('manual-copy').hidden=true;
  $('manual-copy').value='';
  $('readings').replaceChildren();
  say('notice','');
  say('paper-words','');
  say('figures','');
  for(const el of [num,list])el.removeAttribute('aria-invalid');
}
function configure(){
  const currency=format.value!=='plain';
  if(currency)lang.value='en';
  lang.disabled=currency;
  const basic=Object.hasOwn(REG,lang.value),english=lang.value==='en';
  if(currency)system.value=format.value==='usd'?'international':'indian';
  system.disabled=currency||basic;
  $('brit').disabled=$('style').disabled=$('round').disabled=!english;
  const hint=currency?'English currency wording for cheques and invoices.':basic?'This language supports whole numbers from 0 to 100.':
    bulk?'Use ₹ or $ for currency rows and digits for ordinary numbers.':/^[+-]?\s*(₹|\$|rs\.?|inr|usd)/i.test(num.value.trim())?'A currency prefix selects rupees or dollars automatically.':'';
  say('hint',hint);$('hint').hidden=!hint;
  clear();
}
function toggle(many){
  bulk=many;
  $('single').setAttribute('aria-pressed',String(!many));
  $('bulk').setAttribute('aria-pressed',String(many));
  $('one-field').hidden=many;
  $('many-field').hidden=!many;
  $('convert').querySelector('span').textContent=many?'Convert list':'Convert to words';
  configure();
}
$('bulk').onclick=()=>toggle(true);
$('single').onclick=()=>toggle(false);
form.addEventListener('input',configure);
form.addEventListener('change',e=>{if(e.target.matches('select,[type=checkbox]'))configure()});
$('reset').onclick=()=>{form.reset();$('options').open=false;toggle(false);num.focus()};
for(const b of form.querySelectorAll('[data-value]'))b.onclick=()=>{
  num.value=b.dataset.value;
  format.value=num.value.startsWith('₹')?'inr':'plain';
  if(Object.hasOwn(REG,lang.value))lang.value='en';
  configure();
};
function preview(invoice){
  $('cheque').setAttribute('aria-pressed',String(!invoice));
  $('invoice').setAttribute('aria-pressed',String(invoice));
  $('preview').classList.toggle('bill',invoice);
  say('paper-title',invoice?'Invoice total':'Cheque preview');
  say('line-label',invoice?'Total payable in words':'Amount in words');
}
$('cheque').onclick=()=>preview(false);
$('invoice').onclick=()=>preview(true);
async function copyText(text,notice='notice',box='manual-copy',msg='Copied to clipboard.'){
  $(box).hidden=true;
  try{await navigator.clipboard.writeText(text);say(notice,msg)}
  catch{const field=$(box);field.value=text;field.hidden=false;field.focus();field.select();say(notice,'Select the text and copy it manually.')}
}
function add(parent,tag,text,cls){
  const child=document.createElement(tag);
  if(cls)child.className=cls;
  child.textContent=text;
  parent.append(child);
  return child;
}
function reading(label,number,words,secondary=false){
  const row=add($('readings'),'div','','reading');
  const cap=add(row,'div',label,'caption');
  add(cap,'span',number);
  add(row,'strong',words).lang=lang.value;
  if(secondary){
    const other=add(row,'button','Copy '+label.toLowerCase(),'text-button');
    other.type='button';other.onclick=()=>copyText(words);
  }
}
function showSingle(r){
  say('success',r.unit?'Amount in words':'Your result');
  const same=r.alternate===r.words&&r.display===r.second;
  if(r.unit){
    say('paper-words',r.words);say('figures',r.display);preview(false);
  }else{
    const name=r.regionalMode?lang.selectedOptions[0].textContent:same?'Indian & international':r.isIndian?'Indian':'International';
    reading(name,r.display,r.words);
    if(r.alternate&&!same)reading(r.isIndian?'International':'Indian',r.second,r.alternate,true);
  }
  $('preview').hidden=!r.unit;
  $('status-note').hidden=!r.unit;
  say('status-note',r.unit?(r.rounded?'Rounded to two decimal places. ':'')+'Check the figures and wording before use.':'');
}
function showList(rows){
  const valid=rows.filter(x=>!x.error).length;
  say('success',valid+' of '+rows.length+' converted');
  $('preview').hidden=true;
  const area=add($('readings'),'div','','batch');
  area.tabIndex=0;
  for(const row of rows){
    const item=add(area,'div','',row.error?'invalid':'');
    add(item,'span','Line '+row.line+(row.display?' · '+row.display:'')+(row.rounded?' · Rounded':''));
    add(item,'strong',row.error||row.words).lang=row.error?'en':lang.value;
    if(row.alternate&&row.words!==row.alternate)add(item,'small',row.alternate).lang=lang.value;
  }
  $('status-note').hidden=valid===rows.length;
  say('status-note','Correct the marked lines and convert again. CSV includes their status.');
}
function run(){
  clear();
  try{
    const opts=options();
    current=bulk?bulkRows(list.value,opts):convert(num.value,opts);
    if(bulk)showList(current);else showSingle(current);
    $('csv').hidden=!bulk;
    $('share').hidden=bulk;
    $('hear').hidden=bulk||!window.speechSynthesis;
    $('copy').disabled=bulk&&current.some(r=>r.error);
    $('sample').hidden=true;
    $('answer').hidden=false;
    const panel=$('panel');
    panel.focus({preventScroll:true});
    const rect=panel.getBoundingClientRect();
    if(rect.bottom>innerHeight || rect.top<80)panel.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }catch(err){
    const field=bulk?list:num;
    field.setAttribute('aria-invalid','true');
    $('error').hidden=false;say('error',err.message);field.focus();
  }
}
form.addEventListener('submit',e=>{e.preventDefault();run()});
$('copy').onclick=()=>copyText(bulk?current.map(r=>r.words).join('\n'):current.words);
$('hear').onclick=()=>{
  const text=new SpeechSynthesisUtterance(current.words);
  text.lang=lang.value==='en'?(current.unit==='usd'?'en-US':'en-IN'):lang.value+'-IN';
  window.speechSynthesis.cancel();
  text.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))say('notice','Speech is unavailable for this language on this device.')};
  window.speechSynthesis.speak(text);
};
$('csv').onclick=()=>{
  const file=new Blob([csv(current)],{type:'text/csv;charset=utf-8;'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);link.download='numbers-in-words.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
$('share').onclick=()=>{
  const params=new URLSearchParams({n:num.value.trim(),...options()});
  copyText(canonical+'#'+params.toString(),'notice','manual-copy','Link copied. Anyone with the link can see this amount.');
};
$('copy-embed').onclick=()=>copyText($('embed-source').value,'embed-message','embed-source');
$('start-bulk').onclick=()=>{toggle(true);$('calculator').scrollIntoView();list.focus({preventScroll:true})};
function restore(hash){
  if(!hash.startsWith('#n=')||hash.length>600)return;
  const params=new URLSearchParams(hash.slice(1));
  const number=params.get('n');
  if(!number||number.length>90)return;
  try{parse(number)}catch{return}
  toggle(false);
  for(const id of ['format','system','lang','style']){
    const sel=$(id);
    sel.value=[...sel.options].some(o=>o.value===params.get(id))?params.get(id):sel.options[0].value;
  }
  for(const id of ['round','brit'])$(id).checked=params.get(id)==='true';
  num.value=number;configure();run();
}
configure();
restore(savedHash);
window.addEventListener('hashchange',()=>restore(readLink()));
const headings=[...document.querySelectorAll('article h2')];
const anchors=[...document.querySelectorAll('.topics a')];
for(const a of anchors)a.addEventListener('click',()=>{$('mobile-topics').open=false});
let active='';
function highlight(){
  const id=headings.filter(h=>h.getBoundingClientRect().top<160).at(-1)?.id||'';
  if(id===active)return;
  active=id;
  for(const a of anchors)if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
if($('year'))say('year',new Date().getFullYear());
})();
