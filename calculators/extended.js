"use strict";
function clock(t){
 const m=((Math.round(t*60)%1440)+1440)%1440;
 return [Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function payment(v,r,n){return v/pv(1,r/1200,n)}
function zcrit(i){return [1.95996398454,1.64485362695,2.57582930355][i]}
function half(x){return Math.round(2*x)/2}
function hexadecimal(x){
 check(/^(0x)?[0-9a-f]+$/i.test(x),'Enter a valid hexadecimal number.')
 return BigInt('0x'+x.replace(/^0x/i,''))
}
function convert64(mode,s){
 try {
  if(!mode)return {'Base64':btoa(String.fromCharCode(...new TextEncoder().encode(s)))}
  const bytes=Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0))
  return {'UTF-8 text':new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
 }catch{throw Error('Check that the Base64 data represents valid UTF-8 text.')}
}
function brackets(v,limits,rates){
 let sum=0,prev=0
 for(let i=0;i<rates.length;i++){
  let hi=limits[i]??Infinity
  sum+=Math.max(0,Math.min(hi,v)-prev)*rates[i]/100
  if(v<=hi)break
  prev=hi
 }
 return sum
}
function usTax(v,joint){
 return brackets(v,joint?[24800,100800,211400,403550,512450,768700]:[12400,50400,105700,201775,256225,640600],[10,12,22,24,32,35,37])
}
function indiaTax(salary,reductions,other){
 check(salary+other<=5000000,'This comparison is limited to ₹50 lakh before deductions.')
 const taxable=(standard,less)=>Math.max(0,Math.max(0,salary-standard)+other-less)
 const old=taxable(50000,reductions),modern=taxable(75000,0)
 let x=old<=500000?0:brackets(old,[250000,500000,1000000],[0,5,20,30])
 let gross=brackets(modern,[400000,800000,1200000,1600000,2000000,2400000],[0,5,10,15,20,25,30])
 let y=Math.min(gross,Math.max(0,modern-1200000))
 return {'New regime including cess ₹':y*1.04,'Old regime including cess ₹':x*1.04,'Lower estimate':x===y?'Equal':x<y?'Old regime':'New regime','Difference ₹':Math.abs(x-y)*1.04,'New taxable income ₹':modern,'Old taxable income ₹':old,'New rebate or marginal relief ₹':gross-y}
}
// Normal upper tail via the complementary error function approximation.
function normalTail(z){
 if(z===0)return .5
 let x=z/Math.SQRT2,t=1/(1+x*.5)
 let p=[.17087277,-.82215223,1.48851587,-1.13520398,.27886807,-.18628806,.09678418,.37409196,1.00002368].reduce((s,v)=>s*t+v)
 return Math.min(.5,t*Math.exp(-x*x-1.26551223+t*p)/2)
}
// Regularized incomplete beta evaluated by a continued fraction.
function logGamma(x){
 let a=0
 while(x<12){a-=Math.log(x);x++}
 let u=1/(x*x)
 return a+(x-.5)*Math.log(x)-x+.5*Math.log(2*Math.PI)+(1/12-u*(1/360-u*(1/1260-u/1680)))/x
}
function betaFraction(a,b,x){
 const nz=v=>Math.abs(v)<1e-100?1e-100:v
 let c=1,d=1/nz(1-(a+b)*x/(a+1)),h=d
 for(let m=1;m<500;m++){
  let k=a+2*m
  for(let q of [m*(b-m)*x/((k-1)*k),-(a+m)*(a+b+m)*x/(k*(k+1))]){
   d=1/nz(1+q*d);c=nz(1+q/c);h*=c*d
  }
  if(Math.abs(c*d-1)<1e-13)return h
 }
 throw Error('Convergence failed. Check the inputs.')
}
function tTail(t,df){
 if(!t)return .5
 const x=df/(df+t*t),a=df/2,b=.5
 const w=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x))
 return (x<(a+1)/(a+b+2)?w*betaFraction(a,b,x)/a:1-w*betaFraction(b,a,1-x)/b)/2
}
function integrate(s,a,b,n){
 check(n%2===0,'Choose an even number of intervals.')
 let fn=parseCurve(s)
 function calc(k){
  let h=(b-a)/k,total=fn(a)+fn(b)
  for(let i=1;i<k;i++)total+=(i%2?4:2)*fn(a+i*h)
  return total*h/3
 }
 const v=calc(n),refined=calc(2*n)
 return {'Definite integral estimate':refined,'Original grid':v,'Absolute change after refinement':Math.abs(v-refined)}
}
function derivative(s,x,h){
 let fn=parseCurve(s),v=fn(x)
 let left=(v-fn(x-h))/h,right=(fn(x+h)-v)/h
 let slope=(fn(x+h/2)-fn(x-h/2))/h
 check(Number.isFinite(slope+left+right),'Function is undefined near this point.')
 const jump=Math.abs(left-right),next=Math.abs(2*(2*v-fn(x-h/2)-fn(x+h/2))/h)
 check(!(jump>.00001&&next>.8*jump),'One-sided slopes disagree. Check for a corner or try a different step.')
 return {'Slope estimate':slope,'Function value':v,'Left slope':left,'Right slope':right}
}
function parseCurve(s){
 let tokens=s.toLowerCase().replaceAll('−','-').match(/\d*\.\d+|\d+|[a-z]+|\S/g)||[],i=0
 function expr(min=0){
  let t=tokens[i++],fn
  if(t==='('){fn=expr();check(tokens[i++]===')','Missing closing bracket.')}
  else if(t==='-'){let f=expr(3);fn=x=>-f(x)}
  else if(t==='x')fn=x=>x
  else if(t==='pi')fn=()=>Math.PI
  else if(['sin','cos','tan','log','sqrt','abs','exp'].includes(t)){check(tokens[i++]==='(','Use function brackets.');let f=expr();check(tokens[i++]===')','Missing closing bracket.');fn=x=>Math[t](f(x))}
  else{check(Number.isFinite(+t),'Check the function syntax.');fn=()=>+t}
  while(i<tokens.length){
   let op=tokens[i],p={'+':1,'-':1,'*':2,'/':2,'^':3}[op]
   if(!p||p<min)break
   i++;let a=fn,b=expr(op==='^'?p:p+1)
   fn=x=>op==='+'?a(x)+b(x):op==='-'?a(x)-b(x):op==='*'?a(x)*b(x):op==='/'?a(x)/b(x):a(x)**b(x)
  }return fn
 }
 let fn=expr();check(i===tokens.length,'Use * for multiplication and check brackets.')
 return fn
}
