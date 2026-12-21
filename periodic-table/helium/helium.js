(() => {
'use strict';
const isotopeData={
  3:{name:'Helium-3',symbol:'He',description:'Stable, with one neutron and two protons. A rare isotope in natural helium.'},
  4:{name:'Helium-4',symbol:'He',description:'Stable and the dominant isotope in natural helium on Earth.'}
};
const buttons=[...document.querySelectorAll('[data-isotope]')];
const byId=id=>document.getElementById(id);
const select=n=>{
  const item=isotopeData[n];
  if(!item)return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.isotope)===n)));
  byId('iso-name').innerHTML=item.name+' (<sup>'+n+'</sup>'+item.symbol+')';
  byId('iso-neutrons').textContent=String(n-2);byId('iso-mass').textContent=String(n);
  byId('iso-description').textContent=item.description;
  const nucleus=byId('isotope-nucleus');
  nucleus.replaceChildren();
  const particle=(type,label)=>{const span=document.createElement('span');span.className='he-particle '+type;span.textContent=label;return span;};
  nucleus.append(particle('proton','p+'));
  for(let i=2;i<n;i++)nucleus.append(particle('neutron','n'));
  nucleus.append(particle('proton','p+'));
  byId('isotope-diagram').setAttribute('aria-label',item.name+' nucleus with two protons and '+(n-2)+' neutron'+(n===3?'':'s')+', surrounded by two electrons in a schematic shell model');
};
buttons.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.isotope))));
const quiz=byId('he-quiz');
if(!quiz)return;
const output=quiz.querySelector('output');
quiz.addEventListener('change',event=>{
  if(!event.target.matches('input[type="radio"]'))return;
  const feedback=event.target.closest('fieldset').querySelector('.he-feedback');
  feedback.dataset.explanation ||= feedback.textContent;
  const right=event.target.value==='1';feedback.classList.toggle('correct',right);feedback.classList.toggle('incorrect',!right);
  feedback.textContent=(right?'Correct. ':'Try again. ')+feedback.dataset.explanation;feedback.hidden=false;
  const choices=[...quiz.querySelectorAll('input:checked')];output.textContent=choices.length+' of 4 answered · '+choices.filter(input=>input.value==='1').length+' correct';
});
quiz.addEventListener('reset',()=>{quiz.querySelectorAll('.he-feedback').forEach(p=>p.hidden=true);output.textContent='0 of 4 answered';});
})();
