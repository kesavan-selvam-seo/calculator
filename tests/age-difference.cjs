'use strict';
const assert=require('node:assert/strict');
const {compare,parse,compareNumbers}=require('../calculators/age-difference-calculator/age-gap.js');
const cases=[
  ['1995-04-15','1998-09-22',3,5,7,1256],
  ['2018-11-20','2021-02-05',2,2,16,808],
  ['1999-12-31','2000-01-01',0,0,1,1],
  ['2000-02-29','2001-02-28',1,0,0,365],
  ['2000-02-29','2001-03-01',1,0,1,366],
  ['2000-02-29','2004-02-29',4,0,0,1461],
  ['2000-02-28','2000-03-01',0,0,2,2],
  ['1900-02-28','1900-03-01',0,0,1,1],
  ['2021-01-31','2021-02-28',0,1,0,28],
  ['2020-01-31','2020-03-30',0,1,30,59],
  ['2020-01-31','2020-03-31',0,2,0,60],
  ['2024-03-09','2024-03-11',0,0,2,2],
  ['2024-11-02','2024-11-04',0,0,2,2],
  ['0001-01-01','0002-01-01',1,0,0,365],
  ['2015-06-08','2015-06-08',0,0,0,0]
];
for(const [a,b,y,m,d,total] of cases){
  const x=compare(a,b,b),z=compare(b,a,'2027-01-02');
  assert.equal(x.older,a===b?null:'A');
  assert.equal(z.older,a===b?null:'B');
  assert.deepEqual(x.gap,z.gap);
  assert.deepEqual(x.a,x.gap);
  assert.equal(x.b.totalDays,0);
  const g=x.gap;
  assert.deepEqual([g.years,g.months,g.days,g.totalDays],[y,m,d,total]);
  assert.equal(g.totalMonths,12*y+m);
  assert.equal(g.weeks*7+g.remainingDays,total);
  assert.equal(g.anchor.getTime()+g.days*86400000,parse(b).getTime());
}
for(const date of ['1900-02-29','2024-02-30','2023-04-31','0000-01-01','2024-13-01',''])assert.throws(()=>parse(date));
assert.throws(()=>compare('2000-01-01','2002-01-01','2001-01-01'));
assert.deepEqual(compareNumbers(25,30,'age'),{older:'B',difference:5});
assert.deepEqual(compareNumbers(1998,2000,'year'),{older:'A',difference:2});
assert.deepEqual(compareNumbers(0,0,'age'),{older:null,difference:0});
assert.throws(()=>compareNumbers(-1,2,'age'));
assert.throws(()=>compareNumbers(22.2,20,'age'));
console.log(cases.length+' date pairs in both orders, numeric comparisons and invalid inputs passed.');
