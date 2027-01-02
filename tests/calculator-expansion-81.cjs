'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({TextEncoder,TextDecoder,atob,btoa})
for(const f of ['compute','extended'])vm.runInContext(fs.readFileSync('calculators/'+f+'.js','utf8'),ctx)
const project401k = require('../calculators/401k-calculator/projection.js')
const annuityPayout = require('../calculators/annuity-payout-calculator/payout.js')
const annuityValues = require('../calculators/annuity-calculator/annuity.js')
const run=(slug,args)=>{
 if(slug==='annuity'){
   const [payment,rate,years,frequency,due]=args
   const {future,present,total}=annuityValues({payment,rate,years,frequency,due:!!due})
   return [future,present,total]
 }
 if(slug==='annuity-payout'){
   const [fund,rate,years,reserve]=args
   const {payment,total}=annuityPayout({fund,rate,years,reserve})
   return [payment,total,reserve]
 }
 if(slug==='401k'){
   const [balance,salary,rate,match,cap,growth,years]=args
   return [project401k({balance,salary,rate,match,cap,growth,age:45,retire:45+years,periods:1}).at(-1).balance]
 }
 const html=fs.readFileSync('calculators/'+slug+'-calculator/index.html','utf8')
 const expr=html.match(/<script>setup\((.*?)\)<\/script>/)[1]
 return Object.values(vm.runInContext(expr,ctx)(...args))
}
const cases=[
 ['tire-size',[200,50,15],581],
 ['bac',[14,70,.5],.04],
 ['401k',[1000,50000,6,50,4,0,1],5000],
 ['roth-ira',[10000,2000,10,1],13000],
 ['sleep',[7,8,15],'22:45'],
 ['finance',[100,10,0,12,300],220],
 ['macro',[2000,20,30],250],
 ['house-affordability',[5000,30,200,300,20000,0,10],140000],
 ['one-rep-max',[80,1],80],
 ['cd',[1000,8,12],1080],
 ['sample-size',[0,5,50,0],385],
 ['resistor',[0,0,0,0],1000],
 ['currency',[100,80,2,5],7448],
 ['shoe-size-conversion',[25,1.5],40],
 ['hex',['FF',0,'1'],'100'],
 ['ira',[1000,2000,0,1,20],2400],
 ['refinance',[12000,0,12,0,24,0],500],
 ['apr',[10000,12,12,0],12],
 ['budget',[1000,500,100,50,200],150],
 ['stair',[300,18,30],17],
 ['gravel',[10,2,5,1500,10,20],1.65],
 ['rent-vs-buy',[10000,4000,0,10,100,100,0,2,500],700],
 ['rental-property',[100000,40000,1000,1000,0,1000,0,10],5000],
 ['heloc',[100000,50000,75,40000,8,10],25000],
 ['rent',[4000,400,1200,200,100,30],1200],
 ['annuity-payout',[24000,0,2,0],1000],
 ['btu',[150,20,10,300],3600],
 ['roofing',[20,20,0,0,3],12],
 ['ohms-law',[0,0,3,4],12],
 ['annuity',[100,0,1,12,0],1200],
 ['down-payment',[100000,20,5000,4000,1000],25000],
 ['confidence-interval',[10,2,4,0],8.04003601546],
 ['auto-lease',[24000,2000,10000,0,24,0],500],
 ['dew-point',[20,100],20],
 ['va-mortgage',[120000,0,2,0,10,100],1120],
 ['fha-loan',[120000,0,2,1,0,10,100],1220],
 ['lean-body-mass',[80,25],60],
 ['present-value',[121,10,2,1],100],
 ['voltage-drop',[10,5,10,12],1],
 ['body-surface-area',[180,80],2],
 ['debt-ratio',[5000,1000,250],25],
 ['pregnancy-weight-gain',[65,170,70],5],
 ['half-life',[100,2,8],6.25],
 ['percent-error',[11,10],10],
 ['number-sequence',[1,2,3,4],54],
 ['carbohydrate',[2000,50,4],250],
 ['density',[200,50],4],
 ['conception',[266],'1970-01-01'],
 ['target-heart-rate',[40],180],
 ['debt-consolidation',['1000 0 10\n2000 0 20',0,30,25],-25],
 ['bond',[1000,5,5,10,2],1000],
 ['mulch',[10,10,3,2],13],
 ['payback-period',[1000,'300 600 400'],2.25],
 ['wind-chill',[25,15],12.623095],
 ['mass',[1000,2,1],2],
 ['pension',[2000,20,2,75,10],720],
 ['bandwidth',[1,100,100],80,1],
 ['gdp',[500,100,100,80,40,100],740],
 ['heat-index',[90,60],99.677718],
 ['golf-handicap',[Array(20).fill(15).join(' ')],15],
 ['lease',[15000,3000,6000,0,12],500],
 ['p-value',[1.96,0,0,10],.04999579],
 ['college-cost',[1000,500,0,2,4,500,200],5200],
 ['mortgage-uk',[150000,30000,0,10,0],1000],
 ['fat-intake',[1800,30,3],60],
 ['average-return',['20 -20'],-4,2],
 ['engine-horsepower',[100,0,60],.62831853,1],
 ['marriage',[10000,10000,20000],0],
 ['estate-tax',[20000000,0,15000000,40],2000000],
 ['real-estate',[100000,10000,5000,5,150000,5000],60000],
 ['rmd',[265000,26.5,1000],9000,1],
 ['canadian-mortgage',[120000,0,10,5],60000,1],
 ['social-security',[1000,62,0],700],
 ['base64-encode-decode',[0,'hello'],'aGVsbG8='],
 ['url-encode-decode',[0,'a+b c'],'a%2Bb%20c'],
 ['cash-back-or-low-interest',[12000,1000,500,0,0,12],500,1],
 ['income-tax-india',[1275000,0,0],0],
 ['integration',['x^2',0,3,10],9],
 ['cat-score',[15,3,12,2,14,4],114],
 ['derivative',['x^3',2,.001],12],
 ['gate-score',[65,30,85],700],
 ['income-tax-india',[1285000,0,0],10400],
 ['income-tax-india',[1500000,150000,0],97500],
 ['income-tax-india',[1500000,150000,0],210600,1],
 ['social-security',[1000,70,0],1240],
 ['p-value',[2.22813885,0,1,10],.05],
 ['base64-encode-decode',[1,'4oK5'],'₹'],
 ['integration',['sin(x)',0,Math.PI,200],2],
 ['derivative',['exp(x)',0,.001],1],
 ['gate-score',[30,30,85],350],
 ['gate-score',[85,30,85],900],
 ['url-encode-decode',[2,'a+b%21'],'a b!']
]
for(let [slug,args,want,k=0] of cases){
 let v=run(slug,args)[k]
 assert(typeof want==='number'?Math.abs(want-v)<1e-5:v===want,slug+' got '+v+' expected '+want)
}
const invalid=[['hex',['42',3,'0']],['gate-score',[50,25,20]],['integration',['sin(x)',0,1,7]],['derivative',['abs(x)',0,.01]],['percent-error',[1,0]],['macro',[2000,60,60]],['income-tax-india',[4900000,0,200000]],['url-encode-decode',[1,'%xx']],['base64-encode-decode',[1,'?']],['golf-handicap',['1 2 3']]]
for(let [slug,args] of invalid)assert.throws(()=>run(slug,args))
assert.equal(new Set(cases.map(row=>row[0])).size,81)
console.log(cases.length+' reference checks and '+invalid.length+' invalid input tests passed')

