'use strict';

// Use integer Gregorian days throughout. Local time is used only to prefill today.
const BusinessDays = (() => {
  const dayMs = 86400000;
  const iso = day => new Date(day * dayMs).toISOString().slice(0,10);
  function parse(date) {
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || date.startsWith('0000')) throw new RangeError('Use a valid date in YYYY-MM-DD format.');
    const day = Date.parse(date+'T00:00:00Z') / dayMs;
    if (!Number.isInteger(day) || iso(day)!==date) throw new RangeError('Check the month and day of '+date+'.');
    return day;
  }
  const first = parse('0001-01-01'), last = parse('9999-12-31');
  const weekday = day => ((day+4)%7+7)%7;
  const weekendRules = {
    satSun: (d,w) => w===0 || w===6,
    friSat: (d,w) => w===5 || w===6,
    sun: (d,w) => w===0,
    secondFourth: (d,w) => w===0 || (w===6 && [2,4].includes(Math.ceil(new Date(d*dayMs).getUTCDate()/7))),
    none: () => false
  };
  // Published observed dates, including New Year 2028 observed on 31 Dec 2027.
  // Sources and coverage are also listed in the page's holiday section.
  const dates = {
    us: [
      '2026-01-01 01-19 02-16 05-25 06-19 07-03 09-07 10-12 11-11 11-26 12-25',
      '2027-01-01 01-18 02-15 05-31 06-18 07-05 09-06 10-11 11-11 11-25 12-24 12-31',
      '2028-01-17 02-21 05-29 06-19 07-04 09-04 10-09 11-10 11-23 12-25'
    ],
    ew: [
      '2026-01-01 04-03 04-06 05-04 05-25 08-31 12-25 12-28',
      '2027-01-01 03-26 03-29 05-03 05-31 08-30 12-27 12-28',
      '2028-01-03 04-14 04-17 05-01 05-29 08-28 12-25 12-26'
    ],
    india: ['2026-01-26 08-15 10-02','2027-01-26 08-15 10-02','2028-01-26 08-15 10-02'],
    none: []
  };
  const calendars = {};
  for (const [key,years] of Object.entries(dates)) {
    calendars[key] = years.flatMap(row=>row.slice(5).split(' ').map(md=>parse(row.slice(0,5)+md)));
  }
  const from = parse('2026-01-01'), to = parse('2028-12-31');
  function calculate({date,days,include=false,weekend='satSun',calendar='none',custom=[]}) {
    const start = parse(date);
    if (!Number.isInteger(days) || Math.abs(days)>100000) throw new RangeError('Enter up to 100,000 whole business days.');
    const off = weekendRules[weekend];
    if (!Object.hasOwn(weekendRules,weekend) || !Object.hasOwn(calendars,calendar)) throw new RangeError('Select a valid calendar.');
    const holidays = new Set([...calendars[calendar], ...custom.map(parse)]);
    const type = d => off(d,weekday(d)) ? 'weekend' : holidays.has(d) ? 'holiday' : 'work';
    const step = days<0 ? -1 : 1;
    const count = Math.abs(days);
    let end=start, remaining=count, weekends=0, skipped=[];
    const included = include && count>0 && type(start)==='work';
    if (included) remaining--;
    while (remaining>0) {
      end+=step;
      if (end<first || end>last) throw new RangeError('The result falls outside years 0001–9999. Choose a closer date.');
      const kind=type(end);
      if (kind==='work') remaining--;
      else if (kind==='weekend') weekends++;
      else skipped.push(end);
    }
    if (calendar!=='none' && (Math.min(start,end)<from || Math.max(start,end)>to)) {
      throw new RangeError('Holiday presets cover 2026–2028. Select “No preset” and enter your own holidays for this range.');
    }
    return {start,end,days,count,weekends,skipped,included,elapsed:Math.abs(end-start),type};
  }
  return {calculate,iso,parse,weekday,dayMs,first,last};
})();
if (typeof module!=='undefined' && module.exports) module.exports=BusinessDays;
