// One lesson model for HTML, DrawingML and standalone visual exports.
// The geometry comes from the bundled mindmap, infographic and iso projection helpers.
const mapLayouts=['map','down','horizontal'];
const infoLayouts=['cycle-3d','steps-3d','pyramid-3d','timeline-3d','donut-3d','blocks','loop','valley'];
function family41(id){
 return ['together','live-map'].includes(id)?'together':mapLayouts.includes(id)?'mind':infoLayouts.includes(id)?'infographic':'diagram'
}
function arabic41(v,id,short=false){
 return v.guidance?.[family41(id)]?.trim()||((short&&v.slideAr)||v.ar)
}
const stemName=s=>s.replace(/^\s*\d+[.)]?\s+/,'').trim();
const shortEnough=(s,w)=>estimate(s,1,true)*13<=w;
function mixKind(v,st={}){
 if(v.spec.type==='graph'||v.combine===false)return '';
 const t=treeFor(v,st),kids1=kids(t),n=kids1.length;
 if(!n||depth(t)>3||!shortEnough(t.label,212))return '';
 if(v.spec.type==='cycle'&&n===4&&v.spec.steps?.length===4&&
   kids1.every((c,i)=>shortEnough(stemName(c.label),102)&&kids(c).length<=2&&kids(c).every(x=>shortEnough(x.label,146))&&
   (stemName(c.label).toLowerCase()===v.spec.steps[i].label.toLowerCase()||c.stage===i+1))&&kids1.some(c=>kids(c).length)){
   return 'wheel'
 }
 if(v.figure?.kind==='shares'&&v.figure.unit==='%'&&n===3&&v.figure.parts?.length===3&&
    Math.abs(v.figure.parts.reduce((s,q)=>s+q.value,0)-100)<.01&&
    kids1.every((c,i)=>shortEnough(c.label,180)&&kids(c).length<=3&&kids(c).every(x=>shortEnough(x.label,205))&&
     (c.stage===i+1||c.label.toLowerCase().includes(v.figure.parts[i].name.toLowerCase()))&&
     (c.label.match(/[\d.]+(?=%)/g)||[]).every(q=>+q===v.figure.parts[i].value))&&kids1.some(c=>kids(c).length))return 'stack';
 if(['neuron','width','sigmoid','loss'].includes(v.figure?.kind)&&n>=2&&n<=3&&leaves(t)<=6&&
  kids1.every(c=>shortEnough(c.label,132)&&kids(c).length<=3&&kids(c).every(o=>shortEnough(o.label,173)))&&kids1.some(c=>kids(c).length))return 'live';
 if(v.spec.type==='flow'&&v.spec.steps.length>=2&&v.spec.steps.length<=4&&n>=2&&n<=3&&leaves(t)<=6&&
   v.spec.steps.every(s=>shortEnough(s.label,398/v.spec.steps.length))&&
   kids1.every(c=>shortEnough(c.label,131)&&kids(c).length<=3&&kids(c).every(x=>shortEnough(x.label,164)))&&
   kids1.some(c=>kids(c).length))return 'stairs';
 return ''
}
function blend41(v,st,frame){
 const kind=mixKind(v,st),tree=treeFor(v,st),list=kids(tree),a=top4(v),edges=[],nodes=[];
 if(!kind)throw Error('Use a full map for this branch structure.');
 const ids=origMind.buildLayout(originalTree(tree)).nodes.filter(x=>x.depth===1).map(x=>x.bi);
 
 
 function tab(id,x,y,w,h,txt,c,solid=false,sz=17){
  const b=box(x-w/2,y-h/2,w,h,solid?c:shared.mix(c,white,.925),Math.min(10,h/3),solid?'none':shared.mix(c,white,.705),1);
  const size=Math.min(sz,(w-14)/Math.max(1,estimate(txt,1,true)));
  const text=mid4(x,y+size*.34,txt,size,solid?white:ink,true,w-14);
  b.branch=text.branch=id;nodes.push(b,text);return b
 }
 function join(p,q,c){
  const sx=p.x+p.w/2,sy=p.y+p.h/2,ex=q.x+q.w/2,ey=q.y+q.h/2;
  const x=sx+Math.sign(ex-sx)*p.w/2,u=ex-Math.sign(ex-sx)*q.w/2,m=(x+u)/2;
  const line=curve('M'+[x,sy]+' C'+[m,sy,m,ey,u,ey],'none',c,2.25);
  line.branchLink={from:p.branch,to:q.branch,vert:false};edges.push(line)
 }
 function connect(x,y,q,c){
  const end=q.x+(x>q.x+q.w/2?q.w:0),ey=q.y+q.h/2,m=x+(end-x)*.5;
  const trace=curve('M'+[x,y]+' C'+[m,y,m,ey,end,ey],'none',c,2.4);
  trace.blendLink={x,y,to:q.branch};edges.push(trace)
 }
 function branches(j,p,x,y,w,gap,c){
  const cset=kids(list[j]);cset.forEach((z,k)=>{
   const b=tab('0.'+j+'.'+k,x,y+(k-(cset.length-1)/2)*gap,w,Math.min(39,gap-5),z.label,c,false,17);
   join(p,b,c)
  })
 }
 function compactTree(){
  const tones=[sea,bl,vio,orange];
  const root=tab('0',261,132,220,45,tree.label,ink,true,21);
  const total=leaves(tree),dy=Math.min(46,205/total);
  let offset=0;
  for(const i of ids){
   const child=list[i],h=leaves(child),y=292+dy*(offset+(h-total)/2),c=tones[i];
   const b=tab('0.'+i,132,y,156,44,child.label+(child.collapsed?' +':''),c,true,18);
   const end={x:b.x,y},east=20+10*(ids.length-i-1);
   const line=curve('M'+[root.x,132]+' L'+[east+8,132]+' Q'+[east,132,east,140]+' L'+[east,y-8]+' Q'+[east,y,east+8,y]+' L'+[end.x,end.y],'none',c,2.3);
   line.branchLink={from:'0',to:b.branch,vert:false};edges.push(line);
   branches(i,b,360,y,205,dy,c);offset+=h
  }
 }
 if(kind==='wheel'){
  // Retain the four sectors, raised edges and number disks of the upstream cycle.
  const raw=infoObjects(v,'cycle-3d').slice(5),center=raw.find(o=>o.type==='ellipse'&&o.w>100);
  if(!center)throw Error('The cycle center is missing.');
  const cx=center.x+center.w/2,cy=center.y+center.h/2;
  const parts=raw.slice(0,raw.indexOf(center));
  const colors=[sea,bl,vio,orange];
  for(const j of ids){
   const c=colors[j],d=j<2?1:-1,bot=j===1||j===2,side=bot?1:-1;
   const group=parts.slice(j*5,j*5+5);
   if(group.length!==5||group[4].txt!==String(j+1))throw Error('Cycle order changed.');
   for(const [k,o] of group.entries()){
    o.x=500+(o.x-cx)*.93;o.y=255+(o.y-cy)*.93;resize(o,.93);
    if(k===0)o.fill=shared.shade(c,-22);if(k===1)o.fill=c;
    if(k===2)o.fill=shared.shade(c,-22);
    if(k===4){o.fill=c;retitle(o,o.txt,16,true);o.y-=1}
    a.push(o)
   }
   const cy1=255+side*87;
   const item=list[j],q=tab('0.'+j,500+d*216,cy1,118,47,stemName(item.label)+(item.collapsed?' +':''),c,true,19);
   connect(500+d*104,cy1,q,c);
   branches(j,q,500+d*394,cy1,162,51,c);
  }
  a.push(glyph('repeat',484,204,32,sea),mid4(500,268,tree.label,20,ink,true,147));
  if(v.spec.center&&tree.label.toLowerCase()!==v.spec.center.toLowerCase())a.push(mid4(500,292,v.spec.center,15,slate,false,129))
 }else if(kind==='stack'){
  // Use the original isometric slabs. Each connector originates on its own layer.
  const flat=block3(v).slice(5,14);
  for(const o of flat){o.x-=95;a.push(o)}
  for(const i of ids){
   const c=hues[i],q=v.figure.parts[i],child=list[i],y=258+(1-i)*102;
   const title=child.label.replace(/\s*[\d.]+\s*%\s*$/,'').trim();
   const b=tab('0.'+i,585,y,208,53,title+(child.collapsed?' +':''),c,true,20);
   const name=nodes.pop();name.x=497;name.w=111;name.align='start';
   retitle(name,name.txt,Math.min(19,112/Math.max(estimate(name.txt,1,true),1)),true);name.y=y-name.fs*.60;
   const pct=mid4(649,y+7,q.value+'%',22,white,true,61);
   const divider=ruleLine(612,y-14,612,y+14,shared.mix(c,white,.46),1.3);
   pct.branch=divider.branch=b.branch;nodes.push(name,pct,divider);
   const face=flat[3*i+1],xx=face.x+face.w*.86;
   const yy=face.y+(face.h-51.2)/2+51.2*.14;
   connect(xx,yy,b,c);
   edges.push(orb(xx,yy,4.5,4.5,c,white,1.75));
   
   branches(i,b,853,y,214,33,c)
  }
 }else if(kind==='live'){
  // Crop only the chart region of the same calculated frame. Keep its live value
  // and formula as text so redraw, export and editing use exactly the same data.
  const all=readShapes(frame.svg).slice(5),type=v.figure.kind;
  const plot=all.filter(o=>o.y<422&&o.x+o.w<=648&&o.x<645);
  if(!plot.length)throw Error('Frame lacks its expected chart area.');
  const words=all.filter(o=>o.type==='text'&&o.x>=605&&o.y<421).map(o=>o.txt);
  const l=Math.min(...plot.map(o=>o.x)),r=Math.max(...plot.map(o=>o.x+o.w));
  const f=Math.min(.89,452/(r-l)),X=744-(l+r)*.5*f,Y=285-264*f;
  for(const p of plot){
   p.x=X+p.x*f;p.y=Y+p.y*f;resize(p,f);
   if(p.type==='text'&&p.fs<14)retitle(p,p.txt,14,p.bold);
   a.push(p)
  }
  const header=type==='loss'?'J = ('+words[1]+') / 3 '+words[3]:
    type==='width'?'h = '+words[1].split(' ')[0]+'    ·    '+words[3]+'    ·    '+words[4]:
    type==='neuron'?words[0]+'     →     '+words[2]:words[0]+'     →     P(y = 1) = '+words[2];
  if(!header||header.includes('undefined'))throw Error('Incomplete chart readout');
  a.push(mid4(744,133,header,22,sea,true,448));
  compactTree();
 }else{

  // A compact mind map of the reasoning and a data-derived staircase for order.
  const levels=infoObjects(v,'steps-3d').slice(5).filter(o=>o.type==='path');
  const n=v.spec.steps.length;
  if(levels.length!==3*n)throw Error('Unexpected step geometry.');
  const minX=Math.min(...levels.map(l=>l.x)),maxX=Math.max(...levels.map(l=>l.x+l.w));
  const minY=Math.min(...levels.map(l=>l.y)),maxY=Math.max(...levels.map(l=>l.y+l.h));
  const xScale=440/(maxX-minX),yScale=187/(maxY-minY),base=397;
  const tones=[sea,bl,vio,orange];
  for(let j=0;j<n;j++){
   const c=tones[j],pieces=levels.slice(j*3,j*3+3);
   for(const [k,o] of pieces.entries()){
    o.x=526+(o.x-minX)*xScale;o.y=base-(maxY-o.y)*yScale;o.w*=xScale;o.h*=yScale;
    o.fill=k===0?shared.shade(c,24):k===1?shared.shade(c,-19):c;a.push(o)
   }
   const top=pieces[0],x=top.x+top.w/2,y=top.y;
   const lab=v.spec.steps[j].label;
   a.push(mid4(x,y-19,lab,21,ink,true,427/n-5));
   const face=pieces[2],x1=face.x+face.w/2;
   a.push(mid4(x1,face.y+Math.min(face.h/2,21)+6,String(j+1),18,white,true,76))
  }
  compactTree();
  if(v.stepTitle)a.push(mid4(747,125,v.stepTitle,18,slate,true,425))
 }
 return end4(a.concat(edges,nodes),v.mixNote||v.spec.caption)
}
function rerouteBlend(arr,touched){
 const map=new Map(arr.filter(o=>o.branch&&o.type==='rect').map(o=>[o.branch,o]));
 const only=touched?new Set(touched.map(o=>o.branch).filter(Boolean)):null;
 for(const o of arr){
  if(!o.blendLink)continue;
  const {x,y,to}=o.blendLink,b=map.get(to);if(!b||(only&&!only.has(to)))continue;
  const end=b.x+(x>b.x+b.w/2?b.w:0),ey=b.y+b.h/2,m=(x+end)/2;
  Object.assign(o,curve('M'+[x,y]+' C'+[m,y,m,ey,end,ey],'none',o.stroke,o.sw))
 }
}
function teachingOptions(v,sc,st={}){
 const ids=available(v,sc,st),candidate=(...opts)=>opts.find(n=>ids.includes(n));
 const mind=candidate(mapLayouts.includes(v.mapDirection)?v.mapDirection:null,'map','horizontal','down');
 const infographic=candidate(infoLayouts.includes(v.infoLayout)?v.infoLayout:null,'pyramid-3d','donut-3d','cycle-3d','timeline-3d','steps-3d','valley','blocks');
 return {mind,infographic,together:candidate('together','live-map'),diagram:candidate('circuit','figure','index')}
}
// The scorer protects original measurements and connections. Consecutive comparable
// choices get a small variety bonus only when a different form also fits the data.
function select41(v,sc,st,colors,skin,mode='auto',previous=''){
 const candidates=rankLayouts(v,sc,st,colors,skin).filter(s=>!s.error);
 if(!candidates.length)throw Error('No usable representation of '+v.label);
 const safe=id=>id&&candidates.some(o=>o.id===id&&!o.clips&&!o.collisions&&!o.small);
 const o=teachingOptions(v,sc,st),kind=v.figure?.kind,shape=mixKind(v,st);
 const request=v.explainAs||mode;
 if(request==='original')return candidates[0].id;
 if(Object.hasOwn(o,request)&&safe(o[request]))return o[request];
 if(v.spec.type==='graph')return o.diagram||candidates[0].id;
 const liveMath=sc?.frames?.length>1&&!['workflow','chain','timeline','nested','shares'].includes(kind);
 if(shape==='live'&&safe('live-map')&&previous!=='live-map'&&v.prefer!=='figure')return 'live-map';
 if(liveMath&&safe(v.prefer)&&live(v.prefer))return v.prefer;
 if(liveMath&&safe('figure'))return 'figure';
 const fit = shape==='wheel'||shape==='stack'||(shape==='stairs'&&(kind==='chain'||v.stepTitle));
 const type=v.spec.type;
 const preferred=fit?['together','infographic','mind']:
   type==='cycle'||type==='timeline'||kind==='nested'?['infographic','mind']:
   type==='compare'||type==='layers'?['mind','infographic']:type==='flow'&&!sc?['infographic','mind']:['diagram'];
 if(['convex','truth'].includes(kind))preferred.unshift('mind');
 if(sc&&kind&&!['workflow','shares','nested','chain','timeline','convex','truth'].includes(kind))return candidates[0].id;
 let eligible=[...new Set(preferred)].map(g=>o[g]).filter(safe);
 if(eligible.length>1&&eligible[0]===previous)eligible.push(eligible.shift());
 if(eligible.length===1&&eligible[0]===previous&&mapLayouts.includes(previous)){
  const choice=mapLayouts.find(id=>id!==previous&&safe(id));if(choice)return choice
 }
 return eligible[0]||candidates[0].id
}
function planLesson(input,scenes,colors){
 let last='';
 for(const [i,v] of input.views.entries()){
  const st=input.state?.[i]||{},scene=scenes[i];
  if(!v.layout&&(scene||layers(v).length<=6||v.spec.type==='graph')){
   v.layout=select41(v,scene,st,colors,input.skin||'sea',input.explainAs||'auto',last);
  }
  last=st.layout||v.layout||''
 }
}