// Check the monthly and year-end examples, match threshold and age-specific limits.
const settings = {balance:25000, salary:75000, rate:8, match:50, cap:6, growth:6, age:45, retire:65}
const plan = overrides => project401k({...settings,...overrides}).at(-1)
assert.equal(plan().balance.toFixed(2),'391917.45')
assert.equal(plan({periods:1}).balance.toFixed(2),'383659.51')
assert.equal(plan({rate:4}).employer,1500)
assert.equal(plan({rate:8}).employer,2250)
assert.equal(plan({rate:0}).employer,0)
assert.equal(plan({raise:10,retire:47}).employee,6600)
assert.equal(plan({salary:0,growth:-10,retire:46,periods:1}).balance,22500)
const high = {salary:500000,rate:20}
for(const [age,limit] of [[49,25500],[50,34000],[59,34000],[60,37250],[63,37250],[64,34000]]){
 const year = plan({...high,age:age-1,retire:age})
 assert.equal(year.employee,limit)
 assert.equal(year.employer,11250)
}
assert.equal(plan({...high,catchUp:false}).employee,25500)
assert.equal(plan({...high,match:200,cap:100}).employer,49500)
assert.equal(plan({salary:10000,rate:90,cap:100,match:100}).employer,1000)

// Fixed-term payout examples and cash flow reconciliation.
const baseAnnuity={fund:300000,rate:4,years:20}
const level=annuityPayout(baseAnnuity)
assert.equal(level.payment.toFixed(2),'1817.94')
assert.equal(level.total.toFixed(2),'436305.84')
assert.equal(level.interest.toFixed(2),'136305.84')
assert.equal(annuityPayout({...baseAnnuity,due:true}).payment.toFixed(2),'1811.90')
assert.equal(annuityPayout({...baseAnnuity,reserve:50000}).payment.toFixed(2),'1681.62')
assert.equal(annuityPayout({...baseAnnuity,reserve:300000}).payment.toFixed(2),'1000.00')
assert.equal(annuityPayout({payment:2000,years:20,rate:4}).fund.toFixed(2),'330043.72')
for(const frequency of [1,2,4,12]) for(const due of [false,true]) for(const rate of [0,0.000001,4,9]){
  const opts={frequency,due,rate,years:20,reserve:50000}
  const projected=annuityPayout({...opts,fund:300000})
  const reverse=annuityPayout({...opts,payment:projected.payment})
  assert(Math.abs(reverse.fund-300000)<0.00001)
  let balance=300000
  for(const row of projected.rows){
    for(let p=0;p<frequency;p++){
      if(due) balance-=projected.payment
      balance*=1+rate/(100*frequency)
      if(!due) balance-=projected.payment
    }
    assert(Math.abs(balance-row.closing)<0.00001)
    assert(Math.abs(row.opening+row.interest-row.annual-row.closing)<0.00001)
  }
  assert.equal(projected.rows.at(-1).closing,opts.reserve)
}
for(const invalid of [{rate:-1},{years:0},{years:1.5},{reserve:300001},{frequency:0},{fund:NaN}]){
  assert.throws(()=>annuityPayout({...baseAnnuity,...invalid}))
}
console.log('Annuity payouts, reverse estimates, 32 schedules and range checks passed')

