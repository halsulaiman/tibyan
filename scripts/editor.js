// The Studio tab and PowerPoint use the same editable object list.
const activeLayout=i=>states[i].layout||pages[i].layout||(scenes[i]?'figure':'index');
const choicesFor=i=>kit.available(pages[i],scenes[i],states[i]);
const fromGallery=(i,id=activeLayout(i))=>kit.build(pages[i],scenes[i],states[i],colors,skin,id);
const keyFor=i=>kit.editsKey(activeLayout(i),states[i].frame);
function drawMode(i){
 const id=activeLayout(i),st=states[i];
 if(id==='figure'&&!st.disabledEdges?.length&&!st.designs?.[keyFor(i)])return withPin(frameOf(i).svg.replace(/(fill|stroke)="(#[\da-fA-F]{6})"/g,(m,attr,c)=>attr+'="'+(colors[skin][c]||c)+'"'),i);
 return kit.svg(kit.build(pages[i],scenes[i],st,colors,skin,id),pages[i].spec.title)
}
function designControls(){
 const id=activeLayout(index),mode=state().mode;
 showTeaching41();
 const graph=pages[index].spec.type==='graph';
 el('structure').textContent=graph?'Connections':'Branches';
 el('structure').hidden=graph?pages[index].figure?.kind!=='xor':!choicesFor(index).includes('map');
 el('edgeAlert').hidden=!state().disabledEdges?.length;
 el('course').disabled=!valid;
 el('designBar').hidden=mode!=='visual';
 el('showLayouts').textContent='Layouts  ·  '+kit.variants[id]+'  ▾';
 el('layoutInfo').textContent=(state().designs?.[keyFor(index)]?'Edited  ·  ':'')+(kit.live(id)?'Live diagram':'Concept summary');
 for(const key of ['showLayouts','openDesign','downloadAll','downloadOne'])el(key).disabled=!valid
}
el('dismiss').onclick=()=>el('chooser').close();
el('showLayouts').onclick=()=>{
 const box=el('samples');box.replaceChildren();el('which').textContent=pages[index].spec.title;
 const ranking=kit.rankLayouts(pages[index],scenes[index],state(),colors,skin);const target=pages[index].layout;if(target)ranking.sort((x,y)=>Number(y.id===target&&!y.error)-Number(x.id===target&&!x.error));
 for(const {id:name} of ranking){
  const btn=document.createElement('button'),img=document.createElement('img'),txt=document.createElement('span');
  btn.setAttribute('aria-pressed',name===activeLayout(index)?'true':'false');
  try{
   const content=kit.svg(fromGallery(index,name),pages[index].label);
   img.alt=kit.variants[name];img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(content);
   if(name===ranking[0].id)txt.className='suggestion';txt.textContent=(name===ranking[0].id?'★ Recommended  ·  ':'')+kit.variants[name]+(kit.live(name)?'   /   Live':'')+(state().designs?.[kit.editsKey(name,state().frame)]?'   /   Edited':'');
   btn.append(img);btn.append(txt);
   btn.onclick=()=>{state().layout=name;el('chooser').close();update()}
  }catch(e){btn.disabled=true;btn.textContent=kit.variants[name]+' · '+e.message}
  box.append(btn)
 }
 el('chooser').showModal()
};
async function exportSlides(one){
 if(!valid)return;
 el('downloadAll').disabled=el('downloadOne').disabled=true;message('Preparing editable slides…');
 try{
  const saved=snapshot(),bytes=await kit.exportPPT(saved,scenes,colors,one?index:null,saved.includeArabic&&saved.arabic);
  download((one?fileStem():'tibyan')+'.pptx',new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}));
  message('PowerPoint prepared. The selected visual layouts are in the slides. Review questions are in speaker notes.')
 }catch(e){message('PowerPoint export failed. '+e.message)}
 finally{el('downloadAll').disabled=el('downloadOne').disabled=false}
}
el('downloadAll').onclick=()=>exportSlides(false);
el('downloadOne').onclick=()=>exportSlides(true);

const art=el('art'),dialog=el('designer');
let objs=[],sel=[],logbook,dragging=null,changed=false;
const copyOf=s=>JSON.parse(JSON.stringify(s));
const primary=()=>objs[sel.at(-1)];
const selected=()=>sel.map(k=>objs[k]).filter(Boolean);
const addOption=(root,key,label)=>{const opt=document.createElement('option');opt.value=String(key);opt.textContent=label;root.append(opt)};

