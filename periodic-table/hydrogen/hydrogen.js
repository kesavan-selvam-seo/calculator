(() => {
'use strict';
const isotopeData={
  1:{name:'Protium',symbol:'H',description:'Stable, and by far the most abundant isotope of hydrogen.'},
  2:{name:'Deuterium',symbol:'H',description:'Stable, with one neutron in addition to one proton.'},
  3:{name:'Tritium',symbol:'H',description:'Radioactive, with two neutrons and a half-life of about 12.3 years.'}
};
const buttons=[...document.querySelectorAll('[data-isotope]')];
const byId=id=>document.getElementById(id);
const select=n=>{
  const item=isotopeData[n];
  if(!item)return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.isotope)===n)));
  byId('iso-name').innerHTML=item.name+' (<sup>'+n+'</sup>'+item.symbol+')';
  byId('iso-neutrons').textContent=String(n-1);byId('iso-mass').textContent=String(n);
  byId('iso-description').textContent=item.description;
  const nucleus=byId('isotope-nucleus');
  nucleus.replaceChildren();
  const particle=(type,label)=>{const span=document.createElement('span');span.className='hyd-particle '+type;span.textContent=label;return span;};
  nucleus.append(particle('proton','p+'));
  for(let i=1;i<n;i++)nucleus.append(particle('neutron','n'));
  byId('isotope-diagram').setAttribute('aria-label',item.name+' nucleus with one proton and '+(n-1)+' neutron'+(n===2?'':'s')+', surrounded by one electron in a schematic shell model');
};
buttons.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.isotope))));
const quiz=byId('hyd-quiz');
if(!quiz)return;
const output=quiz.querySelector('output');
quiz.addEventListener('change',event=>{
  if(!event.target.matches('input[type="radio"]'))return;
  const feedback=event.target.closest('fieldset').querySelector('.hyd-feedback');
  feedback.dataset.explanation ||= feedback.textContent;
  const right=event.target.value==='1';feedback.classList.toggle('correct',right);feedback.classList.toggle('incorrect',!right);
  feedback.textContent=(right?'Correct. ':'Try again. ')+feedback.dataset.explanation;feedback.hidden=false;
  const choices=[...quiz.querySelectorAll('input:checked')];output.textContent=choices.length+' of 4 answered · '+choices.filter(input=>input.value==='1').length+' correct';
});
quiz.addEventListener('reset',()=>{quiz.querySelectorAll('.hyd-feedback').forEach(p=>p.hidden=true);output.textContent='0 of 4 answered';});
})();
