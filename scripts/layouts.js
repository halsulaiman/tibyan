// The primary figure follows the imported schematic renderer. The alternate
// structures use the same spec, applying the relationship guides in references/layout.
const variants={'live-map':'Map + live figure',together:'Map + infographic',horizontal:'Branch right',down:'Top down',circuit:'Signal flow',vertical:'Vertical graph',valley:'Descent landscape',blocks:'Isometric split',pencil:'Ink sketch','steps-3d':'Climbing steps','cycle-3d':'Cycle wheel','timeline-3d':'Milestone ribbon','donut-3d':'Data ring','pyramid-3d':'Hierarchy pyramid',figure:'Diagram',focus:'Spotlight',map:'Concept map',columns:'Columns',index:'Reading list',rail:'Milestones',tiles:'Overview',loop:'Feedback loop',tree:'Branch diagram'};
const layers=v=>{const s=v.spec;return (s.steps||s.columns||s.layers||s.events||s.nodes||[]).map((i,j)=>({title:i.label||i.title,body:i.detail||i.points?.join('  ·  ')||i.items?.join('  ·  ')||'',key:i.when||('0'+(j+1)).slice(-2)}))};
function available(v,scene,st={}){
 const all=layers(v),n=all.length;
 if(v.spec.type==='graph')return [...(scene&&!st.disabledEdges?.length?['figure']:[]),'circuit','vertical'];
 const keys=scene?['figure','focus']:[];
 if(v.figure?.kind==='descent')keys.push('valley');
 if(v.figure?.kind==='shares'&&v.figure.unit==='%'&&v.figure.parts.length===3)keys.push('blocks','donut-3d');
 if(v.figure?.kind==='nested')keys.push('pyramid-3d');
 if(v.spec.type==='cycle'&&n<=5)keys.push('cycle-3d');
 if(v.spec.type==='flow'&&n<=5)keys.push('steps-3d');
 if(v.spec.type==='timeline'&&n<=6)keys.push('timeline-3d');
 if(scene)keys.push('pencil');
 const kind41=mixKind(v,st);if(kind41)keys.push(kind41==='live'?'live-map':'together');
 const tr=treeFor(v,st);
 if(n>=2&&n<=6&&leaves(tr)<=14){if(depth(tr)<=3&&(tr.children||[]).length>1&&!tr.collapsed)keys.push('horizontal');if(leaves(tr)<=9)keys.push('down')}
 if(n>=2&&n<=6)keys.push('map','columns','index',...(['timeline','cycle','flow'].includes(v.spec.type)?['rail']:[]),'tiles',...(v.spec.type==='cycle'&&[4,5].includes(n)?['loop']:[]),...(v.spec.type==='compare'&&n<=4?['tree']:[]));
 else if(!scene)throw Error('Split notes-only topics into 2–6 concepts for a native slide.');
 return keys
}
function wrap(txt,w,fs,b){
 const a=[''];for(const p of clean(txt).trim().split(/\s+/)){const s=(a.at(-1)+' '+p).trim();if(a.at(-1)&&estimate(s,fs,b)>w)a.push(p);else a[a.length-1]=s}return a
}
function layout(v,frame,id,sc,st){
 if(v.spec.type==='graph'&&id!=='figure'){const out=graphObjects(v,sc,st,id);return id==='pencil'?handTheme(out):out}
 if(['map','horizontal','down'].includes(id))return mindDiagram(v,st,id);
 if(id==='valley')return landscape(v,sc,st);
 if(id==='together'||id==='live-map')return blend41(v,st,frame);
 if(id==='blocks')return block3(v);
 if(id.endsWith('-3d'))return infoObjects(v,id);
 if(id==='pencil')return handTheme(readShapes(frame.svg));
 const all=layers(v),N=all.length,s=v.spec;
 let arr=[],put=(...oo)=>arr.push(...oo);
 const {text:T,rect:R,line:L,ellipse:O,icon:icon}=make;
 const para=(x,y,w,h,txt,fs,fill,b=false,align='start')=>{
  let lines=wrap(txt,w,fs,b);
  while(fs>10&&lines.length*fs*1.25>h){fs-=.5;lines=wrap(txt,w,fs,b)}
  if(lines.length*fs*1.25>h+1)throw Error('Shorten the notes for '+v.label+' / '+id);
  lines.forEach((l,i)=>put(T(x,y+fs*(.94+1.25*i),l,fs,fill,b,align,w)))
 };
 const top=()=>put(R(0,0,1000,480,white),T(36,34,v.label.toUpperCase(),16,sea,true,'start',575),T(964,34,s.kicker,16,slate,true,'end',345),T(35,79,s.title,32,ink,true,'start',924));
 const tail=()=>{put(L(36,419,964,419,rule,1.4));estimate(s.caption,1,false)<=61?put(T(36,457,s.caption,18,ink,false,'start',924)):para(36,428,900,48,s.caption,17.5,ink)};
 if(id==='figure')return readShapes(frame.svg);
 if(id==='focus'){
  const items=readShapes(frame.svg);
  const body=items.slice(5).filter(o=>o.y<426);
  const foot=items.filter(o=>o.y>426&&o.type==='text').at(-1)?.txt||s.caption;
  put(R(0,0,1000,480,white),R(0,0,307,480,ink),R(30,35,39,5,'#FFCB69'),T(30,76,v.label.toUpperCase(),16,'#FFCB69',true,'start',245));
  para(30,101,250,197,s.title,32,white,true);
  put(L(30,315,274,315,'#63778C',1));
  para(30,337,245,109,v.recall||s.caption,18,white);
  put(T(967,43,s.kicker,16,slate,true,'end',570));
  for(const o of body){o.x=o.x*.683+311;o.y=o.y*.683+29;put(resize(o,.683))}
  put(L(341,346,965,346,rule,1.4),icon('lightbulb',341,378,36));
  para(392,365,568,101,foot,19,ink,true);return arr
 }
 top();
 if(id==='loop'){
  // The circular arc, return direction and dashed contributions follow type-loop.
  const polar=(a,r)=>[500+Math.cos(a)*r,252+Math.sin(a)*r],D=Math.PI*2/N,a0=N===4?-3*Math.PI/4:-Math.PI/2-D;
  for(const [i,item] of all.entries()){
   const a=a0+i*D, [x,y]=polar(a,123),[u,m]=polar(a,59);
   put(L(u,m,x,y,'#A4B7CB',1.8,true));
   const end=a+D-.226,start=polar(a+.20,123),q=polar(end,123);
   put(make.path('M'+start.join(' ')+' A123 123 0 0 1 '+q.join(' '),'none',hues[i],3.5));
   const dx=Math.cos(end),dy=Math.sin(end);
   put(make.path('M'+[q[0]-10*dy,q[1]+10*dx]+' L'+[q[0]+6*dx+3*dy,q[1]+6*dy-3*dx]+' L'+[q[0]-6*dx+3*dy,q[1]-6*dy-3*dx]+' Z',hues[i]));
   put(O(x,y,20,20,hues[i]),T(x,y+6,item.key,16,white,true,'middle'));
   const left=x<494,yText=y+(N===5&&i===1?14:N===5&&i===2?4:0),X=left?333:667,A=left?'end':'start';
   put(L(x+(left?-24:24),y,X+(left?14:-14),y,rule,1.8),T(X,yText-8,item.title,21,hues[i],true,A,286));
   para(X,yText+2,286,51,item.body,17,slate,false,A)
  }
  put(O(500,252,60,60,ink),T(500,259,s.center||v.label,21,white,true,'middle',106));
 }else if(id==='tree'){
  const w=944/N,first=28+w/2;
  put(L(500,150,500,188,slate,2.2),L(first,188,1000-first,188,slate,2.2));
  put(R(355,104,290,58,ink,7),T(500,141,v.label,23,white,true,'middle',264));
  for(const [i,item] of all.entries()){
   const x=first+i*w;
   put(L(x,188,x,225,slate,2.2),R(x-w*.44,219,w*.88,49,tints[i],6),T(x,250,item.title,20,hues[i],true,'middle',w*.81));
   para(x,288,w*.87,110,item.body,18,ink,false,'middle')
  }
 }else if(id==='columns'){
  const w=928/N;
  for(const [i,item] of all.entries()){
   const x=36+i*w;if(i)put(L(x-9,126,x-9,381,rule,1.5));
   put(T(x+4,177,item.key,s.type==='timeline'?32:51,hues[i],true,'start',w-23),R(x+4,195,w-30,4,hues[i]));
   para(x+4,215,w-26,63,item.title,23,ink,true);if(s.columns?.[i]?.points?.length===3&&s.columns[i].points.every(t=>estimate(t,16,false)<w-30)){
    s.columns[i].points.forEach((point,j)=>put(T(x+4,292+37*j,point,19,j===1?hues[i]:slate,j===1,'start',w-27)))
   }else para(x+4,278,w-26,120,item.body,19,slate)
  }
 }else if(id==='index'){
  const dy=Math.min(114,300/N);
  for(const [i,item] of all.entries()){
   const y=255+(i-(N-1)/2)*dy;
   if(i)put(L(36,y-dy/2,964,y-dy/2,rule,1.3));
   put(T(39,y+7,item.key,19,hues[i],true,'start',80),T(139,y+7,item.title,22,ink,true,'start',275));
   const w=514;let fs=19;while(fs>11&&wrap(item.body,w,fs).length*fs*1.2>dy-6)fs--;
   const a=wrap(item.body,w,fs);a.forEach((l,j)=>put(T(450,y+fs*.36+(j-(a.length-1)/2)*fs*1.2,l,fs,slate,false,'start',w)))
  }
 }else if(id==='rail'){
  const w=916/N;
  put(L(47,248,955,248,'#A4B7CB',3));
  for(const [i,item] of all.entries()){
   const x=42+w*(i+.5),up=i%2===0;
   put(L(x,248,x,up?199:297,hues[i],2),O(x,248,10,10,hues[i],white,3),T(x,up?187:323,item.key,23,hues[i],true,'middle',w-4));
   const tw=Math.min(260,2*w-22,(Math.min(x,1000-x)-14)*2);
   put(T(x,up?119:352,item.title,18.5,ink,true,'middle',tw));
   para(x,up?126:359,tw,up?40:53,item.body,15,slate,false,'middle')
  }
 }else if(id==='tiles'){
  const ncol=N>4||N===3?3:2,nrow=Math.ceil(N/ncol),W=938/ncol,H=306/nrow;
  for(const [i,item] of all.entries()){
   const x=36+i%ncol*W,y=104+Math.floor(i/ncol)*H;
   put(R(x,y,W-12,H-12,tints[i],8),T(x+19,y+38,item.key,19,hues[i],true,'start',64),T(x+88,y+38,item.title,21,ink,true,'start',W-117));
   para(x+19,y+56,W-50,H-83,item.body,19,slate)
  }
 }else throw Error('Unknown layout');
 tail();return arr
}
const live=id=>['live-map','figure','focus','valley','circuit','vertical','pencil'].includes(id);
const editsKey=(id,frame)=>id+'@'+(live(id)?frame:0);
function build(v,sc,state,colors,skin,chosen){
 const list=available(v,sc,state),id=chosen||state.layout||v.layout||list[0];
 if(!list.includes(id))throw Error('Layout '+id+' is not available on '+v.label);
 const n=state.frame??sc?.start??0;
 let data=state.designs?.[editsKey(id,n)]??layout(id.endsWith('-3d')&&skin?.startsWith('art-')?{...v,artStyle:skin.slice(4)}:v,sc?.frames[n],id,sc,state);
 if(!Array.isArray(data)||data.length>1250)throw Error('Invalid layer list');
 const palette=Object.hasOwn(colors,skin)?colors[skin]:{};
 const objects=data.map(o=>{
  if(![o.x,o.y,o.w,o.h].every(Number.isFinite)||o.w<0||o.h<0||o.type==='text'&&(!Number.isFinite(o.fs)||o.fs<1))throw Error('Invalid layer geometry');
  const a={...o};for(const k of ['stroke','fill'])if(Object.hasOwn(palette,a[k]))a[k]=palette[a[k]];
  return a
 });
 const p=state.mark;
 if(p?.text?.trim()&&!chosen){
  const c=col(p.col,ink),w=Math.min(570,[...p.text].length*13+35),x=lim(+p.x||500,w/2+5,995-w/2),y=lim(+p.y||104,26,446);
  objects.push(make.rect(x-w/2,y-20,w,40,'#FFFAE5',9,c,2),make.text(x,y+6,p.text,18,c,true,'middle',w-18))
 }
 return objects
}