function draft(){
 const body=objs.map((o,i)=>i===0?kit.draw(o):'<g data-id="'+i+'">'+kit.draw(o,true)+'</g>').join('');
 const boxes=selected().map(o=>'<rect x="'+(o.x-3)+'" y="'+(o.y-3)+'" width="'+(o.w+6)+'" height="'+(o.h+6)+'" stroke="#007aff" fill="none" stroke-width="1.7" stroke-dasharray="5 3" pointer-events="none"/>').join('');
 const o=primary(),handle=!o?'':'<rect data-resize="1" x="'+(o.x+o.w-4)+'" y="'+(o.y+o.h-4)+'" width="11" height="11" rx="2" fill="#007aff" stroke="white"/>';
 art.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 480" width="1000" height="480" font-family="Arial,Liberation Sans,sans-serif">'+body+boxes+handle+'</svg>'
}
function fields(){
 const o=primary(),has=!!o,text=has&&o.type==='text';
 el('layer').replaceChildren();addOption(el('layer'),0,'Select an element');
 for(let j=objs.length-1;j>0;j--)addOption(el('layer'),j,j+'   '+(objs[j].txt||objs[j].name||objs[j].type).slice(0,44));
 el('layer').value=String(sel.at(-1)||0);
 for(const key of ['erase','duplicate','smaller','bigger','sendBack','bringFront','centered','leftward','upward'])el(key).disabled=!has;
 el('paint').disabled=!has||['icon','line'].includes(o.type);
 el('edge').disabled=!has||text;
 el('paint').value=has&&o.fill!=='none'?o.fill:'#00766c';
 el('edge').value=o?.stroke&&o.stroke!=='none'?o.stroke:'#142942';
 el('caption').disabled=el('fontsize').disabled=el('bold').disabled=!text;
 el('caption').value=text?o.txt:'';el('fontsize').value=text?Math.round(o.fs):'';el('bold').checked=text&&o.bold;
 el('selection').textContent=sel.length+' selected  /  '+(objs.length-1)
}
function refresh(){draft();fields()}
function commit(){changed=true;logbook.record();refresh()}
function beginEdit(){
 closePin();
 // Store geometry in the base palette. Display current style while editing.
 objs=copyOf(fromGallery(index));sel=[];dragging=null;changed=false;
 el('docName').textContent=pages[index].label+'   /   '+kit.variants[activeLayout(index)];
 logbook=kit.historyFor(()=>({objs,sel}),s=>{objs=s.objs;sel=s.sel;changed=true;refresh()},(undo,redo)=>{el('undo').disabled=!undo;el('redo').disabled=!redo});
 refresh();dialog.showModal()
}
el('openDesign').onclick=beginEdit;
el('undo').onclick=()=>logbook.undo();el('redo').onclick=()=>logbook.redo();
el('cancelDesign').onclick=()=>dialog.close();
el('apply').onclick=()=>{
 if(changed){
  const invert=Object.fromEntries(Object.entries(colors[skin]).map(([u,v])=>[v,u]));
  const data=copyOf(objs);
  data.forEach(o=>{for(const key of ['fill','stroke'])if(Object.hasOwn(invert,o[key]))o[key]=invert[o[key]]});
  (state().designs??={})[keyFor(index)]=data
 }
 dialog.close();update()
};
el('restoreShape').onclick=()=>{
 objs=copyOf(kit.build(pages[index],scenes[index],{...state(),designs:{}},colors,skin,activeLayout(index)));
 sel=[];commit()
};
el('layer').onchange=e=>{sel=+e.target.value?[+e.target.value]:[];refresh()};
function add(obj){objs.push(obj);sel=[objs.length-1];commit()}
const mk=kit.make;
el('newText').onclick=()=>{add(mk.text(500,237,'Your label',24,'#142942',true,'middle'));el('caption').focus();el('caption').select()};
el('newCircle').onclick=()=>add(mk.ellipse(500,240,39,39,'#E0F4EF','#00766C',2));
el('newBox').onclick=()=>add(mk.rect(421,207,158,66,'#E7F0FF',8,'#2558BC',2));
el('newLine').onclick=()=>add(mk.line(434,240,566,240,'#00766C',3));
el('newArrow').onclick=()=>add(mk.path('M430 237 H542 V226 L570 240 L542 254 V243 H430 Z','#00766C'));
el('newIcon').onclick=()=>add(mk.icon(el('glyph').value||'brain-circuit',475,215,50));
function moveSelected(dx,dy){for(const o of selected())kit.constrain(kit.shift(o,dx,dy));kit.reconnect(objs,selected())}
function rescale(f){for(const o of selected())kit.constrain(kit.resize(o,Math.max(8/(o.fs||Math.max(o.w,o.h,1)),f)));kit.reconnect(objs,selected())}
el('bigger').onclick=()=>{rescale(1.12);commit()};el('smaller').onclick=()=>{rescale(1/1.12);commit()};
for(const [id,key] of [['paint','fill'],['edge','stroke']]){
 el(id).oninput=e=>{for(const o of selected()){if(key==='fill'&&['line','icon'].includes(o.type)||key==='stroke'&&o.type==='text')continue;o[key]=e.target.value;if(key==='stroke'&&!o.sw)o.sw=2}changed=true;draft()};
 el(id).onchange=commit
}
el('caption').oninput=e=>{const o=primary();if(o?.type==='text'){kit.retitle(o,e.target.value);draft();changed=true}};
el('caption').onchange=commit;
el('fontsize').onchange=e=>{for(const o of selected())if(o.type==='text')kit.retitle(o,o.txt,+e.target.value||18);commit()};
el('bold').onchange=e=>{for(const o of selected())if(o.type==='text')kit.retitle(o,o.txt,o.fs,e.target.checked);commit()};
el('erase').onclick=()=>{objs=objs.filter((o,i)=>!sel.includes(i));sel=[];commit()};
el('duplicate').onclick=()=>{const clones=copyOf(selected());for(const c of clones)for(const p of ['branch','branchLink','group','socket','wire','go','blendLink'])delete c[p];sel=clones.map(o=>objs.push(kit.constrain(kit.shift(o,18,18)))-1);commit()};
for(const control of ['leftward','centered','upward'])el(control).onclick=()=>{
 const group=selected(),minX=Math.min(...group.map(o=>o.x)),minY=Math.min(...group.map(o=>o.y));
 for(const o of group){
  if(control==='centered')o.x=(1000-o.w)/2;
  if(control==='leftward')o.x=sel.length===1?36:minX;
  if(control==='upward')o.y=sel.length===1?30:minY;
  kit.constrain(o)
 }kit.reconnect(objs,selected());commit()
};
function stack(front){
 const pick=objs.filter((o,j)=>sel.includes(j)),base=objs.filter((o,j)=>!sel.includes(j));
 objs=front?[...base,...pick]:[base[0],...pick,...base.slice(1)];sel=pick.map(o=>objs.indexOf(o));commit()
}
el('sendBack').onclick=()=>stack(false);el('bringFront').onclick=()=>stack(true);
art.onpointerdown=e=>{
 const corner=e.target.closest('[data-resize]'),id=Number(e.target.closest('[data-id]')?.getAttribute('data-id'));
 if(!corner){
  if(!id){sel=[];refresh();return}
  if(e.shiftKey||e.ctrlKey||e.metaKey)sel=sel.includes(id)?sel.filter(j=>j!==id):[...sel,id];
  else if(!sel.includes(id)||sel.length<2){
   const pick=objs[id],prop=pick.group?'group':pick.branch?'branch':null;
   sel=prop&&!e.altKey?[...objs.flatMap((o,i)=>i!==id&&o[prop]===pick[prop]?[i]:[]),id]:[id]
  }
 }
 e.preventDefault();art.focus();refresh();if(!sel.length)return;
 art.setPointerCapture?.(e.pointerId);dragging={x:e.clientX,y:e.clientY,rect:art.getBoundingClientRect(),base:copyOf(objs),corner:!!corner}
};
art.onpointermove=e=>{
 const d=dragging;if(!d)return;
 const dx=(e.clientX-d.x)*1000/d.rect.width,dy=(e.clientY-d.y)*480/d.rect.height;
 if(!d.moved&&Math.abs(dx)+Math.abs(dy)<1.3)return;
 objs=copyOf(d.base);d.moved=true;
 if(d.corner){const o=primary(),len=Math.max(8,Math.hypot(o.w,o.h));rescale(Math.max(.12,Math.hypot(o.w+dx,o.h+dy)/len))}
 else moveSelected(dx,dy);
 draft()
};
art.onpointerup=art.onpointercancel=()=>{if(dragging?.moved)commit();dragging=null};
dialog.onkeydown=e=>{
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 const cmd=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(cmd&&k==='z'){e.preventDefault();e.shiftKey?logbook.redo():logbook.undo();return}
 if(cmd&&k==='y'){e.preventDefault();logbook.redo();return}
 if(!sel.length)return;
 if(cmd&&k==='d'){e.preventDefault();el('duplicate').onclick();return}
 if(['Backspace','Delete'].includes(e.key)){e.preventDefault();el('erase').onclick();return}
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
 if(delta){e.preventDefault();moveSelected(...delta.map(n=>n*(e.shiftKey?10:1)));commit()}
};

