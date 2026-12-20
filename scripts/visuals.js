// Compact adapters around the 16 pinned jqu224 templates and projection kit.
function contrast(a,b){
 const lum=c=>{const rgb=col(c,white).slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(q=>q<=.03928?q/12.92:((q+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
 const A=lum(a),B=lum(b);return (Math.max(A,B)+.05)/(Math.min(A,B)+.05)
}
function legible(x,b=white,min=4.5){
 let v=x;for(let i=0;i<24&&contrast(v,b)<min;i++)v=shared.mix(v,contrast(white,b)>contrast('#000000',b)?white:'#111111',.13);return v
}
function styles4(base){
 const o=styleBook(base);
 const list=artPalettes.filter(p=>!p.dark);
 list.push({id:'science',text:'#172D3F',subtext:'#475A6B',line:'#C1D0D8',series:[2,4,6,5].map(i=>scientific[i])});
 for(const p of list){
  const m={[ink]:p.text,[slate]:legible(p.subtext),[rule]:p.line};
  hues.slice(0,4).forEach((c,i)=>{m[c]=legible(p.series[i]);m[tints[i]]=shared.mix(p.series[i],white,.88)});
  o['art-'+p.id]=m
 }
 for(const [name,p] of Object.entries(o)){
  for(const [j,c] of Object.values(R4).entries())p[c]=name==='mono'?['#1D3552','#555664','#394B49','#893A25','#862A49'][j]:c
 }
 return o
}
function block3(v){
 const a=top4(v),parts=v.figure.parts;
 const p=(x,y,z)=>{const [u,r]=isoPoint(x,y,z);return [313+u*.93,330+r*.64]};
 let heights=parts.map(it=>it.value*2.15),z=0;
 const cards=[];
 for(let i=0;i<parts.length;i++){
  const lo=z,hi=z+heights[i],c=hues[i%4],q=(x,y,h)=>p(x,y,h);
  const A=q(-126,-100,hi),B=q(126,-100,hi),C=q(126,100,hi),D=q(-126,100,hi);
  a.push(path4([D,C,q(126,100,lo),q(-126,100,lo)],shared.shade(c,-17)),path4([C,B,q(126,-100,lo),q(126,100,lo)],c),path4([A,B,C,D],shared.shade(c,29)));
  z=hi+11;
  const y=365-i*103,item=parts[i];
  cards.push(glyph(item.icon||'database',604,y-30,38,c),tx(670,y-11,item.name,22,ink,true,'start',169),tx(961,y-11,item.value+'%',27,c,true,'end',112),tx(670,y+16,item.detail,17,slate,false,'start',289));
  if(i)cards.push(ruleLine(610,y+47,958,y+47,rule,1))
 }
 a.push(...cards);return end4(a,v.figure.tip)
}
function landscape(v,sc,st){
 const a=top4(v,'How far does one gradient step take you?');
 const eta=(st.frame??sc.start)+1,k=eta*.05,w=.8-k*2,J=x=>1.25*x*x;
 // A constant-depth extrusion of the 1D curve J(w), not a second fitted parameter.
 const point=(x,d)=>[296+x*161+d*85,343-d*34-J(x)*78];
 for(let j=5;j>0;j--)for(let i=0;i<28;i++){
  const x=(i-14)/10,u=x+.1,lo=j/5,hi=lo-.2;
  const tone=shared.mix('#1675A2','#ADDED0',1-Math.min(1,Math.abs(x+.05)/1.22));
  a.push(path4([point(x,lo),point(u,lo),point(u,hi),point(x,hi)],tone,'#EDF5F4',.74))
 }
 const xy=Array.from({length:71},(_,i)=>point((i-35)*.04,0));a.push(curve('M'+xy.map(p=>p.join(' ')).join(' L'),'none',ink,3));
 const [x0,y0]=point(.8,0),[x1,y1]=point(w,0),c=J(w)<.8-1e-8?R4.output:R4.error;
 a.push(orb(x0,y0,9,9,ink,white,3),ruleLine(x0+6,y0+4,x0+72,y0+26,ink,1.2),mid4(x0+94,y0+33,'Start',17,ink));
 const pts=Array.from({length:14},(_,i)=>point(.8+(w-.8)*i/13,0));
 a.push(curve('M'+pts.map(p=>p.join(' ')).join(' L'),'none',c,4),orb(x1,y1,10,10,c,white,2.4),orb(x1-2.3,y1-3,2.5,2.5,white));
 a.push(mid4(x1,y1+35,'w′ = '+(+w.toFixed(2)),18,c),mid4(310,124,'J(w) = 1.25w²',19,ink));
 a.push(tx(655,149,'Start at w = 0.8',22,ink,true),tx(655,189,'Gradient g = 2',20,slate),tx(655,227,'Learning rate η = '+(+k.toFixed(2)),19,slate),ruleLine(655,253,953,253),tx(655,296,'w′ = w − ηg',24,ink,true),tx(655,348,'J(w′) = '+(+J(w).toFixed(5)),30,c,true),tx(655,382,J(w)<.8-1e-8?'Cost falls':J(w)>.8000001?'Cost rises':'Cost unchanged',20,c,true));
 return end4(a,'The dot marks the new weight. Depth repeats the same cost curve for a single parameter.')
}
function handTheme(arr){
 const out=[],ops={seed:1024,bowing:1.05,roughness:1.08,maxRandomnessOffset:1.6,preserveVertices:true};
 function segment(x,y,X,Y,c,w){
  if(Math.hypot(X-x,Y-y)<3)return;
  const d=sketchPen.line(x,y,X,Y,ops).map(el=>(el.op==='move'?'M':'C')+el.data.map(round).join(' ')).join(' ');
  out.push(curve(d,'none',c,Math.max(.9,w*.7)))
 }
 const markers=Object.values(sketchPen.colors);
 for(const [j,orig] of arr.entries()){
  const o={...orig},i=tints.indexOf(o.fill);if(i>=0)o.fill=markers[[2,1,0,3][i]];
  if(j===0)o.fill='#FFFCF4';
  const {x,y,w,h}=o;
  if(o.type==='line'&&!o.dash){segment(x,o.reverse?y+h:y,x+w,o.reverse?y:y+h,o.stroke,o.sw);continue}
  if(o.type==='rect'&&j&&w>36&&h>26&&!o.socket){
   out.push({...o,stroke:'none'});const c=col(o.stroke,slate);
   segment(x,y,x+w,y,c,1.6);segment(x+w,y,x+w,y+h,c,1.6);segment(x+w,y+h,x,y+h,c,1.6);segment(x,y+h,x,y,c,1.6);continue
  }
  if(o.type==='path'&&!o.wire&&o.seg.length===2&&o.seg[1][0]==='L'&&o.fill==='none'){
   const [[,u,r],[,p,q]]=o.seg;segment(x+w*u,y+h*r,x+w*p,y+h*q,o.stroke,o.sw);continue
  }
  out.push(o)
 }
 segment(36,89,206,89,sea,2.7);return out
}
function templateData(v,id){
 const items=layers(v).map((d,i)=>({label:d.title,desc:v.artNotes?.[i]??d.body,date:d.key}));
 if(id==='pyramid-3d')return {layers:items.reverse()};
 if(id==='steps-3d')return {steps:items.map(d=>({label:d.label}))};
 if(id==='cycle-3d')return {nodes:items,center:v.spec.center,centerDesc:'Repeat'};
 if(id==='timeline-3d')return {events:items};
 if(id==='donut-3d')return {totalLabel:'100%',totalDesc:'Dataset',slices:v.figure.parts.map(p=>({label:p.name,value:p.value,desc:p.detail}))};
 return v.templates?.[id]
}
// Normalize CSS4 paint for Office and SVG 1.1 readers. Keep upstream gradients.
function portablePaint(src){
 return src.replace(/<filter\b[^>]*>[\s\S]*?<\/filter>/g,'').replace(/\sfilter="url\(#[^"]+\)"/g,'')
 .replace(/<[\w:-]+\s[^>]*rgba\([^>]+>/g,tag=>{
  for(const name of ['fill','stroke','stop-color']){
   const found=tag.match(new RegExp(' '+name+'="rgba\\(([^)]+)\\)"'));if(!found)continue;
   let [r,g,b,a]=found[1].split(',').map(Number);
   const k=name==='stop-color'?'stop-opacity':name+'-opacity';
   const op=tag.match(new RegExp(' '+k+'="([0-9.]+)"'));
   if(op){a*=Number(op[1]);tag=tag.replace(op[0],'')}
   tag=tag.replace(found[0],' '+name+'="'+shared.rgbToHex(r,g,b)+'" '+k+'="'+round(a)+'"')
  }
  return tag
 })
}


function templateSvg(id,data,p='verdant',w=1000,h=500,plain=false){
 if(!Object.hasOwn(infographics,id))throw Error('Unknown infographic');
 const palette=artPalettes.find(v=>v.id===p)||artPalettes[0];
 const result=infographics[id]({data,palette,w,h,opts:{}});return plain?result:portablePaint(result)
}
function infoObjects(v,id){
 const a=top4(v),data=templateData(v,id);
 const src=templateSvg(id,data,v.artStyle||'verdant',1000,500,true);
 const fills={};for(const m of src.matchAll(/<linearGradient id="([^"]+)"[^>]*>([\s\S]*?)<\/linearGradient>/g)){
  const ls=[...m[2].matchAll(/stop-color="(#[a-fA-F0-9]{6})"/g)];fills[m[1]]=ls.length?shared.mix(ls[0][1],ls.at(-1)[1],.48):slate
 }
 let body=src.split('</defs>')[1].replace(/<rect[^>]*url\(#__bg\)[^>]*\/>/g,'').replace(/<g transform="translate\([^>]+>[\s\S]*?<\/g>/g,'');
 body=body.replace(/url\(#([\w-]+)\)/g,(_,k)=>fills[k]||'none').replace(/rgba\(([\d .]+),\s*([\d .]+),\s*([\d .]+),\s*([\d .]+)\)/g,(_,r,g,b,t)=>shared.mix(white,shared.rgbToHex(+r,+g,+b),+t));
 body=body.replace(/<text ([^>]+)>([\s\S]*?)<\/text>/g,(_,attr,txt)=>{
  const str=txt.replace(/<\/?tspan[^>]*>/g,' ').trim();return str?'<text '+attr+'>'+str+'</text>':''
 });
 const items=readShapes(body).filter(o=>!(o.type==='ellipse'&&(o.w>670||o.x<0||o.y<0||o.x+o.w>1000||o.y+o.h>500))&&!(o.type==='rect'&&o.w===1000));
 if(!items.length)throw Error('No infographic parts');
 const min=Math.min(...items.map(o=>o.y)),max=Math.max(...items.map(o=>o.y+o.h)),f=Math.min(1.08,299/(max-min),932/(Math.max(...items.map(o=>o.x+o.w))-Math.min(...items.map(o=>o.x))));
 const cx=(Math.min(...items.map(o=>o.x))+Math.max(...items.map(o=>o.x+o.w)))/2;
 for(const o of items){
  o.x=(o.x-cx)*f+500;o.y=(o.y-(min+max)/2)*f+254;resize(o,f);
  if(o.type==='text'&&o.fs<14){const center=o.y+o.h/2;retitle(o,o.txt,14);o.y=center-o.h/2}
  a.push(o)
 }
 return end4(a,v.spec.caption)
}
function rankLayouts(v,sc,st,colors,skin){
 const ids=available(v,sc,st);
 return ids.map(id=>{
  try{
   const arr=build(v,sc,st,colors,skin,id),texts=arr.filter(o=>o.type==='text');
   let clips=0,small=0,collisions=0;
   const boxes=texts.map(t=>{const w=estimate(t.txt,t.fs,t.bold)*.944,x=t.x+(t.w-w)*(t.align==='middle'?.5:t.align==='end'?1:0);
    if(x< -1||x+w>1001||t.y<0||t.y+t.h>481)clips++;if(t.fs<12)small++;
    return [x,t.y+t.fs*.22,x+w,t.y+t.fs*1.09]});
   boxes.forEach(([x,y,u,r],j)=>{for(const [l,t,q,b] of boxes.slice(j+1))if(Math.min(u,q)-Math.max(x,l)>3&&Math.min(r,b)-Math.max(y,t)>3)collisions++});
   const chosen=v.prefer||({nested:'map',shares:'blocks',descent:'valley',timeline:'rail',xor:'circuit',workflow:'cycle-3d',chain:'index',direction:'figure'}[v.figure?.kind]||'figure');
   const value=70+(id===chosen?23:0)+(sc?.frames.length>1&&live(id)?5:0)+(id==='figure'?3:0)-clips*40-collisions*23-small*5;
   return {id,value,clips,small,collisions}
  }catch(e){return {id,value:-999,error:e.message}}
 }).sort((a,b)=>b.value-a.value)
}
