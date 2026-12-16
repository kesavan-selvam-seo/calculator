(()=>{'use strict';
 const input=document.querySelector('#db-search-input');
 if(input){
  const groups=[...document.querySelectorAll('[data-db-cluster]')],cards=[...document.querySelectorAll('[data-db-topic]')],buttons=[...document.querySelectorAll('[data-db-filter]')],result=document.querySelector('#db-result');
  let filter='all';
  const normalize=s=>s.toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim();
  function refresh(){let query=normalize(input.value),terms=query.split(/\s+/).filter(Boolean),count=0;for(const card of cards){const hay=normalize(card.dataset.dbTopic);const visible=(filter==='all'||card.closest('[data-db-cluster]').dataset.dbCluster===filter)&&terms.every(t=>hay.includes(t));card.hidden=!visible;if(visible)count++}
   groups.forEach(g=>g.hidden=![...g.querySelectorAll('[data-db-topic]')].some(c=>!c.hidden));result.textContent=count+' '+(count===1?'comparison':'comparisons')+(query||filter!=='all'?' found':' available');
   document.querySelector('#db-empty').hidden=count!==0;
  }
  document.querySelector('.db-search').hidden=false;document.querySelector('.db-filter').hidden=false;input.addEventListener('input',refresh);buttons.forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.dbFilter;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));refresh()}));document.querySelector('#db-clear').addEventListener('click',()=>{input.value='';filter='all';buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dbFilter==='all')));refresh();input.focus()});refresh();
 }
 const quiz=document.querySelector('#db-quiz');
 if(quiz){let controls=quiz.querySelector('.db-quiz-controls'),score=quiz.querySelector('#db-score');controls.hidden=false;quiz.addEventListener('submit',e=>{e.preventDefault();let n=0,answered=0;let fieldsets=[...quiz.querySelectorAll('fieldset')];fieldsets.forEach(f=>{const chosen=f.querySelector('input:checked');if(chosen){answered++;if(chosen.value===f.dataset.correct)n++;f.querySelector('details').open=true}});score.textContent=answered===fieldsets.length?(n+' of '+fieldsets.length+' correct. Review the explanations below each question.'):'Answered '+answered+' of '+fieldsets.length+' questions. Complete the remaining questions to score.';});quiz.addEventListener('reset',()=>{score.textContent='';quiz.querySelectorAll('details').forEach(d=>d.open=false)})}
})();
