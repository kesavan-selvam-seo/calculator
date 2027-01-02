'use strict';
const assert=require('node:assert/strict');
const calc=require('../calculators/antilog-calculator/antilog.js');
const near=(actual,want,rel=1e-11)=>assert(Math.abs(actual-want)<=rel*Math.abs(want),actual+' != '+want);
near(Number(calc(10,2.5).display),316.22776601683796);
assert.equal(calc(10,-2).display,'0.01');
near(Number(calc(Math.E,2).display),7.38905609893065);
assert.equal(calc(2,10).display,'1024');
assert.equal(calc(.5,-3).display,'8');
assert.equal(calc(.01,0).exact,'1');
assert.equal(calc(10,1000).scientific,'1e+1000');
assert.equal(calc(10,-1000).scientific,'1e-1000');
assert.equal(calc(2,100).exact,(2n**100n).toString());
assert.equal(calc(10,1000).exact.length,1001);
assert.equal(calc(10,2.5,6).display,'316.228');
assert.equal(calc(10,2.5,15).display,'316.227766016838');
assert.equal(calc(2,3,3).display,'8');
assert.equal(calc(9999,1,3).scientific,'1e+4');
for(const [base,x,d] of [[0,2,12],[-2,3,12],[1,2,12],[NaN,3,12],[Infinity,3,12],[2,NaN,12],[2,1001,12],[2,-1001,12],[2,3,16],[2,3,2]])
 assert.throws(()=>calc(base,x,d),RangeError);
let state=726352;
const rnd=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
for(let i=0;i<2000;i++){
 const b=10**(rnd()*6-3),x=rnd()*80-40,r=calc(b,x,12),v=b**x;
 near(Number(r.scientific),v);
 assert(Number(r.coefficient)>=1&&Number(r.coefficient)<10);
}
for(let i=0;i<200;i++){
 const base=2+Math.floor(rnd()*100),x=Math.floor(rnd()*100);
 const r=calc(base,x);
 assert.equal(r.exact,(BigInt(base)**BigInt(x)).toString());
}
console.log('Antilog reference, range, precision, exact integer and 2,200 generated checks passed');
