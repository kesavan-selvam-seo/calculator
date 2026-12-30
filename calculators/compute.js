"use strict";
function check(ok,msg){if(!ok)throw Error(msg)}
function fv(p,r,n){return r?p*Math.expm1(n*Math.log1p(r))/r:p*n}
function pv(p,r,n){return r?-p*Math.expm1(-n*Math.log1p(r))/r:p*n}
function annual(p,r,m,n){
 let v=0;for(let i=0;i<n;i++)v=(v+(i<m?p:0))*(1+r/100)
 return {'Projected balance ₹':v,'Deposits ₹':p*m,'Interest ₹':v-p*m}
}
function solve(fn,l,h){
 let s=Math.sign(fn(l));if(!s)return l
 check(Math.sign(fn(h))!==s,'No solution in the supported range. Check amounts and dates.')
 for(let i=0;i<100;i++){let m=(l+h)/2;if(Math.sign(fn(m))===s)l=m;else h=m}
 return (l+h)/2
}
function date(n){return new Date(n*86400000).toISOString().split('T')[0]}
function day(s){let n=Date.parse(s+'T00:00:00Z')/86400000;check(Number.isFinite(n)&&date(n)===s,'Use valid dates in YYYY-MM-DD format.');return n}
function lines(s){return s.trim().split(/\n+/).map(t=>t.trim().split(/\s+/))}
function xirr(s){
 let arr=lines(s).map(([d,n,...rest])=>{check(!rest.length&&Number.isFinite(+n)&&+n!==0,'Use a date and one non-zero amount per row.');return [day(d),+n]})
 let changes=0
 arr.slice(1).forEach(([d,n],i)=>{check(d>arr[i][0],'Use distinct dates in ascending order.');if(Math.sign(n)!==Math.sign(arr[i][1]))changes++})
 check(changes===1,'Use exactly one sign change between deposits and proceeds.')
 let t=arr[0][0],r=solve(x=>arr.reduce((v,[d,n])=>v+n/(1+x)**((d-t)/365),0),-.9999,1000)
 return {'XIRR %':r*100,'Days covered':arr.at(-1)[0]-t}
}
function jobs(s){
 let a=lines(s).map(([x,y,...rest])=>{check(!rest.length&&day(y)>=day(x),'Use two ordered dates per line.');return [day(x),day(y)]}).sort((x,y)=>x[0]-y[0])
 let end=-Infinity,total=0;for(let [x,y] of a){total+=Math.max(0,y-Math.max(x,end+1)+1);end=Math.max(end,y)}
 return {'Unique days':total,'Approximate years':total/365.2425}
}
function foods(s){
 let sum=0,g=0;for(let row of lines(s)){let c=+row.pop(),w=+row.pop();check(row.length&&w>0&&c>=0&&c<=1000,'Use food name, grams and kcal per 100 g.');sum+=w*c/100;g+=w}
 return {'Total kcal':sum,'Weight g':g,'kcal per 100 g':sum*100/g}
}
function subnet(s,p){
 let parts=s.split('.');check(parts.length===4&&parts.every(t=>/^(0|[1-9]\d{0,2})$/.test(t)&&+t<256),'Enter four octets from 0 to 255.')
 let ip=parts.reduce((v,t)=>v*256+(+t),0),size=2**(32-p),lo=Math.floor(ip/size)*size,hi=lo+size-1
 let fmt=n=>[24,16,8,0].map(k=>(n>>>k)&255).join('.')
 return {'Network':fmt(lo)+'/'+p,'Mask':fmt(2**32-size),'Host range':fmt(lo+(p<31))+' – '+fmt(hi-(p<31)),'Usable addresses':size-(p<31?2:0),'Broadcast':p<31?fmt(hi):'None'}
}
function molecule(s){
 const weights=Object.fromEntries('H1.008 He4.0026 Li6.94 Be9.0122 B10.81 C12.011 N14.007 O15.999 F18.998 Ne20.18 Na22.99 Mg24.305 Al26.982 Si28.085 P30.974 S32.06 Cl35.45 Ar39.948 K39.098 Ca40.078 Sc44.956 Ti47.867 V50.942 Cr51.996 Mn54.938 Fe55.845 Co58.933 Ni58.693 Cu63.546 Zn65.38 Ga69.723 Ge72.63 As74.922 Se78.971 Br79.904 Kr83.798 Rb85.468 Sr87.62 Y88.906 Zr91.224 Nb92.906 Mo95.95 Ru101.07 Rh102.906 Pd106.42 Ag107.868 Cd112.414 In114.818 Sn118.71 Sb121.76 Te127.6 I126.904 Xe131.293 Cs132.905 Ba137.327 La138.905 Ce140.116 Pr140.908 Nd144.242 Sm150.36 Eu151.964 Gd157.25 Tb158.925 Dy162.5 Ho164.93 Er167.259 Tm168.934 Yb173.045 Lu174.967 Hf178.49 Ta180.948 W183.84 Re186.207 Os190.23 Ir192.217 Pt195.084 Au196.967 Hg200.592 Tl204.38 Pb207.2 Bi208.98 Th232.038 Pa231.036 U238.029'.split(' ').map(t=>t.match(/^([A-Za-z]+)(.+)$/).slice(1)))
 let i=0
 function group(){
  let counts={}
  while(i<s.length&&s[i]!==')'){
   let q;if(s[i]==='('){i++;q=group();check(s[i++]===')','Close each bracket.')}
   else{let el=s.slice(i).match(/^[A-Z][a-z]?/)?.[0];check(el&&weights[el],'Unknown or unsupported element. Check case and symbols.');i+=el.length;q={[el]:1}}
   let n=s.slice(i).match(/^\d+/)?.[0]||'';i+=n.length;check(!n||(+n>0&&+n<=1e6),'Check the atom count.')
   for(let e in q)counts[e]=(counts[e]||0)+q[e]*(+n||1)
  }
  check(Object.keys(counts).length,'Enter a non-empty formula.');return counts
 }
 let c=group(),out={},sum=0;check(i===s.length,'Unexpected closing bracket.')
 for(let e in c){let mass=c[e]*weights[e];sum+=mass;out[e+' × '+c[e]+' (g/mol)']=mass}
 return {'Molar mass g/mol':sum,...out}
}
function chart(d,t,offset,lat,lon){
 let n=d-10957+(t-offset-12)/24,R=Math.PI/180,S=x=>Math.sin(x*R),C=x=>Math.cos(x*R),m=357.529+.98560028*n
 let sun=280.459+.98564736*n+1.915*S(m)+.02*S(2*m)
 let u=134.963+13.064993*n,v=297.85+12.190749*n
 let moon=218.316+13.176396*n+6.289*S(u)+1.274*S(2*v-u)+.658*S(2*v)+.214*S(2*u)-.186*S(m)
 let h=280.46061837+360.98564736629*n+lon
 let asc=Math.atan2(C(h),-S(h)*C(23.439)-Math.tan(lat*R)*S(23.439))/R
 function sign(x){x=(x%360+360)%360;return 'Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ')[Math.floor(x/30)]+' '+(x%30).toFixed(1)+'°'}
 return {'Sun':sign(sun),'Moon':sign(moon),'Ascendant':sign(asc)}
}
function plot(s,l,h){
 check(h>l,'Maximum x must exceed minimum x.')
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
 let y=Array.from({length:601},(_,j)=>fn(l+(h-l)*j/600)),ok=y.filter(Number.isFinite)
 check(ok.length>1,'No plottable values in this interval.')
 let min=Math.min(...ok),max=Math.max(...ok),span=max-min||1
 let c=document.querySelector('canvas'),ctx=c.getContext('2d');c.hidden=false;ctx.clearRect(0,0,640,360)
 let Y=n=>180-320*((n-min)/span-(max-min)/(2*span)),X=20-600*l/(h-l)
 ctx.strokeStyle='#a2b7c5';ctx.beginPath();ctx.moveTo(20,Y(0));ctx.lineTo(620,Y(0));ctx.moveTo(X,20);ctx.lineTo(X,340);ctx.stroke()
 ctx.strokeStyle='#1165c5';ctx.lineWidth=3;ctx.beginPath()
 y.forEach((n,j)=>{if(Number.isFinite(n))ctx[Number.isFinite(y[j-1])&&Math.abs(n-y[j-1])<span*.7?'lineTo':'moveTo'](20+j,Y(n))});ctx.stroke()
 ctx.font='15px sans-serif';ctx.fillText(l,14,357);ctx.fillText(h,570,357)
 return {'Sample minimum':min,'Sample maximum':max}
}
function setup(calculate){
 const form=document.querySelector('#cpform'),result=document.querySelector('#answer'),canvas=document.querySelector('canvas')
 const clear=()=>{canvas.hidden=true;result.replaceChildren();result.textContent='Press Calculate to see your result.'}
 form.addEventListener('input',clear)
 form.addEventListener('reset',()=>setTimeout(run,0))
 function run(ev){
  ev?.preventDefault()
  result.replaceChildren();canvas.hidden=true
  try{
   let args=Array.from(form.querySelectorAll('input,select,textarea'),el=>{
    let s=el.dataset?.verbatim==="true"?el.value:el.value.trim()
    check(s,'Please fill in every field.')
    if(el.type==='number')return +s
    if(el.type==='date')return day(s)
    if(el.type==='time'){let [h,m]=s.split(':');return +h+m/60}
    if(el.tagName==='SELECT')return el.selectedIndex
    return s
   })
   const values=Object.entries(calculate(...args))
   check(values.every(([,n])=>typeof n!=='number'||Number.isFinite(n)),'Check the range of your inputs.')
   for(let [k,n] of values){
    const row=document.createElement('div'),title=document.createElement('span'),value=document.createElement('strong')
    title.textContent=k
    value.textContent=typeof n!=='number'?n:Math.abs(n)>0&&Math.abs(n)<0.000001?n.toExponential(3):n.toLocaleString('en-IN',{maximumFractionDigits:k.includes('₹')?2:6})
    row.append(title,value);result.append(row)
   }
  }catch(e){result.textContent=e.message}
 }
 form.addEventListener('submit',run);run()
}
