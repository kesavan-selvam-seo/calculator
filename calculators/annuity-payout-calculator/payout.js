'use strict';

// Fixed-term, nominal annual rate compounded once per payment period.
// Use the present value of remaining payments to avoid magnifying a rounding
// error by (1 + i)^n on very long terms.
function annuityPayout({fund, payment, rate, years, reserve=0, frequency=12, due=false}) {
  const inverse = payment !== undefined;
  const amount = inverse ? payment : fund;
  if ((inverse && fund !== undefined) || !Number.isFinite(amount) || amount<=0 ||
      !Number.isFinite(rate) || rate<0 || rate>60 ||
      !Number.isInteger(years) || years<1 || years>100 ||
      ![1,2,4,12].includes(frequency) || !Number.isFinite(reserve) || reserve<0)
    throw new RangeError('Check the amount, term, interest rate and payment frequency.');
  if (!inverse && reserve>fund) throw new RangeError('The ending reserve cannot exceed the starting fund.');

  const i=rate/(100*frequency), n=frequency*years;
  const timing=due ? 1+i : 1;
  const log=Math.log1p(i);
  const annuityFactor=k=>i===0 ? k : -Math.expm1(-k*log)/i;
  const discount=k=>Math.exp(-k*log);
  if (inverse) {
    fund = payment*timing*annuityFactor(n)+reserve*discount(n);
  } else {
    payment = ((fund-reserve)/annuityFactor(n)+reserve*i)/timing;
  }

  const annual=payment*frequency;
  const rows=[];
  let opening=fund;
  for(let year=1;year<=years;year++){
    const left=n-year*frequency;
    const closing=payment*timing*annuityFactor(left)+reserve*discount(left);
    const interest=i===0 ? 0 : Math.max(0,closing-opening+annual);
    rows.push({year,opening,interest,annual,closing});
    opening=closing;
  }
  const total=payment*n;
  const interest=i===0 ? 0 : Math.max(0,total+reserve-fund);
  return {fund,payment,annual,total,interest,reserve,n,rows};
}
if(typeof module!=='undefined' && module.exports) module.exports=annuityPayout;