// Adaptation of the filmstrip from rossyao2022. Select and reorder copies so
// study progress and the reading order of the source lesson stay untouched.
let order=[],dragFrom=-1;
const picker=el('deckPicker');
function startPick(){
 order=pages.map((v,i)=>({i,on:true}));
 drawOrder();picker.showModal()
}
function moveChip(from,to){
 if(from<0||to<0||from===to||to>=order.length)return;
 const moved=order.splice(from,1)[0];order.splice(to,0,moved);drawOrder()
}
function showCount(){const n=order.filter(row=>row.on).length;el('picked').textContent='Export '+n+'  ·  .pptx';el('picked').disabled=!n}
function drawOrder(){
 const list=el('sortSlides');list.replaceChildren();
 order.forEach((row,i)=>{
  const chip=document.createElement('div');chip.className='slideChip';chip.draggable=true;
  const input=document.createElement('input');input.type='checkbox';input.checked=row.on;
  input.setAttribute('aria-label',pages[row.i].label);input.onchange=()=>{row.on=input.checked;showCount()};
  const name=document.createElement('span');name.textContent=(row.i+1)+'   '+pages[row.i].spec.title;
  const art=document.createElement('img');art.alt='';art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawMode(row.i));
  chip.append(input);chip.append(art);chip.append(name);
  for(const delta of [-1,1]){const button=document.createElement('button');button.textContent=delta<0?'↑':'↓';button.setAttribute('aria-label',delta<0?'Move up':'Move down');button.onclick=()=>moveChip(i,i+delta);button.disabled=i+delta<0||i+delta>=order.length;chip.append(button)}
  chip.addEventListener('dragstart',e=>{dragFrom=i;e.dataTransfer?.setData('text/plain',String(i));chip.classList.add('dragging')});
  chip.addEventListener('dragend',()=>chip.classList.remove('dragging'));
  chip.addEventListener('dragover',e=>{e.preventDefault();chip.classList.add('over')});
  chip.addEventListener('dragleave',()=>chip.classList.remove('over'));
  chip.addEventListener('drop',e=>{e.preventDefault();moveChip(dragFrom,i);dragFrom=-1});
  list.append(chip)
 });showCount()
}
el('pickPages').onclick=startPick;
el('backPick').onclick=()=>picker.close();
el('checkAll').onclick=()=>{order.forEach(row=>row.on=true);drawOrder()};
el('checkNone').onclick=()=>{order.forEach(row=>row.on=false);drawOrder()};
el('checkSection').onclick=()=>{order.forEach(row=>row.on=pages[row.i].section===pages[index].section);drawOrder()};
async function exportSet(rows,name,cover){
 const b=snapshot(),list=rows.map(r=>r.i);
 b.views=list.map(i=>pages[i]);b.state=rows.map(r=>({...states[r.i],...(r.layout?{layout:r.layout}:{})}));b.omitCover=!cover;b.overview=false;
 const bytes=await kit.exportPPT(b,list.map(i=>scenes[i]),colors,null,b.includeArabic&&b.arabic);
 download(name+'.pptx',new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}))
}
el('picked').onclick=async()=>{
 const rows=order.filter(r=>r.on);if(!rows.length)return;
 try{el('picked').disabled=true;await exportSet(rows,'tibyan-selection',el('includeCover').checked);picker.close();message('Your selected slides are ready.')}
 catch(e){picker.close();message('Could not export selection. '+e.message)}
 finally{el('picked').disabled=false}
};
el('allLooks').onclick=async()=>{
 try{el('allLooks').disabled=true;await exportSet(choicesFor(index).map(layout=>({i:index,layout})),fileStem()+'-layouts',false);
 el('chooser').close();message('Layouts exported as editable slides.')}
 catch(e){el('chooser').close();message('Could not export layouts. '+e.message)}
 finally{el('allLooks').disabled=false}
};
