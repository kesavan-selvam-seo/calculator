const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const ctx={document:{querySelector:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}}
vm.createContext(ctx)
vm.runInContext(fs.readFileSync('calculators/compute.js','utf8'),ctx)
const payBreakdown = require('../calculators/8th-pay-commission-salary-calculator/salary.js')
const evaluate=(key,...args)=>{
 if(key==='8th-pay-commission-salary'){
  const {basic,gross,net}=payBreakdown(...args)
  return [basic,gross,net]
 }
 const page=fs.readFileSync('calculators/'+key+'-calculator/index.html','utf8')
 const fn=vm.runInContext(page.match(/<script>setup\((.*?)\)<\/script>/)[1],ctx)
 return Object.values(fn(...args))
}
const cases=[
 ['swp',[120,10,0,1],0],['fd',[1000,8,12,1],1080],['gratuity',[26000,5,7,2000000],90000],
 ['ppf',[1200,0,15],18000],['rd',[500,0,12],6000],['nps',[100,0,1,50,6],1200],
 ['ssy',[1000,0],15000],['molecular-weight',['Al2(SO4)3'],342.132],['attendance',[60,80,75],75],
 ['ovulation',[ctx.day('2024-02-15'),28],'2024-02-29'],['retirement',[1000,10,0,4,0,0],300000],
 ['graphing',['sin(x)+cos(x)',0,Math.PI*2],-Math.SQRT2],['8th-pay-commission-salary',[25000,2,500,0],50000],
 ['egfr',[45,0,1,0],94.5875582],['stock-average',[10,10,20,40,0],30],['distance',[-2,-1,1,3],5],
 ['cagr',[100,121,2],10],['epf',[12000,0,0,10,1],13200],['salary',[600000,12000,24000,1000,500],45500],
 ['brokerage',[100,110,10,1,5,1],89],['xirr',['2025-01-01 -1000\n2026-01-01 1100'],10],
 ['interest-rate',[1000,1010,1],12],['period',[ctx.day('2024-02-01'),29,5],'2024-03-01'],
 ['simple-interest',[2000,5,3],300],['salary-hike',[100,80],-20],['subnet',['10.10.1.255',23],'10.10.0.0/23'],
 ['birth-chart',[ctx.day('2000-01-01'),12,0,0,0],'Capricorn 10.4°'],['idv',[10000,10,1000,20],9800],
 ['gold',[2,18,100,10,0],160],['shelf-life',[ctx.day('2024-02-28'),2,0],'2024-03-01'],
 ['nsc',[10000,0],10000],['home-loan-eligibility',[10000,1000,50,0,1],48000],
 ['cbm',[10,20,30,2],0.012],['tip',[100,20,4],30],['protein',[60,0.83],49.8],
 ['index-fund',[10000,500,0,0,1],16000],['term-insurance',[1000,10,2000,0,500,0],11500],
 ['sovereign-gold-bond',[10,100,110,120,2,5],200],['ppp',[100,20,2],10],
 ['work-experience',['2024-01-01 2024-01-03\n2024-01-02 2024-01-05'],5],
 ['post-office-mis',[120000,7,60],700],['bra-size',[32,36],'32D'],['metal-weight',[0,1000,1000,1,7850,1],7.85],
 ['pli',[500,10,10000,50,10],60000],['speed',[2,100,0,50],2],['roi',[100,150,20],25],
 ['body-shape',[90,60,90],'Hourglass'],['bottleneck',[15,9,60],'CPU'],['pip',[100000,0.0001,1,1],10],
 ['food-calorie',['Rice 50 120\nMilk 100 60'],120],['hra',[40000,10000,12000,0,12],96000],
 ['ulip',[10000,2,0,0,0,0],20000]
]
for(let [k,args,expected] of cases){
 const got=evaluate(k,...args)[0]
 assert(typeof got==='number'?Math.abs(got-expected)<1e-6:got===expected,k+' '+got+' vs '+expected)
}
const current = payBreakdown(44900,1,0,5000,63,20)
const projected = payBreakdown(44900,1.8,0,6000,0,20)
assert.deepEqual(current,{basic:44900,da:28287,hra:8980,other:0,gross:82167,deductions:5000,net:77167})
assert.deepEqual(projected,{basic:80820,da:0,hra:16164,other:0,gross:96984,deductions:6000,net:90984})
assert.equal(projected.net-current.net,13817)
assert.equal(payBreakdown(44900,2.57,0,6000,0,20).net.toFixed(2),'132471.60')
assert.equal(payBreakdown(25000,2,500,100).net,50400)
assert.equal(payBreakdown(18000,1,0,18000).net,0)
assert.throws(()=>payBreakdown(100,0,0,0))
assert.throws(()=>payBreakdown(100,1,-1,0))
assert.throws(()=>payBreakdown(NaN,1,0,0))
console.log(cases.length+' checks passed')
