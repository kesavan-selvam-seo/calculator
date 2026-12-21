(() => {
'use strict';
const isotopeData={
  6:{name:'Lithium-6',symbol:'Li',description:'Stable, with three neutrons and three protons. Less abundant than lithium-7 in normal natural lithium.'},
  7:{name:'Lithium-7',symbol:'Li',description:'Stable and the more abundant isotope in natural lithium.'}
};
const buttons=[...document.querySelectorAll('[data-isotope]')];
const byId=id=>document.getElementById(id);
const select=n=>{
  const item=isotopeData[n];
  if(!item)return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.isotope)===n)));
  byId('iso-name').innerHTML=item.name+' (<sup>'+n+'</sup>'+item.symbol+')';
  byId('iso-neutrons').textContent=String(n-3);byId('iso-mass').textContent=String(n);
  byId('iso-description').textContent=item.description;
  const nucleus=byId('isotope-nucleus');
  nucleus.replaceChildren();
  const particle=(type,label)=>{const span=document.createElement('span');span.className='li-particle '+type;span.textContent=label;return span;};
  for(let i=0;i<3;i++){nucleus.append(particle('proton','p+'));nucleus.append(particle('neutron','n'));}
  if(n===7)nucleus.append(particle('neutron','n'));
  byId('isotope-diagram').setAttribute('aria-label',item.name+' nucleus with three protons and '+(n-3)+' neutrons, surrounded by three electrons in a schematic two-shell model');
};
buttons.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.isotope))));
const quiz=byId('li-quiz');
if(!quiz)return;
const output=quiz.querySelector('output');
quiz.addEventListener('change',event=>{
  if(!event.target.matches('input[type="radio"]'))return;
  const feedback=event.target.closest('fieldset').querySelector('.li-feedback');
  feedback.dataset.explanation ||= feedback.textContent;
  const right=event.target.value==='1';feedback.classList.toggle('correct',right);feedback.classList.toggle('incorrect',!right);
  feedback.textContent=(right?'Correct. ':'Try again. ')+feedback.dataset.explanation;feedback.hidden=false;
  const choices=[...quiz.querySelectorAll('input:checked')];output.textContent=choices.length+' of 4 answered · '+choices.filter(input=>input.value==='1').length+' correct';
});
quiz.addEventListener('reset',()=>{quiz.querySelectorAll('.li-feedback').forEach(p=>p.hidden=true);output.textContent='0 of 4 answered';});
})();
