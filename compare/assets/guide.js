(()=>{
'use strict';
const $=id=>document.getElementById(id);
const rows=[...document.querySelectorAll('#course-list tr')];
const entries=rows.map(row=>({id:row.dataset.id,name:row.cells[0].querySelector('a').textContent,course:row.cells[1].textContent.trim(),mode:row.cells[2].textContent.trim(),fee:row.cells[3].querySelector('strong').textContent,link:row.cells[3].querySelector('a').getAttribute('href'),check:document.getElementById(row.dataset.id).querySelector('.verify span').textContent}));
const query=$('course-query'),format=$('format'),count=$('count'),grade=$('grade');
function filter(){
 const q=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
 let n=0;
 rows.forEach(row=>{const matches=q.every(s=>row.textContent.toLowerCase().includes(s))&&(!format.value||row.dataset.mode===format.value)&&(!grade||!grade.value||(row.dataset.grade||'').split(',').includes(grade.value));row.hidden=!matches;if(matches)n++});
 count.textContent=n+' of '+rows.length+' options';$('empty').hidden=n>0;
}
Array.from(new Set(entries.map(x=>x.mode))).sort().forEach(x=>format.add(new Option(x,x)));
query.addEventListener('input',filter);format.addEventListener('change',filter);if(grade)grade.addEventListener('change',filter);filter();$('filters').hidden=false;
const first=$('first-course'),second=$('second-course');
for(const [i,select] of [first,second].entries()){
 entries.forEach((x,j)=>select.add(new Option(x.name,String(j),false,j===i)));
}
function preventSame(changed,other){
 if(changed.value===other.value){other.value=entries.findIndex((x,i)=>String(i)!==changed.value)}
 for(const [x,y] of [[first,second],[second,first]])for(const o of x.options)o.disabled=o.value===y.value;
}
function render(){
 const items=[entries[Number(first.value)],entries[Number(second.value)]];
 const table=document.createElement('table');table.className='side-by-side';table.setAttribute('aria-label','Side-by-side course comparison');
 const create=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el};
 const th=table.createTHead().insertRow();['Provider',...items.map(x=>x.name)].forEach(x=>{const n=create('th',x);n.scope='col';th.append(n)});
 const body=table.createTBody();
 [['Course','course'],['Format','mode'],['Listed fee','fee'],['Before paying','check'],['Provider page','link']].forEach(([label,key])=>{
 const r=body.insertRow();const h=create('th',label);h.scope='row';r.append(h);
 for(const x of items){
 const td=r.insertCell();
 if(key==='link'){const a=create('a','Official details ↗');a.href=x.link;a.target='_blank';a.rel='noopener';td.append(a)}
 else td.textContent=x[key];
 }});
 $('comparison').replaceChildren(table);
}
for(const [x,y] of [[first,second],[second,first]])x.addEventListener('change',()=>{preventSame(x,y);render()});
preventSame(first,second);render();$('compare-controls').hidden=false;
const form=$('budget-form');
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n);
form.addEventListener('submit',e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const n=id=>Number($(id).value||0);
 const total=n('tuition')*(1-n('waiver')/100)+n('extras')+n('monthly')*n('months');
 $('estimate').textContent=money(total);$('estimate-note').hidden=false;
});
$('budget-form').hidden=false;
})();
