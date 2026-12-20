// Adapter for lgwrightlab/schematic-figure. No scripts are taken from a lesson.
// Upstream shapes need createElementNS. A small serializer makes that subset available in Node.
import {readFileSync,readdirSync} from 'node:fs';
import * as D from '../references/schematic/foundation/engine/draw.js';
import * as E from '../references/schematic/foundation/engine/core.js';
import * as B from '../references/schematic/foundation/engine/blocks.js';
const raw=path=>readFileSync(new URL('../references/'+path,import.meta.url),'utf8');
const theme=JSON.parse(raw('explainer/themes/default.json'));
const glyphs=new Map(readdirSync(new URL('../references/lucide/icons',import.meta.url)).filter(f=>f.endsWith('.svg')).map(f=>[f.slice(0,-4),raw('lucide/icons/'+f).split(/<svg[^>]*>/)[1].split('</svg>')[0].trim()]));
const esc=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
class VNode {
 constructor(tag){this.tag=tag;this.attr={};this.children=[];this.textContent=''}
 setAttribute(k,v){this.attr[k]=v}
 appendChild(n){this.children.push(n)}
 xml(){return '<'+this.tag+Object.entries(this.attr).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+'>'+esc(this.textContent)+(this.trusted||'')+this.children.map(n=>n.xml()).join('')+'</'+this.tag+'>'}
}
const ink='#142942',slate='#465D71',blue='#2558BC',teal='#00766C',red='#BC441C',purple='#7144A0',white='#FFFFFF',rule='#D5E0EA',sea='#E0F4EF',sky='#E7F0FF',peach='#FCEADD',lilac='#F1EAFB',muted='#F1F5F9',gold='#FFCB69';
const C=[teal,blue,purple,red],F=[sea,sky,lilac,peach];
const n=(val,d=2)=>Number(Number(val).toFixed(d)).toString().replace('-','−');
const signed=val=>(val>0?'+':'')+n(val);
const step=z=>+(z>=-1e-10);
const U=(a,b,x)=>a+(b-a)*x;
const sub=i=>String(i).replace(/[0-9]/g,x=>'₀₁₂₃₄₅₆₇₈₉'[+x]);
const range=(a,b,delta)=>Array.from({length:Math.round((b-a)/delta)+1},(_,i)=>Math.round((a+i*delta)*1000)/1000);
const set=(name,values,first,fn=n)=>({name,values,start:Math.max(0,values.indexOf(first)),labels:values.map(v=>String(fn(v)))});
const combos=['00','01','10','11'];
const titles={neuron:'Score z',threshold:'Score z',sigmoid:'Score z',functions:'Input z'};
function choices(f){
 if(f.kind==='folds')return set('Validation fold',range(1,f.k||5,1),1,v=>'Fold '+v);
 if(['gates','xor','cases'].includes(f.kind))return set('Inputs',combos,f.pair||'11',v=>v.split('').join(' , '));
 if(['neuron','sigmoid','functions'].includes(f.kind))return set(titles[f.kind],range(-4,4,.25),f.z??0,v=>'z = '+n(v));
 if(f.kind==='boundary')return set('Bias b',range(-4,0,.25),-2,v=>'b = '+n(v));
 if(f.kind==='update')return set('Learning rate',range(0,.30,.025),.1,v=>'η = '+n(v,3));
 if(f.kind==='descent')return set('Learning rate',range(.05,1.1,.05),.1,v=>'η = '+n(v));
 if(f.kind==='width')return set('Hidden width',range(1,6,1),4,v=>String(v));
 if(f.kind==='direction')return set('Pass',['Forward','Backward'],'Backward',v=>v);
 if(f.kind==='chain')return set('Input value',[-3,-1,0,1,2,3],3,v=>'x = '+n(v));
 if(f.kind==='loss')return set('Third loss',[0,2,4,6,8,10],6);
 if(f.kind==='truth')return set('Observed pair',combos,'01',v=>'y '+v[0]+' · ŷ '+v[1]);
 if(f.kind==='workflow')return set('Step',f.steps.map(a=>a[0]),f.steps[0][0],v=>v);

 return set('',[0],0,()=> 'Original');
}
export function studio(v){
 const f=v.figure;
 if(!f)return null;
 if(f.kind==='update'&&(!Array.isArray(f.x)||!Array.isArray(f.w)||f.x.length!==2||f.w.length!==2||![...f.x,...f.w,f.b].every(Number.isFinite)||![0,1].includes(f.y)))throw Error('update takes x and w as two numbers each, a finite b and a binary y');
 if(f.kind==='nested'&&(f.labels?.length!==3||f.icons?.length!==3))throw Error('nested requires three labels and three icons');
 if(f.kind==='features'&&f.rows?.length!==3)throw Error('features requires exactly three inputs');
 if(f.kind==='folds'&&(!Number.isInteger(f.k||5)||f.k>7||f.k<2))throw Error('Use 2–7 folds');
 if(f.kind==='workflow'&&(!Array.isArray(f.steps)||f.steps.length<3||f.steps.length>5))throw Error('Use 3–5 stages');
 if(f.kind==='timeline'&&(v.spec.events?.length<2||v.spec.events?.length!==f.tags?.length))throw Error('Match one tag to each dated event');
 if(f.kind==='shares'&&f.unit==='%'&&Math.abs(f.parts.reduce((sum,a)=>sum+a.value,0)-100)>1e-6)throw Error('Percentages must total 100');
 const save=globalThis.document;
 globalThis.document={createElementNS:(_,tag)=>new VNode(tag)};
 try{
  const s=choices(f);
  if(s.values.length>60)throw Error('Split a long sequence into shorter views');
  const frames=s.values.map((z,i)=>draw(v,z,i));
  return {name:s.name,labels:s.labels,start:s.start,frames}
 }finally{if(save)globalThis.document=save;else delete globalThis.document}
}
function draw(v,value,frame){
 const f=v.figure,kind=f.kind,spec=v.spec;
 const root=E.el(null,'svg',{xmlns:'http://www.w3.org/2000/svg',width:1000,height:480,viewBox:'0 0 1000 480',role:'img','aria-labelledby':'studio-title','font-family':'Arial, Liberation Sans, DejaVu Sans, sans-serif'});
 E.el(root,'title',{id:'studio-title'},spec.title);
 const rect=(x,y,w,h,fill,r=0,stroke='none',width=1)=>D.rect(root,x,y,w,h,{r,fill,stroke,width});
 const circ=(x,y,r,fill,stroke='none',width=2)=>D.circle(root,x,y,r,{fill,stroke,width});
 const line=(x,y,a,b,stroke=rule,width=2,dash)=>D.line(root,[x,y],[a,b],{stroke,width,dash});
 const arrow=(x,y,a,b,stroke=slate,width=2.4,more={})=>D.arrow(root,[x,y],[a,b],{stroke,width,head:10,headWidth:9,...more});
 const path=(d,stroke,width=2.5,fill='none',dash)=>D.path(root,d,{stroke,width,fill,dash});
 const poly=(pts,fill,stroke='none',w=0)=>D.polygon(root,pts,{fill,stroke,width:w});
 const t=(x,y,s,size=19,color=ink,bold=400,anchor='start',maxW=0)=>{
  const text=String(s);
  const w=[...text].reduce((v,c)=>v+('ijl ,.:;|!'.includes(c)?.26:'MW%→Σ@'.includes(c)?.92:/[A-Z0-9]/.test(c)?.64:.52),0)*size*(bold>500?1.05:1);
  const fs=maxW?Math.min(size,maxW*size/Math.max(1,w)):size;
  if(fs<12.4)throw Error(kind+' — shorten '+text);
  return E.el(root,'text',{x,y,'font-size':+fs.toFixed(2),'text-anchor':anchor,'font-weight':bold,fill:color},text)
 };
 const mid=(x,y,s,size=19,color=ink,bold=600,m=0)=>t(x,y,s,size,color,bold,'middle',m);
 const end=(x,y,s,size=19,c=ink,bold=500,m=0)=>t(x,y,s,size,c,bold,'end',m);
 const icon=(name,x,y,size,color=ink)=>{
  const data=glyphs.get(name);
  if(!data)throw Error('Unknown icon '+name);
  const g=E.el(root,'g',{transform:'translate('+(x-size/2)+' '+(y-size/2)+') scale('+(size/24)+')',fill:'none',stroke:color,'stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'});
  g.trusted=data.replaceAll('currentColor',color);
 };
 const badge=(x,y,str,w,bg=sea,color=teal)=>{rect(x-w/2,y-19,w,38,bg,19);mid(x,y+6,str,18,color,700,w-16)};
 const dot=(x,y,c,r=8)=>{circ(x,y,r+3,white);circ(x,y,r,c)};
 const formula=(x,y,s,m=450,c=ink)=>mid(x,y,s,26,c,700,m);
 const net=(x,y,w,h,layers,colors,r=15)=>B.network(root,x,y,{w,h,layers,colors,r,edgeColor:'#A4B7CB',edgeWidth:1.7}).nodes;
 const linePlot=(x,y,w,h,domain,yrange,fn,color=teal,active,params={})=>{
  const [a,b]=domain,[lo,hi]=yrange;
  const X=u=>x+w*(u-a)/(b-a),Y=v=>y+h*(hi-v)/(hi-lo);
  for(let i=0;i<=4;i++)line(x,y+h*i/4,x+w,y+h*i/4,rule,1,[3,6]);
  line(X(0),y-6,X(0),y+h+4,'#97ADBF',1.7);line(x,Y(0),x+w,Y(0),'#97ADBF',1.7);
  const pts=D.sample(fn,a,b,params.points||80).map(([a,b])=>[X(a),Y(b)]);
  D.polyline(root,pts,{stroke:color,width:4});
  for(const tick of params.xt||[a,0,b])mid(X(tick),y+h+25,n(tick),16,slate,500);
  for(const tick of params.yt||[lo,hi])end(x-11,Y(tick)+5,n(tick),15,slate);
  if(active!==undefined){
   const u=X(active),q=Y(fn(active));line(u,Y(0),u,q,color,1.8,[4,4]);dot(u,q,color);
  }
  return {X,Y}
 };
 const frac=(x,y,num,den,c=ink)=>{mid(x,y-8,num,24,c,600);line(x-35,y,x+35,y,c,2);mid(x,y+27,den,24,c,600)};
 const color=teal;
 rect(0,0,1000,480,white);
 rect(36,26,32,5,teal,2.5);
 t(79,34,(f.tag||v.label).toUpperCase(),16,teal,700,'start',560);
 end(964,34,spec.kicker||'',16,slate,600,295);
 t(35,79,spec.title,32,ink,700,'start',925);
 let tip=f.tip||'',insight='';
 const sigmoid=z=>1/(1+Math.exp(-z));
 switch(kind){
 case 'nested':{
  const labels=f.labels;
  for(let j=0;j<3;j++){
   let x=50+48*j,y=110+90*j;
   rect(x,y,490-j*96,300-101*j,F[j],26,C[j],2);
   icon(f.icons[j],x+46,y+40,36,C[j]);t(x+80,y+48,labels[j][0],27,C[j],700,'start',350-j*55);
   line(540-48*j,y+39,602,y+39,C[j],2);circ(540-48*j,y+39,5,C[j]);
   t(623,y+32,labels[j][1],22,ink,700,'start',331);
   t(623,y+60,labels[j][2],18,slate,500,'start',331)
  }
  break}
 case 'shares':{
  const parts=f.parts;
  if(parts.some(x=>!Number.isFinite(x.value)||x.value<0)||parts.length>4||parts.length<2)throw Error('Use 2 to 4 nonnegative parts');
  const sum=parts.reduce((s,p)=>s+p.value,0);if(sum<=0)throw Error('The total must be positive');
  let pos=46;
  for(const [j,a] of parts.entries()){
   let w=908*a.value/sum;
   if(w>2)rect(pos,140,w-2,64,C[j],5);
   if(w>68)mid(pos+w/2,180,n(100*a.value/sum,1)+'%',25,white,700);
   pos+=w;
  }
  const step=908/parts.length;
  parts.forEach((a,j)=>{
   let cx=46+step*(j+.5);
   icon(a.icon||'circle-dot',cx,269,42,C[j]);mid(cx,326,a.name,26,C[j],700,step-20);
   mid(cx,363,a.detail,19,slate,400,step-12);mid(cx,397,a.value+(f.unit||''),19,ink,700)
  });break}
 case 'folds':{
  const k=f.k||5;if(!Number.isInteger(k)||k<2||k>7)throw Error('Choose 2–7 folds');
  let dy=239/k,dx=515/k;
  for(let j=0;j<k;j++){
   mid(139+dx*(j+.5),136,'Fold '+(j+1),17,slate,600);
   if(j===value-1)rect(36,148+j*dy,630,dy-1,ink,7);
   t(51,148+(j+.5)*dy+6,'Run '+(j+1),17,j===value-1?white:slate,600);
   for(let i=0;i<k;i++){
    const a=i===j;rect(141+i*dx,152+j*dy,dx-6,dy-9,a?teal:sky,5);
    mid(139+dx*(i+.5),148+(j+.5)*dy+5,a?'Val':'Fit',16,a?white:blue,600)
   }
  }
  icon('rotate-cw',790,156,42,teal);
  mid(790,226,'Run '+value+' / '+k,32,ink,700);
  mid(790,271,'Fit on '+(k-1)+' folds',21,blue);
  mid(790,307,'Validate on fold '+value,21,teal);
  mid(790,369,'Reinitialize each time',17,slate,500);break}
 case 'workflow':{
  const steps=f.steps,dx=900/steps.length;
  if(steps.length<3||steps.length>5)throw Error('Use 3–5 stages');
  steps.forEach(([name,ico,detail],i)=>{
   const x=50+dx*(i+.5),sel=i===frame;
   if(i+1<steps.length)arrow(x+59,213,x+dx-60,213,i===frame?teal:'#9BB1C7',2.4);
   if(sel)circ(x,213,55,white,teal,2);
   circ(x,213,46,sel?teal:muted);icon(ico,x,213,44,sel?white:ink);
   mid(x,138,'0'+(i+1),16,sel?teal:slate,700);
   mid(x,301,name,24,sel?teal:ink,700,dx-10);
   mid(x,332,detail,18,slate,400,dx-10)
  });
  if(f.loop)arrow(950-dx/2,351,50+dx/2,351,teal,2.2,{via:[[950-dx/2,390],[50+dx/2,390]],radius:16});
  if(f.loop){rect(391,368,218,40,white);mid(500,396,f.loop,18,teal,700,212)}
  insight=steps[frame][3]||'';break}
 case 'timeline':{
  const events=spec.events;if(!events?.length||events.length>7)throw Error('Use at most 7 events');
  const pitch=900/(events.length-1);
  arrow(42,260,976,260,slate,2);
  events.forEach((a,i)=>{
   let x=50+pitch*i,c=C[i%4],above=i%2===0,xt=Math.max(143,Math.min(852,x));
   line(x,260,x,above?213:307,c,2);circ(x,260,12,white,c,4);circ(x,260,5,c);
   mid(xt,above?141:336,a.when,26,c,700);
   mid(xt,above?172:369,a.label,19,ink,700,235);
   mid(xt,above?199:396,f.tags[i],17,slate,500,245)
  });break}
 case 'features':{
  const a=f.rows;
  icon(f.icon||'house',145,221,110,blue);mid(145,323,f.source,22,blue);
  a.forEach(([name,val,glyph],i)=>{
   const y=151+91*i;icon(glyph,322,y,30,slate);
   t(355,y-5,name,17,slate,500);t(355,y+23,val,22,ink,700);
   arrow(478,y,590,245,slate,2,{gap1:38});
  });
  circ(624,245,54,teal);mid(624,255,'f(x)',29,white,700);mid(624,340,'Model',20,teal);
  arrow(682,245,762,245,teal,3);mid(859,202,'Prediction',18,slate);mid(859,251,f.prediction,30,teal,700,192);
  line(767,292,950,292);mid(859,331,f.actual,20,ink,700,202);break}
 case 'loss':{
  const a=[2,4,value],mean=(6+value)/3;
  const Y=u=>389-u*25;
  a.forEach((num,i)=>{const x=118+i*151;rect(x-46,Y(num),92,num*25,sky,5,blue,1.5);mid(x,Y(num)-10,n(num),21,blue,700);mid(x,415,'L'+sub(i+1),18,slate)});
  line(40,389,563,389,slate,1.5);line(45,Y(mean),564,Y(mean),teal,3,[7,5]);badge(560,Y(mean),'J = '+n(mean),103,teal,white);
  t(662,171,'Cost  ·  J',25,teal,700);t(662,223,'2 + 4 + '+value,29,ink,700);
  line(654,241,822,241,ink,2);mid(738,282,'3',30,ink);t(837,253,'= '+n(mean),28,teal,700);
  t(663,353,'Average over three samples',18,slate);
  tip='Worked illustration. Adjusting one loss changes the mean, even when the other two stay fixed.';break}

 case 'neuron':case 'sigmoid':{
  const smooth=kind==='sigmoid',z=value,prob=sigmoid(z),y=smooth?prob:step(z),X=a=>83+58*(a+4),Y=u=>366-221*u;
  [0,.5,1].forEach(u=>{line(83,Y(u),547,Y(u),rule,1.5,[5,5]);end(70,Y(u)+6,n(u,1),17,slate)});
  line(83,366,548,366,slate,1.6);line(X(0),137,X(0),374,slate,1.6);
  [-4,-2,0,2,4].forEach(q=>mid(X(q),397,n(q),17,slate));
  mid(569,372,'z',18,slate);
  if(smooth)D.polyline(root,D.sample(sigmoid,-4,4,86).map(([q,u])=>[X(q),Y(u)]),{stroke:teal,width:5});
  else{
   line(X(-4),Y(0),X(0),Y(0),blue,5);line(X(0),Y(1),X(4),Y(1),blue,5);
   circ(X(0),Y(0),7,white,blue,3);circ(X(0),Y(1),7,blue);
  }
  line(X(z),Y(0),X(z),Y(y),red,2,[4,4]);dot(X(z),Y(y),red,9);
  badge(773,147,'z = '+n(z),150,peach,red);
  formula(773,210,smooth?'σ(z) = 1 / (1 + exp(−z))':'step(z) = 1 if z ≥ 0',355);
  mid(773,296,smooth?n(y*100,1)+'%':'ŷ = '+y,52,smooth?teal:blue,700);
  mid(773,354,smooth?'P(y = 0) = '+n(100*(1-y),1)+'%':(z===0?'Equality belongs to class 1':z<0?'Below the boundary':'Above the boundary'),20,ink);
  insight=smooth?'At z = '+n(z)+', the hard decision is '+step(z)+', while σ(z) is '+n(y,3)+'.':'z = '+n(z)+'  →  class '+step(z);break}
 case 'gates':{
  const [a,b]=[...value].map(Number);
  const gates=[['AND',a*b,a+' + '+b+' ≥ 2'],['OR',+(a+b>0),a+' + '+b+' ≥ 1'],['NOT',1-a,'−x₁ ≥ 0']];
  gates.forEach(([name,out,form],i)=>{
   const x=161+i*329,c=C[i];
   if(i)line(x-156,135,x-156,390);
   mid(x,137,name,24,c,700);
   const yy=i===2?[235]:[214,256];
   yy.forEach((y,j)=>{circ(x-102,y,15,muted);mid(x-102,y+6,j?b:a,18,ink);line(x-86,y,x-25,y,slate,2.4)});
   if(!i)path('M'+(x-37)+' 190 h32 a45 45 0 0 1 0 90 h-32 Z',c,3,F[i]);
   else if(i===1)path('M'+(x-44)+' 190 Q'+(x+17)+' 184 '+(x+47)+' 235 Q'+(x+17)+' 286 '+(x-44)+' 280 Q'+(x-12)+' 235 '+(x-44)+' 190 Z',c,3,F[i]);
   else{poly([[x-37,190],[x-37,280],[x+30,235]],F[i],c,3);circ(x+39,235,8,white,c,2.5)}
   line(x+(i?47:40),235,x+87,235,c,3);circ(x+107,235,22,out?c:white,c,2.4);mid(x+107,242,out,21,out?white:c,700);
   mid(x,333,form,20,slate,500);mid(x,382,'Output  '+out,22,c);
  });tip='Inputs (x₁, x₂) = ('+a+', '+b+'). The NOT gate uses x₁ only. A filled output means 1.';break}
 case 'truth':{
  const [y,p]=[...value].map(Number),error=y-p;
  mid(311,131,'Prediction  ŷ',20,slate,600);
  mid(223,170,'0');mid(400,170,'1');t(41,261,'True',18,slate);t(41,285,'y',18,slate);
  [0,1].forEach(a=>{mid(108,230+116*a,a,21);[0,1].forEach(b=>{
   const sel=y===a&&p===b,err=a-b,cc=err?(err>0?blue:red):teal;
   rect(140+b*177,184+116*a,166,105,sel?cc:(err?(err>0?sky:peach):sea),8);
   mid(223+177*b,231+116*a,'e = '+signed(err),25,sel?white:cc,700);
   mid(223+177*b,264+116*a,!err?'Correct':err>0?'False negative':'False positive',16,sel?white:cc)
  })});
  formula(739,171,'e = y − ŷ');
  formula(739,232,y+' − '+p+' = '+signed(error),340,error?red:teal);
  arrow(739,250,739,290,slate,2);
  formula(739,339,error===0?'No change':error>0?'w′ = w + ηx':'w′ = w − ηx');
  mid(739,378,error===0?'Δb = 0':error>0?'b′ = b + η':'b′ = b − η',21,slate);
  break}
 case 'update':{
  const {x,w,b,y}=f,eta=value;
  const score=(a,b)=>a.reduce((s,q,j)=>s+q*x[j],b);
  const z=score(w,b),e=y-step(z),nw=w.map((a,j)=>a+eta*e*x[j]),nb=b+eta*e,z1=score(nw,nb),ok=step(z1)===y;
  const pos=u=>500+u*Math.min(289,385/Math.max(.01,Math.abs(score(w,b)),Math.abs(score(w,b)+.3*e*(1+x.reduce((s,q)=>s+q*q,0)))));const gray='#92A8BC';
  rect(79,188,421,86,sky,0);rect(500,188,421,86,sea,0);
  mid(161,221,'CLASS  0',17,blue,700);mid(839,221,'CLASS  1',17,teal,700);
  line(79,268,921,268,slate,1.5);line(500,170,500,289,ink,2.2,[5,4]);
  for(let q of [-1,-.5,0,.5,1]){let xx=pos(q);line(xx,266,xx,276,gray);mid(xx,304,n(q),17,slate)}
  const start=pos(z),finish=pos(z1);
  if(Math.abs(finish-start)>14)arrow(start,248,finish,248,ink,3.2,{gap0:6,gap1:10});
  line(start,164,start,238,slate,1.5,[4,4]);circ(start,248,7,white,ink,2.6);
  dot(finish,248,ok?teal:red,9);
  const tx=Math.max(114,Math.min(886,start));badge(tx,144,'Before   '+n(z),162,muted,ink);
  const tx2=Math.max(116,Math.min(884,finish));badge(tx2,341,'After   '+n(z1,3),164,ok?sea:peach,ok?teal:red);
  if(Math.abs(finish-tx2)>16)line(finish,317,tx2,321,slate,1);
  t(55,405,'η = '+n(eta,3)+'      x = ['+x.join(', ')+']      e = '+signed(e),18,slate,600);
  end(945,405,'w′ = ['+nw.map(a=>n(a,3)).join(', ')+']     b′ = '+n(nb,3),19,ink,600);
  tip='Target '+y+'    /    z′ = '+n(z1,3)+'    /    ŷ′ = '+step(z1)+'    /    '+(ok?'The update corrects the prediction.':'The prediction is still wrong.');
  insight='Score '+n(z)+' → '+n(z1,3)+'.  '+(ok?'Correct classification.':'Still on the wrong side.');break}
 case 'boundary':{
  const b=value,X=q=>85+104*q,Y=q=>374-58*q;
  poly([[85,Y(0)],[X(-b),Y(0)],[X(0),Y(-b)]],sky);
  poly([[X(-b),Y(0)],[X(4),Y(0)],[X(4),Y(4)],[X(0),Y(4)],[X(0),Y(-b)]],sea);
  for(let q=0;q<=4;q++){line(X(q),Y(0),X(q),Y(4),white,1.4);line(X(0),Y(q),X(4),Y(q),white,1.4);mid(X(q),402,q,16,slate);end(68,Y(q)+5,q,16,slate)}
  line(X(0),Y(0),X(4)+18,Y(0),slate,2);line(X(0),Y(0),X(0),Y(4)-16,slate,2);
  mid(533,379,'x₁',18,ink);mid(84,117,'x₂',18,ink);
  line(X(0),Y(-b),X(-b),Y(0),ink,3);
  for(const [a,q] of [[.4,.5],[.9,2.8],[1,1],[.5,1.2],[2.5,2.5],[2,.8],[3.4,1.6],[3.7,3.5]]){
   if(a+q+b>=0)dot(X(a),Y(q),teal,8);else rect(X(a)-8,Y(q)-8,16,16,blue,2,white,2)
  }
  t(605,155,'Illustrative rule',18,slate,600);
  t(605,208,'x₁ + x₂ '+(b<0?'− '+n(-b):'+ 0')+' = 0',30,ink,700);
  circ(618,271,9,teal);t(644,277,'z ≥ 0    →    Class 1',21,teal,600);
  rect(609,311,18,18,blue,2);t(644,328,'z < 0    →    Class 0',21,blue,600);
  t(605,393,'Fixed weights  [1, 1]',18,slate,600);
  tip='Selected bias b = '+n(b)+'. The decision boundary shifts parallel to itself as b changes.';break}
 case 'functions':{
  const z=value;
  const acts=[['Sigmoid',sigmoid,[0,1]],['tanh',Math.tanh,[-1,1]],['ReLU',u=>Math.max(0,u),[0,4]]];
  acts.forEach(([name,fn,yr],i)=>{
   const x=53+i*240;
   mid(x+90,142,name,23,C[i],700);
   linePlot(x,179,180,140,[-4,4],yr,fn,C[i],z);
   badge(x+90,390,'y = '+n(fn(z),3),169,F[i],C[i]);
  });
  line(747,113,747,411);
  mid(864,142,'Softmax',23,red,700);
  const raw=[z,0,1],probs=raw.map(u=>Math.exp(u)/raw.reduce((s,q)=>s+Math.exp(q),0));
  probs.forEach((p,i)=>{
   const y=173+56*i;
   t(773,y+15,'ABC'[i],17,slate,700);rect(797,y,100,18,muted,4);rect(797,y,p*100,18,red,4);
   end(971,y+15,n(100*p,1)+'%',16,ink,600)
  });
  mid(865,351,'['+n(z)+', 0, 1]',17,ink,500);
  badge(866,390,'Sum = 1',155,peach,red);
  tip='At z = '+n(z)+', the first three functions process one score. Softmax compares three scores together.';break}
 case 'space':{
  [0,1].forEach(j=>{
   const x=117+543*j,y=364,W=230,H=174;
   mid(x+W/2,135,j?'Hidden coordinates':'Input coordinates',22,ink,700);
   line(x,y-H,x+W,y-H,rule,1.6,[5,4]);line(x+W,y,x+W,y-H,rule,1.6,[5,4]);
   arrow(x-18,y,x+W+57,y,slate,1.8);arrow(x,y+15,x,y-H-29,slate,1.8);
   mid(x+W+77,y+5,j?'h₁':'x₁',18,ink);mid(x-26,y-H-12,j?'h₂':'x₂',18,ink);
   mid(x,398,'0',17,slate);mid(x+W,398,'1',17,slate);end(x-20,y-H+6,'1',17,slate);
   for(const [a,b] of [[0,0],[1,1],[1,0],...(j?[]:[[0,1]])])
    if(a!==b)dot(x+a*W,y-b*H,teal,12);else rect(x+a*W-11,y-b*H-11,22,22,peach,2,red,3);
   if(j){line(x+.32*W,y+.09*H,x+1.18*W,y-.34*H,purple,3,[7,5]);mid(x+W*.52,y-H*.64,'h₁ − 2h₂ = 0.5',18,purple,700)}
   else{line(x+12,y-12,x+W-12,y-H+12,red,2,[4,5]);line(x+12,y-H+12,x+W-12,y-12,teal,2,[4,5])}
  });
  arrow(437,260,554,260,blue,3);mid(495,238,'OR, AND',18,blue);
  mid(496,306,'4 → 3 points',17,slate);
  break}
 case 'xor':case 'cases':{
  const [a,b]=[...value].map(Number),edges=kind==='xor'?spec.edges:null;
  const wt=(from,to)=>{if(!edges)return from==='and'?-2:1;const e=edges.find(q=>q.from===from&&q.to===to);return e?Number(String(e.weight??e.label??1).replace('−','-')):0};
  const h1=step(a*wt('x1','or')+b*wt('x2','or')-.5),h2=step(a*wt('x1','and')+b*wt('x2','and')-1.5),score=h1*wt('or','y')+h2*wt('and','y')-.5,y=step(score);
  const altered=edges&&(edges.length!==6||edges.some(e=>wt(e.from,e.to)!==(e.from==='and'?-2:1)));
  if(kind==='xor'){
   for(const j of [0,1])for(const k of [0,1])if(wt('x'+(j+1),k?'and':'or'))arrow(118,197+154*j,425,197+154*k,([a,b][j]?teal:rule),[a,b][j]?3.2:2,{gap0:33,gap1:37});
   for(const k of [0,1])if(wt(k?'and':'or','y'))arrow(425,197+154*k,815,274,k?red:teal,3.6,{gap0:35,gap1:43});
   mid(119,131,'Inputs',19,slate);mid(430,131,'Hidden layer',19,slate);mid(817,131,'Output',19,slate);
   [a,b].forEach((q,i)=>{circ(118,197+154*i,32,q?'#2359B8':sky,'#2359B8');mid(118,206+154*i,q,26,q?white:ink);mid(60,204+154*i,'x'+sub(i+1),20,slate)});
   [h1,h2].forEach((q,i)=>{circ(425,197+154*i,34,q?'#7540AC':lilac,'#7540AC');mid(425,205+154*i,q,26,q?white:ink);mid(496,189+179*i,i?'AND':'OR',18,'#7540AC');});
   mid(270,407,'Inputs × 1',17,slate);mid(427,279,'b₁ = −0.5     b₂ = −1.5',16,slate);
   if(wt('or','y'))badge(616,234,signed(wt('or','y')),64,sea,teal);if(wt('and','y'))badge(616,313,signed(wt('and','y')),64,peach,red);
   circ(815,274,41,'#007363');mid(815,284,y,31,white,700);
   mid(820,195,'z₃ = '+n(score),22,ink);mid(817,364,'Output bias −0.5',18,slate);
  }else{
   let xs=[118,253,430,562,730,895];
   ['x₁','x₂','h₁   OR','h₂   AND','z₃','ŷ'].forEach((h,j)=>mid(xs[j],133,h,20,slate,700));
   for(let [i,ab] of combos.entries()){
    let [u,r]=[...ab].map(Number),p=+(u+r>=1),q=u*r,z3=p-2*q-.5,ok=ab===value,yy=180+62*i;
    rect(44,yy-27,912,55,ok?sky:(i%2?muted:white),9);if(ok)rect(44,yy-27,6,55,blue,3);
    [u,r,p,q,n(z3),step(z3)].forEach((val,j)=>{if(j===5)circ(xs[j],yy,19,val?teal:ink);mid(xs[j],yy+7,val,21,j===5?white:j===4?purple:ink,j>=4?700:500)});
   }
   line(340,112,340,405);line(645,112,645,405);
  }
  tip=altered?'Modified connections    /    z₃ = '+n(score)+'     /     ŷ = '+y:'('+a+', '+b+')  →  ('+h1+', '+h2+')     /     z₃ = '+h1+' − 2 × '+h2+' − 0.5 = '+n(score)+'     /     ŷ = '+y;
  insight='OR = '+h1+'   ·   AND = '+h2+'   ·   XOR = '+y;break}

 case 'direction':case 'width':case 'network':{
  const layers=kind==='width'?[3,value,value,2]:kind==='direction'?[3,4,3,1]:f.layers;
  if(layers.length>6||layers.length<2||layers.some(q=>!Number.isInteger(q)||q<1||q>10))throw Error('Use 2 to 6 layers with 1–10 units each');
  const x=kind==='width'?83:108,y=175,w=kind==='width'?511:788,h=kind==='direction'?173:196,r=Math.min(18,84/Math.max(...layers));
  const nodes=net(x,y,w,h,layers,layers.map((_,k)=>k===0?'#2359B8':k===layers.length-1?'#007363':'#7540AC'),r);
  layers.forEach((q,i)=>mid(x+i*w/(layers.length-1),132,(f.labels?.[i])||(i===0?'Input':i===layers.length-1?'Output':'Hidden '+i),18,ink,600,135));
  if(kind==='direction'){
   const backward=value==='Backward',p=nodes.map((a,i)=>a[[1,0,1,0][i]]);
   if(backward)p.reverse();
   p.forEach(([x,y],i)=>{if(i<3)arrow(x,y,...p[i+1],backward?'#B0440F':'#007363',4.4,{gap0:r+2,gap1:r+3,head:14,headWidth:13});circ(x,y,r,backward?'#B0440F':'#007363',white,2)});
   badge(500,403,backward?'Gradients flow back  ←':'Predictions move forward  →',296,backward?peach:sea,backward?'#B0440F':'#007363');
   tip=backward?'The highlighted route is one contribution. Backpropagation sums all paths to each weight.':'Data flows from inputs through both hidden layers to the output prediction.';
  }else if(kind==='width'){
   line(668,108,668,410);
   t(711,148,'Hidden width',19,slate);t(711,207,value+' units',37,teal,700);
   t(711,267,'Two hidden layers',19,slate);t(711,322,(3*value+value*value+2*value)+' weights',30,ink,700);
   t(711,371,(2*value+2)+' biases',22,blue,600);
   tip='Example network. Width changes the unit count. The number of layers stays fixed.';
  }else layers.forEach((q,i)=>mid(x+i*w/(layers.length-1),411,q+' units',16,slate));
  break}
 case 'chain':{
  const x=value,gradient=2*.5*x;
  const xs=[135,362,590,858];
  [ ['∂L','∂a','Loss sensitivity','2'],['∂a','∂z','Local slope','0.5'],['∂z','∂w','Input x',n(x)],['∂L','∂w','Gradient',n(gradient)] ].forEach(([upper,lower,name,val],i)=>{
   const xx=xs[i];
   if(i===3)rect(xx-105,112,210,286,sea,25);
   mid(xx,160,name,19,slate);frac(xx,237,upper,lower,i===3?teal:ink);
   mid(xx,358,val,37,i===3?teal:blue,700);
   if(i<3)mid((xx+xs[i+1])/2,246,i===2?'=':'×',30,slate);
  });
  tip='Illustrative derivatives on one path. Multiply 2 × 0.5 × '+(x<0?'('+n(x)+')':n(x))+' = '+n(gradient)+'. Add the contributions of separate paths.';break}
 case 'descent':{
  const eta=value,w=.8,g=2,newW=w-eta*g,loss=w=>1.25*w*w;
  const {X,Y}=linePlot(78,130,455,240,[-1.5,1.5],[0,3],loss,blue,undefined,{xt:[-1.5,0,1.5],yt:[0,1.5,3]});
  const q=loss(newW)<loss(w)-1e-9?teal:red;
  dot(X(w),Y(loss(w)),ink,8);
  if(Math.abs(X(w)-X(newW))>25)arrow(X(w),Y(loss(w)),X(newW),Y(loss(newW)),q,3,{bend:.16,gap0:10,gap1:10});
  dot(X(newW),Y(loss(newW)),q,7);
  mid(297,113,'J(w) = 1.25w²',18,ink);
  t(610,145,'Backpropagation',20,blue,700);t(610,184,'g = 2.5 × 0.8 = 2',22,ink,500);
  line(610,209,946,209);
  t(610,242,'Gradient descent',20,teal,700);
  t(610,283,'w′ = 0.8 − '+n(eta)+' × 2',22,ink,500);
  t(610,343,'w′ = '+n(newW),34,q,700);
  t(610,390,'J changes from 0.8 to '+n(loss(newW),4),18,q,700);
  tip='Illustrative quadratic. '+(eta>=.8?'The step reaches or overshoots the point with equal loss.':'The step reduces the cost. A very large learning rate can overshoot.');break}
 case 'convex':{
  const fn=[x=>Math.max(0,Math.abs(x)-.43)**2,x=>x*x,x=>.36*(x*x-1)**2+.2*(x+1)+.22];
  const names=['Convex','Strictly convex','Nonconvex'];
  const yMax=[1.5,2.72,1.72];
  fn.forEach((func,i)=>{
   const x=59+323*i;
   mid(x+115,136,names[i],23,C[i],700);
   const {X,Y}=linePlot(x,169,232,155,[-1.6,1.6],[0,yMax[i]],func,C[i],undefined,{xt:[],yt:[]});
   if(!i){line(X(-.43),Y(0),X(.43),Y(0),red,5);for(let u of [-.43,0,.43])dot(X(u),Y(0),red,5)}
   else if(i===1)dot(X(0),Y(0),red,7);
   else for(const u of [-1.063,.922])dot(X(u),Y(func(u)),red,6);
   mid(x+116,373,['Tied minima','One minimizer','Unequal local minima'][i],19,ink,700);
   mid(x+116,402,['Flat bottom','Quadratic example','Two valleys'][i],17,slate,400);
  });
  break}
 case 'bars':{
  const items=f.items;
  if(!Array.isArray(items)||items.length<2||items.length>6||items.some(a=>!Number.isFinite(a.value)||a.value<0)||!items.some(a=>a.value>0))throw Error('bars needs 2–6 nonnegative numbers and one positive');
  const high=Math.max(...items.map(v=>v.value)),dy=286/items.length;
  items.forEach(({name,value:q},i)=>{const y=117+dy*(i+.5),w=582*q/high;
   end(237,y+7,name,20,ink,600,190);rect(264,y-14,582,28,muted,4);if(w>0)rect(264,y-14,w,28,C[i%4],4);t(861,y+7,n(q)+(f.unit||''),19,ink,700,'start',100)});
  break}
 case 'line':{
  const pts=f.points;
  if(!Array.isArray(pts)||pts.length<2||pts.length>50||pts.some(([x,y],j)=>!Number.isFinite(x)||!Number.isFinite(y)||(j&&x<=pts[j-1][0])))throw Error('Use 2–50 finite [x,y] pairs with increasing x');
  const ys=pts.map(p=>p[1]),lo=Math.min(0,...ys),hi=Math.max(0,...ys)||1;
  const X=u=>108+784*(u-pts[0][0])/(pts.at(-1)[0]-pts[0][0]),Y=u=>363-210*(u-lo)/(hi-lo);
  range(0,4,1).forEach(i=>{const val=U(lo,hi,i/4);line(108,Y(val),892,Y(val),rule,1);end(94,Y(val)+6,n(val,3),16,slate)});
  D.polyline(root,pts.map(([x,y])=>[X(x),Y(y)]),{stroke:teal,width:4});
  pts.forEach(([x,y],i)=>{dot(X(x),Y(y),teal,5);if(i%Math.ceil(pts.length/9)===0)mid(X(x),391,n(x),16,slate)});
  t(105,122,f.y||'y',18,slate,600);end(954,414,f.x||'x',18,slate,600);break}
 default:throw Error('Unknown figure '+kind);
 }
 line(38,428,962,428,rule,1.4);
 if(tip){circ(47,454,6,color);t(65,461,tip,18,ink,500,'start',884)}
 const svg=root.xml();
 if(/(?:NaN|Infinity)(?=[ ,\u0022])/.test(svg))throw Error('Check numeric data for '+kind);
 return {svg,insight}
}
export function palettes(){
 const p=theme.colors.light;
 return {sea:{},plum:{[teal]:'#6534A4',[blue]:'#06736A',[purple]:'#2256B6',[sea]:'#EEE5FA',[sky]:'#E1F5EE',[lilac]:'#E6F0FF'},paper:{[teal]:p.accent,[blue]:p.info,[ink]:p.text,[slate]:p['text-dim'],[white]:p.bg,[sea]:'#F8E8DB',[sky]:'#E5EFF6',[red]:'#94234B',[rule]:p.line}};
}

