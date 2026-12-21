(() => {
'use strict';
const isotopeData={
  9:{name:'Beryllium-9',symbol:'Be',description:'The only stable isotope of beryllium; it determines the standard atomic weight.'},
  10:{name:'Beryllium-10',symbol:'Be',description:'A radioactive isotope with six neutrons, occurring naturally only in trace amounts.'}
};
const buttons=[...document.querySelectorAll('[data-isotope]')];
const byId=id=>document.getElementById(id);
const select=n=>{
  const item=isotopeData[n];
  if(!item)return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.isotope)===n)));
  byId('iso-name').innerHTML=item.name+' (<sup>'+n+'</sup>'+item.symbol+')';
  byId('iso-neutrons').textContent=String(n-4);byId('iso-mass').textContent=String(n);
  byId('iso-description').textContent=item.description;
  const nucleus=byId('isotope-nucleus');
  nucleus.replaceChildren();
  const particle=(type,label)=>{const span=document.createElement('span');span.className='be-particle '+type;span.textContent=label;return span;};
  for(let i=0;i<4;i++){nucleus.append(particle('proton','p+'));nucleus.append(particle('neutron','n'));}
  for(let i=8;i<n;i++)nucleus.append(particle('neutron','n'));
  byId('isotope-diagram').setAttribute('aria-label',item.name+' nucleus with four protons and '+(n-4)+' neutrons, surrounded by four electrons in a schematic two-shell model');
};
buttons.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.isotope))));
const quiz=byId('be-quiz');
if(!quiz)return;
const output=quiz.querySelector('output');
quiz.addEventListener('change',event=>{
  if(!event.target.matches('input[type="radio"]'))return;
  const feedback=event.target.closest('fieldset').querySelector('.be-feedback');
  feedback.dataset.explanation ||= feedback.textContent;
  const right=event.target.value==='1';feedback.classList.toggle('correct',right);feedback.classList.toggle('incorrect',!right);
  feedback.textContent=(right?'Correct. ':'Try again. ')+feedback.dataset.explanation;feedback.hidden=false;
  const choices=[...quiz.querySelectorAll('input:checked')];output.textContent=choices.length+' of 4 answered · '+choices.filter(input=>input.value==='1').length+' correct';
});
quiz.addEventListener('reset',()=>{quiz.querySelectorAll('.be-feedback').forEach(p=>p.hidden=true);output.textContent='0 of 4 answered';});
})();
