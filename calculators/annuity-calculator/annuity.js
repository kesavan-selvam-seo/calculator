'use strict';
// Equal periodic cash flows; the nominal rate compounds at payment frequency.
function annuityValues({payment, goal, rate, years, frequency=12, due=false}) {
  const inverse=goal!==undefined, amount=inverse?goal:payment;
  if((inverse && payment!==undefined) || !Number.isFinite(amount) || amount<0 || amount>1e13 ||
     !Number.isFinite(rate) || rate<0 || rate>100 || !Number.isInteger(years) || years<1 || years>100 ||
     !Number.isInteger(frequency) || frequency<1 || frequency>365)
    throw new RangeError('Check the amount, rate, years and frequency.');
  const i=rate/(100*frequency), n=years*frequency, log=Math.log1p(i), timing=due?1+i:1;
  const fvFactor=k=>i===0?k:Math.expm1(k*log)/i;
  const pvFactor=k=>i===0?k:-Math.expm1(-k*log)/i;
  if(inverse) payment=goal/(fvFactor(n)*timing);
  const future=payment*fvFactor(n)*timing, present=payment*pvFactor(n)*timing;
  const total=payment*n, interest=i===0?0:Math.max(0,future-total);
  const rows=[];
  let opening=0;
  for(let year=1;year<=years;year++){
    const closing=payment*fvFactor(year*frequency)*timing, annual=payment*frequency;
    rows.push({year,opening,annual,interest:i===0?0:Math.max(0,closing-opening-annual),closing});
    opening=closing;
  }
  return {payment,future,present,total,interest,n,otherFuture:payment*fvFactor(n)*(due?1:1+i),effective:Math.expm1(frequency*log)*100,rows};
}
if(typeof module!=='undefined' && module.exports)module.exports=annuityValues;
