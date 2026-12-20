// Original tree model, link boundaries and portable Markdown use 0x-man/mindmap-skill.
// The local renderer redistributes lanes using visible leaf counts on every edit.
const R4={input:'#2359B8',hidden:'#7540AC',output:'#007363',gradient:'#B0440F',error:'#AF2349'};
const {text:tx,rect:box,ellipse:orb,line:ruleLine,icon:glyph,path:curve}=make;
const mid4=(x,y,t,sz=18,c=ink,b=true,w=890)=>tx(x,y,t,sz,c,b,'middle',w);
const top4=(v,title=v.spec.title)=>[box(0,0,1000,480,white),box(36,26,32,5,sea,2),tx(79,34,v.label.toUpperCase(),16,sea,true,'start',502),tx(964,34,v.spec.kicker||'',16,slate,true,'end',360),tx(35,79,title,32,ink,true,'start',915)];
function end4(a,s){
 if(!s)return a;
 a.push(ruleLine(36,425,964,425,rule,1.4));
 if(estimate(s,1,false)<62)a.push(tx(37,460,s,18,ink,false,'start',925));
 else{let z=16.5;while(wrap(s,919,z).length>2&&z>9)z-=.5;
 const lines=wrap(s,919,z);if(lines.length>2)throw Error('Shorten the concept caption');
 lines.forEach((t,i)=>a.push(tx(37,446+i*20,t,z,ink,false,'start',925)))}
 return a
}
const path4=(pts,fill,stroke='none',sw=1)=>curve('M'+pts.map(p=>p.join(' ')).join(' L')+' Z',fill,stroke,sw);
const head4=(x,y,a,b,color,l=10)=>{const m=Math.hypot(a-x,b-y)||1,dx=(a-x)*l/m,dy=(b-y)*l/m;return path4([[a,b],[a-dx+dy*.48,b-dy-dx*.48],[a-dx-dy*.48,b-dy+dx*.48]],color)};
const copy4=o=>JSON.parse(JSON.stringify(o));
function treeFor(v,st={}){
 if(st.mind||v.mind)return copy4(st.mind||v.mind);
 const all=layers(v);
 return {label:v.label,children:all.map((row,j)=>({label:row.title,children:(v.spec.columns?.[j]?.points||v.spec.layers?.[j]?.items||[row.body]).filter(Boolean).map(label=>({label}))}))}
}
const kids=t=>t.collapsed?[]:(t.children||[]);
const leaves=t=>kids(t).length?kids(t).reduce((tot,n)=>tot+leaves(n),0):1;
const depth=t=>1+Math.max(0,...kids(t).map(depth));
function originalTree(t){
 return {central:t.label,branches:kids(t).map((z,i)=>({group:i,label:z.label,children:kids(z).map(c=>({label:c.label}))}))}
}
function markdown(t){
 if(depth(t)<=3)return origMind.toMarkmap(originalTree(t));
 const out=['# '+t.label];function rec(n,j){out.push('  '.repeat(j)+'- '+n.label.replace(/[\r\n]/g,' '));kids(n).forEach(c=>rec(c,j+1))}
 kids(t).forEach(n=>rec(n,0));return out.join('\n')
}
function atlasFor(book){
 const sections=[...new Set(book.views.map(v=>v.section||book.title))];
 return {label:book.shortTitle||book.title,children:sections.map((s,i)=>({label:s,children:book.views.flatMap((v,j)=>(v.section||book.title)===s?[{label:String(j+1).padStart(2,'0')+'   '+v.label,go:j}]:[])}))}
}
function mindDiagram(v,st,id){
 const t=treeFor(v,st),at=!!v.atlas;
 if(depth(t)>5||leaves(t)>28)throw Error('Collapse a branch or split this map into two topics.');
 const a=top4(v),edges=[],marks=[],root=origMind.buildLayout(originalTree(t));
 const bi=root.nodes.filter(o=>o.depth===1).map(o=>o.bi);
 const stretch=at?361:308,baseY=at?280:257,vert=id==='down',split=id==='map'&&depth(t)<=3&&bi.length>1;
 const tones=[bl,vio,sea,orange,'#9A2D60','#22657E','#68409D','#964610'];
 const node=(o,p,d,i,w,h)=>{
  const {x,y}=p,inked=d===0||d===1,c=d===0?ink:tones[i%tones.length],txt=o.label+(o.collapsed?'  +':'');
  const sz=at?(d===0?21:d===1?16:15):d===0?22:d===1?18:16;
  let lines=wrap(txt,w-16,sz,true);
  if(lines.length>2||h<sz*2.15)lines=[txt];
  let fs=Math.min(sz,(h-3)/(1.07*lines.length));
  if(lines.length===1&&estimate(txt,1,true)*fs>w-12&&h>=30){
   for(let s=fs;s>=12;s-=1){let trial=wrap(txt,w-17,s,true);if(trial.length===2&&s*2<=h){lines=trial;fs=s;break}}
  }
  const layer=box(x-w/2,y-h/2,w,h,inked?c:shared.mix(c,white,.917),Math.min(h/3,10),inked?'none':shared.mix(c,white,.65),1.1);
  const pieces=[layer,...lines.map((l,k)=>mid4(x,y+fs*.335+(k-(lines.length-1)/2)*fs*1.09,l,fs,inked?white:ink,true,w-13))];
  pieces.forEach(ob=>{ob.go=o.go;ob.branch=p.id;marks.push(ob)});
  return {...p,w,h}
 };
 function link(p,b,i){
  let sign=Math.sign((vert?b.y-p.y:b.x-p.x))||1;let x=p.x+(vert?0:sign*p.w*.5),y=p.y+(vert?sign*p.h*.5:0),u=b.x-(vert?0:sign*b.w*.5),r=b.y-(vert?sign*b.h*.5:0),X=(x+u)/2,Y=(y+r)/2;
  const o=curve('M'+[x,y]+' C'+(vert?[x,Y,u,Y]:[X,y,X,r]).join(' ')+' '+[u,r],'none',tones[i%tones.length],at?1.7:2.6);
  o.branchLink={from:p.id,to:b.id,vert};edges.push(o)
 }
 const D=depth(t);
 if(vert){
  const n=leaves(t);if(n>9)throw Error('Choose a horizontal map for more than 9 leaves');
  const step=942/n;
  function rec(o,d,k,i,id,parent){
   let m=leaves(o),p=node(o,{x:29+step*(k+m/2),y:133+(D===1?104:d*245/(D-1)),id},d,i,Math.min(d===0?310:256,m*step-9),Math.min(59,204/D));
   if(parent)link(parent,p,i);kids(o).forEach((z,j)=>{rec(z,d+1,k,d?i:j,id+'.'+j,p);k+=leaves(z)})
  }rec(t,0,0,0,'0',null)
 }else{
  const w0=split?158:Math.min(219,912/D-16),p0=node(t,{x:split?500:42+w0/2,y:baseY,id:'0'},0,0,w0,at?96:78);
  const sides=[[],[]];let tot=0;
  bi.forEach((i,k)=>{let j=split&&k&&tot>=Math.floor(leaves(t)/2)?1:0;if(split&&k===bi.length-1)j=1;sides[j].push(i);tot+=leaves(kids(t)[i])});
  for(const [side,arr] of sides.entries()){
   if(!arr.length)continue;
   const n=arr.reduce((sum,i)=>sum+leaves(kids(t)[i]),0);
   if(n>14)throw Error('Split the mind map or collapse an expanded topic.');
   const dy=Math.min(stretch/n,99),dir=split?(side?1:-1):1,dx=(split?395:916-w0)/Math.max(1,D-1),width=dx-(at?23:31);
   const rec=(o,p,d,k,i,id)=>{
    const m=leaves(o),X=p0.x+dir*(w0/2+dx*(d-.5)),Y=baseY+dy*(k+(m-n)/2);
    const q=node(o,{x:X,y:Y,id},d,i,width,Math.min(d===1?55:48,dy*m-(at?4:6)));
    link(p,q,i);kids(o).forEach((z,j)=>{rec(z,q,d+1,k,i,id+'.'+j);k+=leaves(z)})
   };
   let k=0;for(const i of arr){const z=kids(t)[i];rec(z,p0,1,k,i,'0.'+i);k+=leaves(z)}
  }
 }
 a.push(...edges,...marks);return at?a:end4(a,v.mapNote||v.spec.caption)
}
function atlasObjects(book){
 const t=atlasFor(book);return mindDiagram({label:'Course map',atlas:true,mind:t,spec:{title:book.title,kicker:t.children.length+' topics   /   '+book.views.length+' concepts'}},{},'map')
}
function digestGraph(v,sc,st){
 const mask=st.disabledEdges||[],on=v.spec.edges.map((e,i)=>({...e,i})).filter(e=>!mask.includes(e.i));
 const base={nodes:v.spec.nodes,edges:on,note:v.spec.caption};
 if(v.figure?.kind!=='xor')return base;
 const values=(sc.labels[st.frame??sc.start]||'1,1').match(/[01]/g).map(Number);
 const ids=['x1','x2','or','and','y'];
 if(!ids.every(id=>base.nodes.some(n=>n.id===id)))return base;
 const num=x=>String(+x.toFixed(4)).replace('-','−');
 const weights=on.map(e=>{const value=Number(String(e.weight??e.label??1).replaceAll('−','-'));if(!Number.isFinite(value))throw Error('Use numerical weights for XOR.');return {...e,value}});
 const sum=(id)=>weights.filter(e=>e.to===id).reduce((p,e)=>p+val[e.from]*e.value,0);
 const val={x1:values[0],x2:values[1]};val.or=+(sum('or')>=.5);val.and=+(sum('and')>=1.5);
 const z=sum('y')-.5;val.y=+(z>=0);
 const title=mask.length||weights.length!==6?'Ablation':'XOR',notes=['Input  x₁','Input  x₂','h₁  ·  b = −0.5','h₂  ·  b = −1.5','Output  ŷ'];
 return {nodes:ids.map((id,i)=>({id,label:notes[i],detail:i===4?'z = '+num(z)+'  →  '+val[id]:String(val[id]),role:i<2?'input':i<4?'hidden':'output'})),edges:weights.map(e=>({...e,label:e.to==='y'||e.value!==1?(e.value>=0?'+':'')+num(e.value):''})),note:title+'    /    ('+values.join(', ')+')    →    ('+val.or+', '+val.and+')    →    '+val.y+'      ·      Input weights +1 unless marked. Output bias −0.5.',val,z}
}
function wireData(p,b,e,vert){
 const [x,y,u,r]=[p.x+p.w/2,p.y+p.h/2,b.x+b.w/2,b.y+b.h/2];
 const sign=Math.sign(vert?r-y:u-x)||1;
 const s=vert?[x,y+p.h/2*sign]:[x+p.w/2*sign,y],d=vert?[u,r-b.h/2*sign]:[u-b.w/2*sign,r];
 const [dx,dy]=vert?[0,sign]:[sign,0],mx=(s[0]+d[0])/2,my=(s[1]+d[1])/2;
 const c1=vert?[x,my]:[mx,y],c2=vert?[u,my]:[mx,r],end=[d[0]-dx*7,d[1]-dy*7];
 const colr=e.label?.includes('−')?R4.gradient:e.label?R4.output:'#66839E';
 const a=[curve('M'+s+' C'+c1+' '+c2+' '+end,'none',colr,e.label?3.2:2.2),head4(...end,...d,colr,10)];
 if(e.label){
  const X=mx+(vert?26:0),Y=my-(vert?0:11);
  a.push(box(X-23,Y-13,46,26,white,6),mid4(X,Y+6,e.label,17,colr,true,44))
 }
 return a.map((o,j)=>({...o,wire:{from:p.group,to:b.group,e,vert,j}}))
}
function reconnect(arr,touched){
 rerouteBlend(arr,touched);
 const changed=touched?new Set(touched.map(o=>o.group||o.branch).filter(Boolean)):null;
 const groups=new Map(arr.filter(o=>o.socket).map(o=>[o.group,o]));
 const branches=new Map(arr.filter(o=>o.branch&&o.type==='rect').map(o=>[o.branch,o]));
 for(const ob of arr){
  const w=ob.wire||ob.branchLink;if(!w||(changed&&!changed.has(w.from)&&!changed.has(w.to)))continue;
  const m=ob.wire?groups:branches,p=m.get(w.from),b=m.get(w.to);if(!p||!b)continue;
  if(ob.wire){const n=wireData(p,b,w.e,w.vert)[w.j];for(const k of ['x','y','w','h','seg'])if(k in n)ob[k]=n[k]}
  else{const X=p.x+p.w/2,Y=p.y+p.h/2,U=b.x+b.w/2,V=b.y+b.h/2;
   const s=origMind.edgePoint(X,Y,p.w*.5,p.h*.5,U,V),t=origMind.edgePoint(U,V,b.w*.5,b.h*.5,X,Y);
   const x=(s.x+t.x)/2,y=(s.y+t.y)/2;Object.assign(ob,curve('M'+[s.x,s.y]+' C'+(w.vert?[s.x,y,t.x,y,t.x,t.y]:[x,s.y,x,t.y,t.x,t.y]),'none',ob.stroke,ob.sw))}
 }
}
function graphObjects(v,sc,st,id){
 const vert=id==='down'||id==='vertical',g=makeGraph({direction:vert?'TB':'LR'}),a=top4(v,st.disabledEdges?.length?'What changes when a connection is removed?':v.spec.title),model=digestGraph(v,sc,st);
 const {nodes,edges}=model;
 const key=new Map(nodes.map((q,i)=>[q.id,'n'+i]));
 const isX=!!model.val;
 g.setGraph({...g.graph(),nodesep:vert?84:48,ranksep:vert?56:100,marginx:0,marginy:0,align:undefined});g.setDefaultEdgeLabel(()=>({}));
 nodes.forEach(q=>g.setNode(key.get(q.id),{width:vert?213:198,height:vert?61:90}));
 edges.forEach(e=>{if(!key.has(e.from)||!key.has(e.to))throw Error('Missing endpoint');g.setEdge(key.get(e.from),key.get(e.to))});
 dagre.layout(g);
 const W=g.graph().width,H=g.graph().height,sx=896/W,sy=286/H;
 const w=Math.min(vert?242:202,(vert?213:198)*sx),h=Math.min(vert?63:94,(vert?61:90)*sy);
 const marks=[],boxes=new Map();
 for(const [j,q] of nodes.entries()){
  const k=key.get(q.id),p=g.node(k),x=500+(p.x-W/2)*sx,y=254+(p.y-H/2)*sy;
  const tone=R4[q.role]||hues[j%4],base=box(x-w/2,y-h/2,w,h,tone,Math.min(15,h/4));
  base.socket=true;base.group=k;boxes.set(q.id,base);
  const parts=[base,mid4(x,y+(q.detail?-h*.15:6),q.label,Math.min(19,h*.32),white,true,w-13)];
  if(q.detail)parts.push(mid4(x,y+h*.316,q.detail,isX?Math.min(q.id==='y'?22:29,h*.39):16,white,isX,w-16));
  parts.forEach(o=>{o.group=k;marks.push(o)})
 }
 for(const e of edges){
  const p=boxes.get(e.from),b=boxes.get(e.to);
  if(isX){a.push(...wireData(p,b,e,vert));continue}
  const pts=g.edge(key.get(e.from),key.get(e.to)).points.map(t=>[500+(t.x-W/2)*sx,254+(t.y-H/2)*sy]);
  const cap=(r,t)=>{const q=origMind.edgePoint(r.x+r.w/2,r.y+r.h/2,r.w/2,r.h/2,...t);return [q.x,q.y]};
  pts[0]=cap(p,pts[1]);pts[pts.length-1]=cap(b,pts.at(-2));
  const line=curve('M'+pts.map(z=>z.join(' ')).join(' L'),'none',slate,2);line.edge=e.i;a.push(line,head4(...pts.at(-2),...pts.at(-1),slate,9));
  if(e.label)a.push(mid4(...pts[Math.floor(pts.length/2)],e.label,14,ink,true,95))
 }
 a.push(...marks);return end4(a,model.note)
}
