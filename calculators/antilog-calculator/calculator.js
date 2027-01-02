(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const set=(id,v)=>{get(id).textContent=v;};
  const form=get('plan'),narrow=matchMedia('(max-width:850px)');
  let result=null,timer;
  const validNumber=/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const read=id=>{
    const raw=get(id).value.trim().replaceAll('−','-');
    return validNumber.test(raw)?Number(raw.replaceAll(',','')):NaN;
  };
  function error(id,errId,message){
    set(errId,message);
    get(id).setAttribute('aria-invalid',String(!!message));
    return !!message;
  }
  function displayPower(id,base,exponent){
    const sup=document.createElement('sup');sup.textContent=exponent;
    get(id).replaceChildren(base,sup);
  }
  function update(){
    clearTimeout(timer);
    const mode=get('baseType').value,custom=mode==='custom';
    get('customField').hidden=!custom;
    const exponent=read('exponent'),base=custom?read('customBase'):mode==='e'?Math.E:Number(mode);
    const invalidX=error('exponent','exponentError',Number.isFinite(exponent)&&Math.abs(exponent)<=1000?'':'Enter a number from −1,000 to 1,000.');
    const invalidBase=error('customBase','baseError',!custom||(Number.isFinite(base)&&base>0&&base!==1)?'':'Enter a finite positive base other than 1.');
    const invalid=invalidX||invalidBase;
    get('invalid').hidden=!invalid;get('report').hidden=invalid;get('precisionTag').hidden=invalid;
    set('copy','Copy result');set('copyExact','Copy exact integer');set('copyStatus','');
    if(invalid){result=null;set('status','');return;}
    const digits=Number(get('digits').value);
    result=antilog(base,exponent,digits);
    const baseLabel=mode==='e'?'e':String(base),expLabel=String(exponent);
    const sign=result.exactDisplay?' =':' ≈';
    set('eqBase',baseLabel);set('eqExponent',expLabel);set('eqSign',sign);
    set('precisionTag',result.exactDisplay?'Exact value':digits+' significant digits');
    set('amount',result.display);get('amount').classList.toggle('long',result.display.length>11);
    set('resultType',result.exactDisplay?'Exact value':'Rounded approximation');
    set('coefficient',result.coefficient);set('power',result.power);
    set('baseUsed',mode==='e'?'e (natural)':mode==='10'?'10 (common)':mode==='2'?'2 (binary)':String(base));
    set('stepBase',baseLabel);set('stepExponent',expLabel);set('stepSign',sign+' ');set('stepResult',result.display);
    set('reverseBase',baseLabel);displayPower('reverseExpression',baseLabel,expLabel);set('reverseValue',expLabel);
    const showExact=result.exact!==null&&result.exact!==result.display;
    get('exactPanel').hidden=!showExact;if(!showExact)get('exactPanel').open=false;
    set('exactValue',showExact?result.exact:'');
    const notices=[];
    if(result.outside)notices.push('The result is very large or very small. Scientific notation preserves its magnitude.');
    if(base!==1&&Math.abs(base-1)<1e-8)notices.push('The base is extremely close to 1. Input and output precision may affect the displayed result.');
    set('notice',notices.join(' '));get('notice').hidden=!notices.length;
    timer=setTimeout(()=>set('status','Antilog result '+result.display+(result.exactDisplay?', exact.':', approximate.')),250);
  }
  function reset(){
    form.reset();get('exactPanel').open=false;update();
  }
  async function copy(id,exact){
    if(!result)return;
    const value=exact?result.exact:result.display;
    try{
      await navigator.clipboard.writeText(value);
      if(result&&(exact?result.exact:result.display)===value){set(id,'Copied');set('copyStatus','Result copied to clipboard.');}
    }catch{
      const node=get(exact?'exactValue':'amount');
      const range=document.createRange();range.selectNodeContents(node);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      set(id,'Select and copy');set('copyStatus','Result selected. Use your device copy command.');
    }
  }
  get('resetPlan').addEventListener('click',reset);
  get('copy').addEventListener('click',()=>copy('copy',false));
  get('copyExact').addEventListener('click',()=>copy('copyExact',true));
  document.querySelectorAll('button[data-exp]').forEach(btn=>btn.addEventListener('click',()=>{
    get('baseType').value=btn.dataset.base;get('exponent').value=btn.dataset.exp;
    if(btn.dataset.custom)get('customBase').value=btn.dataset.custom;
    get('exactPanel').open=false;update();
    get('result').focus({preventScroll:true});get('result').scrollIntoView({block:narrow.matches?'start':'nearest'});
  }));
  form.addEventListener('input',update);form.addEventListener('change',update);
  form.addEventListener('submit',e=>{
    e.preventDefault();update();
    const target=form.querySelector('[aria-invalid=true]')||get('result');
    target.focus({preventScroll:true});target.scrollIntoView({block:result&&narrow.matches?'start':'nearest'});
  });
  const toc=()=>{get('contents').open=!narrow.matches;};
  narrow.addEventListener('change',toc);toc();update();
})();
