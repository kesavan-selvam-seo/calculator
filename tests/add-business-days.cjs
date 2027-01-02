'use strict';
const assert = require('node:assert/strict');
const {calculate,iso,parse} = require('../calculators/add-business-days-calculator/business-days.js');
let checks=0;
function check(date,days,expected,settings={}) {
  const result=calculate({date,days,...settings});
  assert.equal(iso(result.end),expected);
  assert.equal(result.elapsed,Math.abs(days)+result.weekends+result.skipped.length-Number(result.included));
  checks++;
  return result;
}
for (const [count,end] of [[1,'01-11'],[3,'01-13'],[5,'01-15'],[7,'01-19'],[10,'01-22'],[15,'01-29'],[20,'02-05'],[30,'02-19']]) {
  check('2027-01-08',count,'2027-'+end);
  check('2027-'+end,-count,'2027-01-08');
}
check('2027-01-18',-3,'2027-01-13');
check('2027-01-18',-3,'2027-01-14',{include:true});
check('2027-01-12',1,'2027-01-12',{include:true});
check('2027-01-09',1,'2027-01-11',{include:true});
check('2027-01-09',0,'2027-01-09',{include:true});
check('2027-01-08',1,'2027-01-09',{weekend:'none'});
check('2027-01-08',1,'2027-01-09',{weekend:'sun'});
check('2027-01-07',1,'2027-01-10',{weekend:'friSat'});
check('2027-01-08',1,'2027-01-11',{weekend:'secondFourth'});
check('2027-01-22',1,'2027-01-25',{weekend:'secondFourth'});
check('2027-01-29',1,'2027-01-30',{weekend:'secondFourth'});
check('2028-02-28',1,'2028-02-29');
check('2027-03-12',1,'2027-03-15');
check('2027-11-08',-1,'2027-11-05');
check('2027-01-08',5,'2027-01-18',{custom:['2027-01-11']});
check('2027-01-25',1,'2027-01-27',{calendar:'india'});
check('2027-01-26',-1,'2027-01-25',{calendar:'india',include:true});
check('2027-03-25',1,'2027-03-30',{calendar:'ew'});
check('2027-12-29',-1,'2027-12-24',{calendar:'ew'});
check('2027-12-30',1,'2028-01-03',{calendar:'us'});
const overlap=check('2027-07-02',1,'2027-07-06',{calendar:'us',custom:['2027-07-04','2027-07-05','2027-07-05']});
assert.deepEqual(overlap.skipped,[parse('2027-07-05')]);
assert.equal(overlap.weekends,2);
check('2027-01-01',100000,'2300-10-17',{weekend:'none'});
assert.throws(()=>parse('2027-02-29'));
assert.throws(()=>parse(''));
assert.throws(()=>calculate({date:'2027-01-01',days:1.5}));
assert.throws(()=>calculate({date:'2027-01-01',days:100001}));
assert.throws(()=>calculate({date:'2026-01-01',days:-1,calendar:'us'}));
assert.throws(()=>calculate({date:'2028-12-31',days:1,calendar:'ew'}));
assert.throws(()=>calculate({date:'0001-01-01',days:-1}));
assert.throws(()=>calculate({date:'9999-12-31',days:1}));
console.log(checks+' date comparisons and 8 rejection cases passed');
