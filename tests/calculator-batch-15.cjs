const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync('calculators/compute.js','utf8'),ctx)
const run=(name,...args)=>{
 const html=fs.readFileSync('calculators/'+name+'-calculator/index.html','utf8')
 const fn=vm.runInContext(html.match(/<script>setup\((.*?)\)<\/script>/)[1],ctx)
 return Object.values(fn(...args))
}
const cases=[
 ['gst',[1180,18,1,0],1,1000],['gst',[1000,18,0,1],3,180],
 ['lumpsum',[100000,10,5,10],2,100000],
 ['mutual-fund',[10000,1000,0,2,10],0,35200],
 ['volume',[4,3,5,4],0,12*Math.PI],
 ['factor',[36],1,9],['factor',[1],1,1],
 ['marks-percentage',['A 80 100\nB 45 50\nC 5 10',2],0,100*125/150],
 ['matrix-multiplication',['1 2\n3 4','5 6\n7 8'],1,'19, 22'],
 ['antilog',[-2,0,3],0,.01],
 ['denomination',['500 3\n100 1\n500 2'],0,2600],
 ['molarity',[0,5.844,58.44,500,1],0,.2],
 ['molarity',[1,0,58.44,500,.2],1,5.844],
 ['home-loan-prepayment',[12000,0,12,6000,0],2,6],
 ['home-loan-prepayment',[12000,12,12,12000,0],0,12*(12000*.01/(1-1.01**-12))-12000],
 ['house-construction-cost',[1000,2,1800,100000,10],0,4070000],
 ['concrete',[5,4,150,1,5],0,3.15],
 ['rental-yield',[5000000,250000,20000,1,30000],0,190000/52500],
 ['depreciation',[100000,10000,5,2,0,20],0,64000],
 ['depreciation',[100000,10000,5,2,1,30],0,49000]
]
for(let [name,args,i,target] of cases){
 const actual=run(name,...args)[i]
 assert(typeof actual==='string'?actual===target:Math.abs(actual-target)<1e-6,name+' '+actual)
}
for(let [name,...args] of [['matrix-multiplication','1 2','3 4'],['denomination','1 -2'],['marks-percentage','Math 110 100',0],['home-loan-prepayment',1000,8,12,1001,0],['antilog',1,3,1]])assert.throws(()=>run(name,...args))
console.log('20 calculations and 5 invalid input cases passed')
