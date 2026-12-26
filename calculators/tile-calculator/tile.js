(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const form = byId('tc-form');
  if (!form) return;
  const roomsRoot = byId('tc-rooms');
  const template = roomsRoot.firstElementChild.cloneNode(true);
  const result = byId('tc-result');
  const actions = ['tc-copy','tc-download','tc-print'].map(byId);
  const units = {ft:0.3048,m:1,mm:0.001,cm:0.01,in:0.0254};
  const SQFT = units.ft ** 2;
  const roundUp = x => x > 0 ? Math.max(1,Math.ceil(x - Number.EPSILON * Math.max(1,Math.abs(x)) * 8)) : 0;
  const fmt = (x,digits=2) => new Intl.NumberFormat('en-IN',{maximumFractionDigits:digits}).format(x);
  const field = (room,name) => room.querySelector('[name="'+name+'"]');
  const optional = id => byId(id).value === '' ? null : byId(id).valueAsNumber;
  const number = id => byId(id).valueAsNumber;
  const text = (id,value) => {byId(id).textContent = value;};
  let snapshot = null, roomSerial=1;

  function syncRoom(room) {
    const mode=field(room,'roomMode').value, unit=field(room,'roomUnit').value;
    const sq=unit==='ft'?'sq ft':'m²';
    const visible={length:mode!=='area',width:mode!=='area',height:mode==='walls',area:mode==='area'};
    for(const [name,show] of Object.entries(visible)){
      const box=room.querySelector('[data-field="'+name+'"]');
      box.hidden=!show;
      field(room,name).disabled=!show;
    }
    room.querySelector('[data-label="length"]').textContent=(mode==='walls'?'Room length':'Length')+' ('+unit+')';
    room.querySelector('[data-label="width"]').textContent=(mode==='walls'?'Room width':'Width')+' ('+unit+')';
    room.querySelector('[data-label="height"]').textContent='Tiled height ('+unit+')';
    room.querySelector('[data-label="area"]').textContent='Total area ('+sq+')';
    room.querySelector('[data-label="deduction"]').textContent='Untiled area to subtract ('+sq+')';
    room.dataset.unit=unit;
  }
  function convertRoom(room){
    const last=room.dataset.unit, next=field(room,'roomUnit').value;
    if(last && next!==last){
      const factor=units[last]/units[next];
      ['length','width','height','area','deduction'].forEach(name=>{
        const input=field(room,name);
        if(input.value!==''&&Number.isFinite(input.valueAsNumber)){
          const scale=name==='area'||name==='deduction'?factor*factor:factor;
          input.value=Number((input.valueAsNumber*scale).toPrecision(12));
        }
      });
    }
    syncRoom(room);
  }
  function refreshRemove(){
    const rooms=roomsRoot.querySelectorAll('[data-room]');
    rooms.forEach(room=>room.querySelector('.tc-remove').hidden=rooms.length===1);
    byId('tc-add').disabled=rooms.length>=30;
  }
  function stale(){
    result.dataset.stale='1';
    text('tc-status','Inputs changed — calculate again');
    actions.forEach(button=>button.disabled=true);
    text('tc-action-status','');
  }
  function setError(message){
    const box=byId('tc-error');box.textContent=message;box.hidden=!message;
    if(message){stale();text('tc-status','Check inputs and calculate again');}
  }
  function renderDL(id, rows){
    const dl=byId(id);dl.replaceChildren();dl.hidden=!rows.length;
    rows.forEach(([name,value])=>{
      const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=name;dd.textContent=value;div.append(dt,dd);dl.append(div);
    });
  }
  function calculate(isExample=false){
    setError('');
    const rooms=[...roomsRoot.querySelectorAll('[data-room]')].map(room=>{
      const val=name=>field(room,name).valueAsNumber;
      const name=field(room,'roomName').value.trim()||'Unnamed area';
      const unit=units[field(room,'roomUnit').value], mode=field(room,'roomMode').value;
      const gross=mode==='area'?val('area'):mode==='walls'?2*(val('length')+val('width'))*val('height'):val('length')*val('width');
      const deduction=val('deduction');
      if(!Number.isFinite(gross)||!Number.isFinite(deduction)||gross<=0||deduction<0||deduction>=gross)throw Error(name+': enter a positive area, with untiled area smaller than the gross area.');
      return {name,area:(gross-deduction)*unit*unit};
    });
    const factor=units[byId('tc-unit').value];
    const l=number('tc-length')*factor,w=number('tc-width')*factor;
    const waste=number('tc-waste')/100,bp=number('tc-box');
    const joint=byId('tc-method').value==='joint';
    const gap=joint?number('tc-gap')/1000:0;
    if(!(l>0&&w>0&&waste>=0&&waste<=1&&Number.isSafeInteger(bp)&&bp>=1&&gap>=0&&gap<=0.03))throw Error('Enter valid tile dimensions, grout gap, waste and a whole number of tiles per box.');
    if(joint&&gap>=Math.min(l,w))throw Error('Grout gap must be smaller than both tile dimensions.');
    const face=l*w, moduleArea=(l+gap)*(w+gap);
    const area=rooms.reduce((n,r)=>n+r.area,0);
    const quantity=a=>roundUp(a/moduleArea*(1+waste));
    const baseQty=a=>roundUp(a/moduleArea);
    const boxesFor=n=>roundUp(n/bp);
    if(!Number.isFinite(area)||area<=0||area/moduleArea*(1+waste)>100000000)throw Error('This quantity is outside the supported range. Check the room and tile units.');
    rooms.forEach(r=>{r.tiles=quantity(r.area);r.boxes=boxesFor(r.tiles);r.base=baseQty(r.area);});
    const sharedTiles=quantity(area),sharedBoxes=boxesFor(sharedTiles);
    const separateTiles=rooms.reduce((n,r)=>n+r.tiles,0),separateBoxes=rooms.reduce((n,r)=>n+r.boxes,0);
    const separate=byId('tc-order').value==='separate';
    const tiles=separate?separateTiles:sharedTiles, boxes=separate?separateBoxes:sharedBoxes;
    const base=separate?rooms.reduce((n,r)=>n+r.base,0):baseQty(area);
    const purchased=boxes*bp, coverage=purchased*face;
    if(!Number.isSafeInteger(purchased)||!Number.isFinite(coverage))throw Error('The purchase quantity is too large. Please check the measurements.');
    const currency=byId('tc-currency').value;
    const money=n=>new Intl.NumberFormat(currency==='INR'?'en-IN':'en-US',{style:'currency',currency,maximumFractionDigits:2}).format(n);
    const price=optional('tc-price'),labour=optional('tc-labour'),material=optional('tc-material'),tax=number('tc-tax')/100;
    const priceBasis=byId('tc-price-basis').value,labourBasis=byId('tc-labour-basis').value;
    const priceQuantity={box:boxes,tile:purchased,sqft:coverage/SQFT,sqm:coverage}[priceBasis];
    const tileCost=price===null?null:price*priceQuantity;
    const labourCost=labour===null?null:labour*(labourBasis==='sqft'?area/SQFT:area);
    const hasCost=[price,labour,material].some(n=>n!==null);
    const subtotal=(tileCost??0)+(labourCost??0)+(material??0);
    const taxCost=subtotal*tax,total=subtotal+taxCost;
    const adhesive=optional('tc-adhesive'),grout=optional('tc-grout');
    const adhesiveBags=adhesive===null?null:roundUp(area/adhesive);
    const groutKg=grout===null?null:area*grout;
    text('tc-out-boxes',fmt(boxes,0));text('tc-out-purchase',fmt(purchased,0)+' tiles in full boxes');
    text('tc-out-area',fmt(area/SQFT)+' sq ft');text('tc-out-m2',fmt(area)+' m²');
    text('tc-out-tiles',fmt(tiles,0));text('tc-out-base',fmt(base,0)+' before waste');
    text('tc-out-coverage',fmt(coverage/SQFT)+' sq ft');
    text('tc-out-boxcover',fmt(face*bp/SQFT)+' sq ft / box');
    text('tc-out-spare',fmt(purchased-tiles,0));
    const difference=separateBoxes-sharedBoxes;
    text('tc-rounding','Shared order: '+fmt(sharedBoxes,0)+' boxes. Separate orders: '+fmt(separateBoxes,0)+' boxes.'+(difference>0?' Pooling saves '+fmt(difference,0)+' '+(difference===1?'box.':'boxes.'):''));
    text('tc-cost-label',price===null&&hasCost?'Entered costs total (tiles not priced)':'Estimated project cost');
    text('tc-out-cost',hasCost?money(total):'—');
    text('tc-cost-note',hasCost?'Based on your entered rates. Unpriced items are excluded.':'Enter your tile or fitting price to estimate cost.');
    const costs=[];
    if(tileCost!==null)costs.push(['Tiles',money(tileCost)]);
    if(labourCost!==null)costs.push(['Labour',money(labourCost)]);
    if(material!==null)costs.push(['Adhesive & grout',money(material)]);
    if(hasCost&&tax>0)costs.push(['Subtotal',money(subtotal)],['Tax / GST',money(taxCost)]);
    renderDL('tc-cost-breakdown',costs);
    const materials=[];
    if(adhesiveBags!==null)materials.push(['Adhesive bags (estimated)',fmt(adhesiveBags,0)]);
    if(groutKg!==null)materials.push(['Grout (estimated)',fmt(groutKg)+' kg']);
    renderDL('tc-material-result',materials);
    const tbody=byId('tc-out-rooms');tbody.replaceChildren();
    rooms.forEach(room=>{
      const tr=document.createElement('tr');
      [room.name,fmt(room.area/SQFT),fmt(room.tiles,0),fmt(room.boxes,0)].forEach((value,index)=>{
        const cell=document.createElement(index===0?'th':'td');
        if(index===0)cell.scope='row';
        cell.textContent=value;tr.append(cell);
      });tbody.append(tr);
    });
    delete result.dataset.stale;text('tc-status',isExample?'Example: 12 × 10 ft':'Estimate ready');
    text('tc-action-status','');actions.forEach(button=>button.disabled=false);
    snapshot={rooms,area,base,tiles,boxes,purchased,coverage,spare:purchased-tiles,sharedBoxes,separateBoxes,
      tileLength:l,tileWidth:w,waste,gap,joint,bp,separate,hasCost,currency,total,tileCost,labourCost,material,taxCost,adhesiveBags,groutKg};
  }
  form.addEventListener('invalid',e=>{
    const details=e.target.closest('details');if(details)details.open=true;
  },true);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    try{
      calculate();
      if(matchMedia('(max-width:850px)').matches){
        result.focus({preventScroll:true});
        result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
      }
    }catch(err){setError(err.message);}
  });
  form.addEventListener('input',e=>{
    const t=e.target;
    if(t.id==='tc-waste')byId('tc-pattern').value='custom';
    if(['tc-length','tc-width'].includes(t.id))byId('tc-preset').value='custom';
    stale();
  });
  form.addEventListener('change',e=>{
    const t=e.target,room=t.closest('[data-room]');
    if(room&&t.name==='roomMode')syncRoom(room);
    if(room&&t.name==='roomUnit')convertRoom(room);
    if(t.id==='tc-preset'&&t.value!=='custom'){
      const [l,w,unit]=t.value.split(',');
      byId('tc-length').value=l;byId('tc-width').value=w;byId('tc-unit').value=unit;
    }
    if(t.id==='tc-unit')byId('tc-preset').value='custom';
    if(t.id==='tc-pattern'&&t.value!=='custom')byId('tc-waste').value=t.value;
    if(t.id==='tc-method')byId('tc-gap').disabled=t.value!=='joint';
    stale();
  });
  byId('tc-add').addEventListener('click',()=>{
    if(roomsRoot.children.length>=30)return;
    const room=template.cloneNode(true);field(room,'roomName').value='Room '+(++roomSerial);
    roomsRoot.append(room);syncRoom(room);refreshRemove();stale();field(room,'roomName').focus();
  });
  roomsRoot.addEventListener('click',e=>{
    if(!e.target.matches('.tc-remove')||roomsRoot.children.length===1)return;
    e.target.closest('[data-room]').remove();refreshRemove();stale();byId('tc-add').focus();
  });
  byId('tc-reset').addEventListener('click',()=>{
    roomsRoot.replaceChildren(template.cloneNode(true));roomSerial=1;
    form.reset();
    form.querySelectorAll('details').forEach(d=>d.open=false);
    syncRoom(roomsRoot.firstElementChild);refreshRemove();byId('tc-gap').disabled=true;calculate(true);
  });
  function records(){
    const s=snapshot,rows=[['CalcuPortal Tile Calculator','Estimate'],['Net area (sq ft)',(s.area/SQFT).toFixed(4)],['Net area (m²)',s.area.toFixed(4)],
      ['Tile size (mm)',(s.tileLength*1000).toFixed(3)+' × '+(s.tileWidth*1000).toFixed(3)],['Waste (%)',s.waste*100],['Quantity method',s.joint?'Joint-aware estimate':'Tile-face area'],
      ['Grout gap used (mm)',s.gap*1000],['Order',s.separate?'Separate':'Shared'],['Tiles per box',s.bp],['Tiles needed before waste',s.base],['Tiles needed with waste',s.tiles],['Boxes to buy',s.boxes],['Purchased tiles',s.purchased],
      ['Purchased coverage (sq ft)',(s.coverage/SQFT).toFixed(4)],['Spare tiles from box rounding',s.spare],['Shared order boxes',s.sharedBoxes],['Separate order boxes',s.separateBoxes]];
    if(s.hasCost){
      rows.push(['Currency',s.currency]);if(s.tileCost!==null)rows.push(['Tile cost',s.tileCost.toFixed(2)]);
      if(s.labourCost!==null)rows.push(['Labour cost',s.labourCost.toFixed(2)]);
      if(s.material!==null)rows.push(['Material allowance',s.material.toFixed(2)]);
      rows.push(['Tax',s.taxCost.toFixed(2)],[s.tileCost===null?'Entered total (tiles not priced)':'Estimated total',s.total.toFixed(2)]);
    }
    if(s.adhesiveBags!==null)rows.push(['Estimated adhesive bags',s.adhesiveBags]);
    if(s.groutKg!==null)rows.push(['Estimated grout kg',s.groutKg.toFixed(2)]);
    rows.push([],['Area','Net sq ft','Tiles if separate','Boxes if separate'],...s.rooms.map(r=>[r.name,(r.area/SQFT).toFixed(4),r.tiles,r.boxes]),[],['Area-based estimate; confirm cuts, packaging and layout with installer.']);
    return rows;
  }
  byId('tc-copy').addEventListener('click',async()=>{
    if(!snapshot||result.hasAttribute('data-stale'))return;
    const value=records().map(r=>r.join(': ')).join('\n');
    try{await navigator.clipboard.writeText(value);text('tc-action-status','Estimate copied.');}
    catch{const t=document.createElement('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();text('tc-action-status',ok?'Estimate copied.':'Clipboard unavailable. Use Download CSV instead.');}
  });
  byId('tc-download').addEventListener('click',()=>{
    if(!snapshot||result.hasAttribute('data-stale'))return;
    const escapeCSV=value=>{let v=String(value);if(/^[\s\uFEFF]*[=+@\-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
    const csv=records().map(row=>row.map(escapeCSV).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='calcuportal-tile-estimate.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);text('tc-action-status','CSV download requested.');
  });
  byId('tc-print').addEventListener('click',()=>{if(snapshot&&!result.hasAttribute('data-stale'))window.print();});
  syncRoom(roomsRoot.firstElementChild);refreshRemove();
  try{calculate(true);}catch(err){setError(err.message);}
})();