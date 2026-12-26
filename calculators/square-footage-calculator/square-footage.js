(() => {
'use strict';
const SHAPES={"rectangle":{"name":"Rectangle / room","labels":["Length","Width"],"formula":"Length × Width","diagram":"rect"},"square":{"name":"Square","labels":["Side length"],"formula":"Side × Side","diagram":"square"},"circle":{"name":"Circle","labels":["Diameter"],"formula":"π × (Diameter ÷ 2)²","diagram":"circle"},"triangle":{"name":"Triangle (base & height)","labels":["Base","Perpendicular height"],"formula":"Base × Height ÷ 2","diagram":"triangle"},"triSides":{"name":"Triangle (3 sides)","labels":["Side A","Side B","Side C"],"formula":"√[s(s − a)(s − b)(s − c)], where s = (a + b + c) ÷ 2","diagram":"triangle"},"trapezoid":{"name":"Trapezoid","labels":["Parallel side A","Parallel side B","Perpendicular height"],"formula":"(A + B) × Height ÷ 2","diagram":"trapezoid"},"parallelogram":{"name":"Parallelogram","labels":["Base","Perpendicular height"],"formula":"Base × Height","diagram":"parallelogram"},"ellipse":{"name":"Ellipse / oval","labels":["Full length","Full width"],"formula":"π × Length × Width ÷ 4","diagram":"ellipse"},"ring":{"name":"Ring / circular border","labels":["Outer diameter","Inner diameter"],"formula":"π × (Outer diameter² − Inner diameter²) ÷ 4","diagram":"ring"},"border":{"name":"Rectangular border","labels":["Outer length","Outer width","Border width"],"formula":"L × W − (L − 2b) × (W − 2b)","diagram":"border"},"lshape":{"name":"L-shaped room","labels":["Outer length","Outer width","Cutout length","Cutout width"],"formula":"Outer length × Outer width − Cutout length × Cutout width","diagram":"lshape"},"walls":{"name":"Four room walls","labels":["Room length","Room width","Wall height"],"formula":"2 × (Length + Width) × Height","diagram":"walls"},"sector":{"name":"Circular sector","labels":["Radius","Angle (degrees)"],"formula":"π × Radius² × Angle ÷ 360","diagram":"sector"},"known":{"name":"Known area","labels":["Area"],"formula":"Convert the entered area to square feet","diagram":"known"}};
const TIPS={"rectangle":"Measure the inside length and width.","square":"Use the length of one equal side.","circle":"Enter the full diameter across the circle.","triangle":"Height must be perpendicular to the base.","triSides":"The sum of any two sides must exceed the third.","trapezoid":"Enter the two parallel sides and perpendicular height.","parallelogram":"Use perpendicular height, not the sloping edge.","ellipse":"Measure the full longest and shortest axes.","ring":"Enter full outer and inner diameters.","border":"Use a uniform border width on all four sides.","lshape":"Measure the outer rectangle and the missing corner.","walls":"Enter room length, width and the height to cover.","sector":"Angle is measured in degrees, from 0 to 360.","known":"Enter an area you already know, then select its unit."};
const LENGTH={ft:1,in:1/12,yd:3,m:1/0.3048,cm:1/30.48,mm:1/304.8};
const AREA={sqft:1,sqin:1/144,sqyd:9,sqm:1/0.09290304,acre:43560,cent:435.6,hectare:10000/0.09290304};
const AREA_LABEL={sqft:'sq ft',sqin:'sq in',sqyd:'sq yd',sqm:'m²',acre:'acre',cent:'cent',hectare:'hectare'};
const LENGTH_LABEL={ft:'Feet',in:'Inches',yd:'Yards',m:'Metres',cm:'Centimetres',mm:'Millimetres'};
const MAX_AREA=1e15;
function positive(x,name){if(!Number.isFinite(x)||x<=0)throw Error(name+' must be greater than zero.');return x;}
function toFeet(value,unit,inches=0){
  if(!Number.isFinite(value)||value<0)throw Error('Enter a non-negative measurement.');
  if(unit==='ftin'){
    if(!Number.isFinite(inches)||inches<0||inches>=12)throw Error('Inches must be between 0 and less than 12.');
    return value+inches/12;
  }
  if(!(unit in LENGTH))throw Error('Unknown length unit.');
  return value*LENGTH[unit];
}
function areaToSqft(value,unit){if(!(unit in AREA))throw Error('Unknown area unit.');return positive(value,'Area')*AREA[unit];}
function shapeArea(shape,values){
  const def=SHAPES[shape];
  if(!def||values.length!==def.labels.length)throw Error('Select a valid shape and enter all dimensions.');
  values.forEach((x,i)=>positive(x,def.labels[i]));
  const [a,b,c,d]=values;
  let result;
  switch(shape){
    case 'rectangle':case 'parallelogram':result=a*b;break;
    case 'square':result=a*a;break;
    case 'circle':result=Math.PI*(a/2)**2;break;
    case 'triangle':result=a*b/2;break;
    case 'triSides':{
      const [x,y,z]=[a,b,c].sort((p,q)=>q-p);
      if(x>=y+z)throw Error('Triangle sides must satisfy the triangle inequality.');
      // Numerically stable Heron rearrangement.
      result=.25*Math.sqrt((x+(y+z))*(z-(x-y))*(z+(x-y))*(x+(y-z)));
      break;
    }
    case 'trapezoid':result=(a+b)*c/2;break;
    case 'ellipse':result=Math.PI*a*b/4;break;
    case 'ring':if(b>=a)throw Error('Inner diameter must be smaller than outer diameter.');result=Math.PI*(a-b)*(a+b)/4;break;
    case 'border':if(2*c>=Math.min(a,b))throw Error('Border width must be less than half of both outer dimensions.');result=2*c*(a+b-2*c);break;
    case 'lshape':if(c>=a||d>=b)throw Error('The cutout must be smaller than both outer dimensions.');result=a*b-c*d;break;
    case 'walls':result=2*(a+b)*c;break;
    case 'sector':if(b>360)throw Error('Sector angle must be between 0 and 360 degrees.');result=Math.PI*a*a*b/360;break;
    case 'known':result=a;break;
    default:throw Error('Unknown shape.');
  }
  if(!Number.isFinite(result)||result<=0||result>MAX_AREA)throw Error('Area is outside the supported range. Check the dimensions and units.');
  return result;
}
function estimate(rows,{waste=0,price=null,priceUnit='sqft',priceArea='material'}={}){
  if(!rows.length)throw Error('Add at least one area.');
  if(!Number.isFinite(waste)||waste<0||waste>100)throw Error('Wastage must be between 0 and 100%.');
  if(price!==null&&(!Number.isFinite(price)||price<0))throw Error('Enter a valid non-negative price.');
  if(!(priceUnit in AREA)||!['material','net'].includes(priceArea))throw Error('Select the price unit and area.');
  let gross=0,deduction=0;
  const breakdown=rows.map(row=>{
    const {name,shape,values,quantity,operation}=row;
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>1000000)throw Error(name+': quantity must be a positive whole number.');
    let one;
    try{one=shapeArea(shape,values);}catch(e){throw Error(name+': '+e.message);}
    const total=one*quantity;
    if(!Number.isFinite(total)||total>MAX_AREA)throw Error(name+': area is outside the supported range.');
    if(operation==='subtract')deduction+=total;else if(operation==='add')gross+=total;else throw Error('Select Add or Subtract area.');
    return {...row,one,total};
  });
  if(gross<=0)throw Error('Add at least one positive area.');
  if(gross>MAX_AREA||deduction>MAX_AREA)throw Error('Total area is outside the supported range.');
  let net=gross-deduction;
  if(Math.abs(net)<=Number.EPSILON*Math.max(gross,deduction)*8)net=0;
  if(net<0)throw Error('Deducted area cannot exceed the total added area.');
  const extra=net*waste/100,material=net+extra;
  const priceBase=priceArea==='net'?net:material;
  const cost=price===null?null:priceBase/AREA[priceUnit]*price;
  if(cost!==null&&!Number.isFinite(cost))throw Error('Estimated cost is outside the supported range.');
  return {gross,deduction,net,extra,material,waste,price,priceUnit,priceArea,priceBase,cost,breakdown};
}
if(typeof module==='object'&&module.exports){module.exports={SHAPES,LENGTH,AREA,toFeet,areaToSqft,shapeArea,estimate};}
if(typeof document==='undefined')return;
const byId=id=>document.getElementById(id);
const form=byId('sf-form');if(!form)return;
const areas=byId('sf-areas'),result=byId('sf-result'),template=areas.firstElementChild.cloneNode(true);
const actions=['sf-copy','sf-download','sf-print'].map(byId);
const txt=(id,v)=>{byId(id).textContent=v;};
const q=(root,selector)=>root.querySelector(selector);
let serial=1,snapshot=null;
const lengthOptions='<option value="ftin">ft + in</option><option value="ft">Feet (ft)</option><option value="in">Inches (in)</option><option value="yd">Yards (yd)</option><option value="m">Metres (m)</option><option value="cm">cm</option><option value="mm">mm</option>';
const areaOptions='<option value="sqft">Sq ft</option><option value="sqm">m²</option><option value="sqyd">Sq yd / gaj</option><option value="sqin">Sq in</option><option value="acre">Acres</option><option value="cent">Cents</option><option value="hectare">Hectares</option>';
function format(value,digits=2){
  if(value!==0&&Math.abs(value)<Math.pow(10,-digits)/2)return value.toExponential(3);
  return new Intl.NumberFormat('en-IN',{maximumFractionDigits:digits}).format(value);
}
function money(value,currency){return new Intl.NumberFormat(currency==='INR'?'en-IN':'en-US',{style:'currency',currency,maximumFractionDigits:2}).format(value);}
function rowName(row){return q(row,'.sf-name-input').value.trim()||'Unnamed area';}
function fieldMarkup(label,index,type){
  const known=type==='known',angle=type==='degrees',unit=known?'sqft':angle?'degrees':'ftin';
  const hint=known?'Square feet':angle?'Degrees':'Feet',options=known?areaOptions:angle?'<option value="degrees">Degrees</option>':lengthOptions;
  return '<div class="sf-dim" data-dim="'+index+'" data-unit="'+unit+'"><span class="sf-dim-name">'+label+'</span><div class="sf-dim-fields"><label class="sf-dim-primary"><span class="sf-unit-hint">'+hint+'</span><input class="sf-dim-val" type="number" min="0" max="'+(angle?360:100000000)+'" step="any" inputmode="decimal" aria-label="'+label+' '+hint+'" placeholder="0" required></label><label class="sf-inches"'+(known||angle?' hidden':'')+'><span>Inches</span><input class="sf-inch" type="number" min="0" max="11.999999" step="any" inputmode="decimal" value="0" aria-label="'+label+' inches"'+(known||angle?' disabled':'')+' required></label><label class="sf-unit-label"><span>Unit</span><select class="sf-dim-unit" aria-label="'+label+' unit">'+options+'</select></label></div></div>';
}
function renderShape(row){
  const shape=q(row,'.sf-shape').value,def=SHAPES[shape];if(!def)return;
  q(row,'.sf-geometry').className='sf-geometry shape-'+def.diagram;
  q(row,'.sf-shape-formula').textContent=def.formula;
  q(row,'.sf-shape-tip').textContent=TIPS[shape];
  q(row,'.sf-dimensions').innerHTML=def.labels.map((label,index)=>fieldMarkup(label,index,shape==='known'?'known':shape==='sector'&&index===1?'degrees':'length')).join('');
}
function readNumber(el,label,{min=0,max=100000000,integer=false,optional=false}={}){
  el.removeAttribute('aria-invalid');
  if(el.value===''&&optional)return null;
  const n=el.valueAsNumber;
  if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n))){
    el.setAttribute('aria-invalid','true');
    throw Error(label+' must be '+(integer?'a whole number ':'')+'between '+min+' and '+max+'.');
  }
  return n;
}
function readDimension(dim){
  const label=q(dim,'.sf-dim-name').textContent,unit=q(dim,'.sf-dim-unit').value;
  const n=readNumber(q(dim,'.sf-dim-val'),label,{max:unit==='degrees'?360:100000000});
  if(unit==='degrees')return positive(n,label);
  if(unit in AREA)return areaToSqft(n,unit);
  const inc=unit==='ftin'?readNumber(q(dim,'.sf-inch'),label+' inches',{max:11.999999}):0;
  return positive(toFeet(n,unit,inc),label);
}
function syncUnit(dim,convert=true){
  const unit=q(dim,'.sf-dim-unit').value,old=dim.dataset.unit,val=q(dim,'.sf-dim-val'),inch=q(dim,'.sf-inch'),label=q(dim,'.sf-dim-name').textContent;
  if(convert&&old&&old!==unit&&val.value!==''&&Number.isFinite(val.valueAsNumber)){
    const n=val.valueAsNumber;
    let converted;
    if(old in AREA&&unit in AREA)converted=n*AREA[old]/AREA[unit];
    else if((old in LENGTH||old==='ftin')&&(unit in LENGTH||unit==='ftin')){
      const oldInches=old!=='ftin'||inch.value===''?0:inch.valueAsNumber;
      if(Number.isFinite(oldInches)&&oldInches>=0&&oldInches<12&&n>=0){
        const ft=toFeet(n,old,old==='ftin'?oldInches:0);
        if(unit==='ftin'){
          let whole=Math.floor(ft),remainder=Number(((ft-whole)*12).toFixed(6));
          if(remainder>=12){whole++;remainder=0;}
          val.value=whole;inch.value=remainder;
        }else converted=ft/LENGTH[unit];
      }
    }
    if(Number.isFinite(converted))val.value=Number(converted.toPrecision(12));
  }
  dim.dataset.unit=unit;
  q(dim,'.sf-inches').hidden=unit!=='ftin';inch.disabled=unit!=='ftin';
  if(unit==='ftin'&&inch.value==='')inch.value='0';
  const hint=unit==='ftin'?'Feet':unit==='degrees'?'Degrees':unit in AREA?AREA_LABEL[unit]:LENGTH_LABEL[unit];
  q(dim,'.sf-unit-hint').textContent=hint;
  val.setAttribute('aria-label',label+' '+hint.toLowerCase());
}
function refreshRemove(){
  const rows=[...areas.querySelectorAll('[data-area]')];
  rows.forEach(row=>q(row,'.sf-remove').hidden=rows.length===1);
  byId('sf-add').disabled=rows.length>=40;
  byId('sf-subtract').disabled=rows.length>=40;
}
function setError(message){
  txt('sf-error',message||'');byId('sf-error').hidden=!message;
  if(message){stale();txt('sf-status','Check inputs and calculate again');}
}
function stale(){
  result.dataset.stale='1';txt('sf-status','Inputs changed — calculate again');
  txt('sf-action-status','');actions.forEach(button=>button.disabled=true);
}
function renderEstimate(example=false){
  setError('');
  form.querySelectorAll('[aria-invalid=true]').forEach(x=>x.removeAttribute('aria-invalid'));
  const rows=[...areas.querySelectorAll('[data-area]')].map(row=>{
    const name=rowName(row);let values,quantity;
    try{
      values=[...row.querySelectorAll('.sf-dim')].map(readDimension);
      quantity=readNumber(q(row,'.sf-quantity'),'Quantity',{min:1,max:1000000,integer:true});
    }catch(e){throw Error(name+': '+e.message);}
    return {name,shape:q(row,'.sf-shape').value,values,quantity,operation:q(row,'.sf-operation').value};
  });
  const waste=readNumber(byId('sf-waste'),'Wastage',{max:100});
  const price=readNumber(byId('sf-price'),'Price',{max:1000000000,optional:true});
  const priceUnit=byId('sf-price-unit').value,priceArea=byId('sf-price-area').value,currency=byId('sf-currency').value;
  const s=estimate(rows,{waste,price,priceUnit,priceArea});s.currency=currency;
  txt('sf-out-net',format(s.net,4));txt('sf-out-gross',format(s.gross,4)+' sq ft');txt('sf-out-deduction',format(s.deduction,4)+' sq ft');
  txt('sf-out-sqm',format(s.net/AREA.sqm,4)+' m²');txt('sf-out-sqyd',format(s.net/AREA.sqyd,4)+' yd²');
  txt('sf-out-sqin',format(s.net/AREA.sqin,4));txt('sf-out-acre',format(s.net/AREA.acre,6));txt('sf-out-cent',format(s.net/AREA.cent,6));txt('sf-out-hectare',format(s.net/AREA.hectare,6));
  txt('sf-out-material',format(s.material,4)+' sq ft');txt('sf-waste-note',format(s.waste,2)+'% extra');txt('sf-extra-note',format(s.extra,4)+' sq ft added for wastage');
  txt('sf-out-cost',s.cost===null?'—':money(s.cost,currency));
  txt('sf-cost-note',s.cost===null?'Enter a price to calculate an estimate.':(s.priceArea==='net'?'Net measured area: ':'Material area: ')+format(s.priceBase/AREA[s.priceUnit],4)+' '+AREA_LABEL[s.priceUnit]+' × '+money(s.price,currency)+' per '+AREA_LABEL[s.priceUnit]+'.');
  const tbody=byId('sf-out-rows');tbody.replaceChildren();
  s.breakdown.forEach(row=>{
    const tr=document.createElement('tr');
    [row.name+' · '+SHAPES[row.shape].name,format(row.quantity,0),row.operation==='add'?'Add':'Subtract',format(row.total,4)].forEach((v,i)=>{
      const cell=document.createElement(i===0?'th':'td');if(i===0)cell.scope='row';cell.textContent=v;tr.append(cell);
    });tbody.append(tr);
  });
  snapshot=s;delete result.dataset.stale;txt('sf-status',example?'Example: 12 × 10 ft':'Calculation complete');
  txt('sf-action-status','');actions.forEach(button=>button.disabled=false);
}
form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
    renderEstimate();
    if(matchMedia('(max-width:850px)').matches){
      result.focus({preventScroll:true});
      result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
    }
  }catch(error){
    setError(error.message);
    const bad=form.querySelector('[aria-invalid=true]');
    if(bad)bad.focus();else byId('sf-error').scrollIntoView({behavior:'instant',block:'center'});
  }
});
form.addEventListener('input',event=>{event.target.removeAttribute('aria-invalid');stale();});
form.addEventListener('change',event=>{
  const el=event.target,row=el.closest('[data-area]');
  if(row&&el.matches('.sf-shape'))renderShape(row);
  if(el.matches('.sf-dim-unit'))syncUnit(el.closest('.sf-dim'));
  stale();
});
function addArea(operation){
  if(areas.children.length>=40)return;
  const row=template.cloneNode(true);serial++;
  q(row,'.sf-name-input').value=(operation==='subtract'?'Deduction ':'Area ')+serial;
  q(row,'.sf-operation').value=operation;q(row,'.sf-quantity').value=1;
  q(row,'.sf-shape').value='rectangle';
  renderShape(row);areas.append(row);refreshRemove();stale();q(row,'.sf-name-input').focus();
}
byId('sf-add').addEventListener('click',()=>addArea('add'));
byId('sf-subtract').addEventListener('click',()=>addArea('subtract'));
areas.addEventListener('click',event=>{
  if(!event.target.matches('.sf-remove')||areas.children.length===1)return;
  event.target.closest('[data-area]').remove();refreshRemove();stale();byId('sf-add').focus();
});
byId('sf-reset').addEventListener('click',()=>{
  areas.replaceChildren(template.cloneNode(true));serial=1;form.reset();
  refreshRemove();renderEstimate(true);
});
function records(){
  const s=snapshot;
  const clean=value=>Number.isFinite(value)?Number(value.toPrecision(12)):value;
  const data=[['CalcuPortal Square Footage Calculator','Estimate'],['Net area (sq ft)',clean(s.net)],['Gross added area (sq ft)',clean(s.gross)],['Deducted area (sq ft)',clean(s.deduction)],['Square metres',clean(s.net/AREA.sqm)],['Square yards',clean(s.net/AREA.sqyd)],['Square inches',clean(s.net/AREA.sqin)],['Acres',clean(s.net/AREA.acre)],['Cents',clean(s.net/AREA.cent)],['Hectares',clean(s.net/AREA.hectare)],['Waste (%)',s.waste],['Extra material (sq ft)',clean(s.extra)],['Material area (sq ft)',clean(s.material)]];
  if(s.cost!==null)data.push(['Currency',s.currency],['Price per '+AREA_LABEL[s.priceUnit],s.price],['Price applied to',s.priceArea],['Estimated cost',s.cost.toFixed(2)]);
  data.push([],['Area','Shape','Operation','Quantity','Area each (sq ft)','Area total (sq ft)'],...s.breakdown.map(row=>[row.name,SHAPES[row.shape].name,row.operation,row.quantity,clean(row.one),clean(row.total)]));
  return data;
}
byId('sf-copy').addEventListener('click',async()=>{
  if(!snapshot||result.hasAttribute('data-stale'))return;
  const value=records().map(row=>row.join(': ')).join('\n');
  try{await navigator.clipboard.writeText(value);txt('sf-action-status','Result copied.');}
  catch{
    const t=document.createElement('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();
    let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();txt('sf-action-status',ok?'Result copied.':'Clipboard unavailable. Use Download CSV instead.');
  }
});
byId('sf-download').addEventListener('click',()=>{
  if(!snapshot||result.hasAttribute('data-stale'))return;
  const escapeCSV=value=>{let v=String(value);if(typeof value==='string'&&/^[\s\uFEFF]*[=+@\-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
  const csv=records().map(row=>row.map(escapeCSV).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='calcuportal-square-footage.csv';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);txt('sf-action-status','CSV download requested.');
});
byId('sf-print').addEventListener('click',()=>{if(snapshot&&!result.hasAttribute('data-stale'))window.print();});
refreshRemove();
try{renderEstimate(true);}catch(e){setError(e.message);}
})();