const near=(a,b)=>assert(Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(b)),a+' != '+b)
const av=annuityValues({payment:500,rate:5,years:10})
near(av.future,77641.139723);near(av.present,47140.675164);near(av.total,60000)
const avDue=annuityValues({payment:500,rate:5,years:10,due:true})
near(avDue.future,77964.644472);near(avDue.present,47337.094644)
near(annuityValues({goal:100000,rate:5,years:10}).payment,643.9884857240856)
for(const frequency of [1,2,4,12,26,52,365])for(const rate of [0,0.00001,5,18])for(const due of [false,true]){
 const years=10,payment=500,r=annuityValues({payment,rate,years,frequency,due}),i=rate/100/frequency
 let balance=0,discounted=0
 for(let k=1;k<=years*frequency;k++){
   if(due)balance+=payment
   balance*=1+i
   if(!due)balance+=payment
   discounted+=payment/Math.pow(1+i,due?k-1:k)
   if(k%frequency===0)near(balance,r.rows[k/frequency-1].closing)
 }
 near(balance,r.future);near(discounted,r.present);near(r.total,payment*years*frequency)
 near(annuityValues({goal:r.future,rate,years,frequency,due}).payment,payment)
}
for(const settings of [{rate:-1},{rate:101},{years:0},{years:1.2},{frequency:0},{frequency:366},{payment:-1},{payment:NaN},{goal:100}]){
 assert.throws(()=>annuityValues({payment:500,rate:5,years:10,...settings}))
}
console.log('Annuity present and future values, goal payments, 56 schedules and range checks passed')
