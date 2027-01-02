'use strict';

// UTC civil dates keep elapsed-day arithmetic independent of daylight saving.
const AgeGap = (() => {
  const dayMs = 86400000;
  function utc(year, month, day) {
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return date;
  }
  function parse(input) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) throw new RangeError('Enter a complete date.');
    const [year,month,day] = input.split('-').map(Number);
    if (year<1 || utc(year,month,day).toISOString().slice(0,10)!==input)
      throw new RangeError('Enter a valid calendar date.');
    return utc(year,month,day);
  }
  // Always start at the original day. A short month must not shift later months.
  function shift(start, months) {
    const y = start.getUTCFullYear(), m = start.getUTCMonth()+1+months;
    const last = utc(y,m+1,0).getUTCDate();
    return utc(y,m,Math.min(start.getUTCDate(),last));
  }
  function difference(a,b) {
    const [start,end] = a<=b ? [a,b] : [b,a];
    let months = (end.getUTCFullYear()-start.getUTCFullYear())*12+
      end.getUTCMonth()-start.getUTCMonth();
    if (shift(start,months)>end) months--;
    const anchor = shift(start,months);
    const totalDays = (end-start)/dayMs;
    return {
      years:Math.floor(months/12), months:months%12, days:(end-anchor)/dayMs,
      totalMonths:months, weeks:Math.floor(totalDays/7), remainingDays:totalDays%7,
      totalDays, anchor
    };
  }
  function compare(first, second, asOf) {
    const a=parse(first), b=parse(second), ref=parse(asOf);
    if (a>ref || b>ref) throw new RangeError('Choose a comparison date on or after both dates of birth.');
    return {older:a<b?'A':b<a?'B':null,gap:difference(a,b),a:difference(a,ref),b:difference(b,ref)};
  }
  function compareNumbers(first,second,mode) {
    if (![first,second].every(n=>Number.isInteger(n) && n >= (mode==='age'?0:1) && n<=9999))
      throw new RangeError('Enter two whole numbers.');
    const aOlder=mode==='age'?first>second:first<second;
    return {difference:Math.abs(first-second),older:first===second?null:aOlder?'A':'B'};
  }
  return {parse,compare,compareNumbers};
})();
if (typeof module!=='undefined' && module.exports) module.exports=AgeGap;
