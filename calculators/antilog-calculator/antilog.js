'use strict';
// Scientific notation avoids overflow and underflow when b^x cannot be stored
// as a regular JavaScript number. Exact integers are retained when practical.
function antilog(base, exponent, digits=12) {
  if(!Number.isFinite(base)||base<=0||base===1||!Number.isFinite(exponent)||Math.abs(exponent)>1000||
     !Number.isInteger(digits)||digits<3||digits>15)
    throw new RangeError('Use a positive finite base other than 1, an exponent from -1000 to 1000, and 3 to 15 significant digits.');
  const log10=exponent*Math.log10(base);
  let power=Math.floor(log10), coefficient=Math.pow(10,log10-power);
  let exact=null;
  if(exponent===0)exact='1';
  else if(Number.isSafeInteger(base)&&Number.isInteger(exponent)&&exponent>=0&&log10<1200)
    exact=(BigInt(base)**BigInt(exponent)).toString();
  const value=base**exponent;
  if(Number.isFinite(value)&&value>=1e-300&&value>0) {
    const parts=value.toExponential(digits-1).split('e');
    coefficient=Number(parts[0]);power=Number(parts[1]);
  } else {
    coefficient=Number(coefficient.toPrecision(digits));
    if(coefficient>=10){coefficient=1;power++;}
  }
  if(exact!==null){
    power=exact.length-1;
    let first=exact.slice(0,digits);
    if(exact.length>digits&&exact[digits]>='5')first=(BigInt(first)+1n).toString();
    if(first.length>digits){first=first.slice(0,digits);power++;}
    coefficient=Number((Number(first)/10**(first.length-1)).toPrecision(digits));
  }
  const coefficientText=String(coefficient);
  const scientific=coefficientText+'e'+(power>=0?'+':'')+power;
  const plain=power>=-6&&power<digits;
  const display=exact!==null&&exact.length<=digits?exact:plain?String(Number(scientific)):scientific;
  const exactDisplay=(exact!==null&&display===exact)||(base===10&&Number.isInteger(exponent));
  return {base,exponent,digits,coefficient:coefficientText,power,scientific,display,exact,exactDisplay,log10,
    outside:!Number.isFinite(value)||value===0||value<1e-300};
}
if(typeof module!=='undefined'&&module.exports)module.exports=antilog;
