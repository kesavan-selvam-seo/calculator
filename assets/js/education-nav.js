/* Education disclosure navigation. Native details remains functional without JS. */
(function(){
'use strict';
function init(){
 const header=document.querySelector('body > header');if(!header)return;
 const paths=[["NCERT Solutions","/ncert-solutions/"],["JEE Main","/jee-main/"],["JEE Advanced","/jee-advanced/"],["Education Guides","/blog/education/"]];
 const path=location.pathname;const selected=paths.find(([,url])=>path.startsWith(url));
 const containers=header.querySelectorAll('.nav-center,.mobile-nav-panel,#nav-links,#primary-nav,.et-mobile nav,.jr-mobile nav');
 containers.forEach(nav=>{
  if(!nav.querySelector(':scope > .cp-education-nav')){
   const anchors=Array.from(nav.children).filter(el=>el.tagName==='A');
   const edu=anchors.find(a=>a.getAttribute('href')==='/blog/education/');
   if(!edu)return;
   const d=document.createElement('details');d.className='cp-education-nav';
   d.innerHTML='<summary class="nav-link"><span>Education</span><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m4 6 4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="cp-education-panel"></div>';
   paths.forEach(([label,url])=>{const a=document.createElement('a');a.href=url;a.textContent=label;d.lastElementChild.append(a)});
   edu.replaceWith(d);
   anchors.filter(a=>['/ncert-solutions/','/jee-main/','/jee-advanced/'].includes(a.getAttribute('href'))).forEach(a=>a.remove());
  }
  if(nav.matches('.mobile-nav-panel')&&!Array.from(nav.children).some(a=>a.tagName==='A'&&a.getAttribute('href')==='/exam-tools/')){
   const a=document.createElement('a');a.href='/exam-tools/';a.className='nav-link';a.textContent='Exam Tools';nav.insertBefore(a,nav.querySelector(':scope > .cp-education-nav'));
  }
 });
 const menus=Array.from(header.querySelectorAll('.cp-education-nav'));
 menus.forEach(d=>{
  if(d.dataset.cpBound)return;d.dataset.cpBound='1';
  const summary=d.querySelector('summary');
  d.classList.toggle('is-current',Boolean(selected));
  d.querySelectorAll('a').forEach(a=>{if(selected&&a.getAttribute('href')===selected[1])a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  let hovered=false,pinned=false;
  const desktop=()=>matchMedia('(hover:hover) and (pointer:fine)').matches&&!d.closest('.mobile-nav-panel,.et-mobile,.jr-mobile,#primary-nav.open')&&!(d.closest('#nav-links')&&matchMedia('(max-width:990px)').matches);
  const close=()=>{d.open=false;pinned=false;hovered=false};
  d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&desktop()){hovered=true;d.open=true}});
  d.addEventListener('pointerleave',()=>{hovered=false;if(!pinned&&!d.contains(document.activeElement))d.open=false});
  summary.addEventListener('click',e=>{if(e.detail>0&&hovered&&desktop()){e.preventDefault();if(pinned)close();else{pinned=true;d.open=true}}else{pinned=!d.open}});
  d.addEventListener('focusout',()=>{queueMicrotask(()=>{if(!d.contains(document.activeElement)&&!hovered)close()})});
  document.addEventListener('pointerdown',e=>{if(!d.contains(e.target))close()});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&d.open){e.preventDefault();e.stopPropagation();close();summary.focus()}});
  d.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
