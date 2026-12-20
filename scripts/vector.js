// The editor stores plain geometry rather than document HTML. Record, undo and redo
// are inserted verbatim from rossyao2022/editable-html-slides by runtime.mjs.
function historyFor(snapshot,apply,change){
 let hist=[],hi=-1;
 const MAX_HISTORY=64,toast=()=>{},persist=()=>{},updateUndoBtns=()=>change(hi>0,hi<hist.length-1);
 function restore(s){apply(JSON.parse(s));updateUndoBtns()}
 /*GITHUB_HISTORY*/
 record(); return {record,undo,redo}
}
const clean=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,' ');
const esc=s=>clean(s).replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const unesc=s=>s.replace(/&(amp|lt|gt|quot|apos);/g,(m,c)=>({lt:'<',gt:'>',amp:'&',quot:'"',apos:"'"})[c]);
const col=(s,f='none')=>/^#[a-f0-9]{6}$/i.test(s)?s:f,lim=(a,l,h)=>Math.min(h,Math.max(l,a));
const round=n=>Math.round(n*1000)/1000;
const isAR=s=>/[\u0600-\u06ff]/.test(s);
const ink='#142942',sea='#00766C',pale='#E0F4EF',white='#FFFFFF',slate='#465D71',rule='#D5E0EA',bl='#2558BC',vio='#7144A0',orange='#BC441C';
const hues=[sea,bl,vio,orange,sea,bl],tints=[pale,'#E7F0FF','#F1EAFB','#FCEADD',pale,'#E7F0FF'];
// Port of the DrawingML text width and anchor rules from JamieJustTang/svg2pptx-skill.
// Metrics for Latin capitals, punctuation, digits and math are refined for Arial.
function estimate(s,fs,bold){return [...clean(s)].reduce((w,c)=>w+(/[\u3000-\u9fff]/.test(c)?1:/[MW@%→]/.test(c)?.94:/[mwOQ]/.test(c)?.78:/[ iIlj!|,:.'’]/.test(c)?.283:/[rft()[\]1]/.test(c)&&c!=='1'?.36:/[A-Z]/.test(c)?.693:/[₀-₉]/.test(c)?.35:isAR(c)?.637:.552),0)*fs*(bold?1.05:1)}
const make={
 text(x,y,txt,fs=18,fill=ink,bold=false,align='start',max=982){
  txt=clean(txt);fs=Math.min(fs,max/Math.max(.1,estimate(txt,1,bold)));
  const w=Math.min(998,Math.max(5,estimate(txt,fs,bold)*1.05+fs*.20)),h=fs*1.24;
  return {type:'text',x:x-(align==='middle'?w/2:align==='end'?w:0),y:y-.94*fs,w,h,txt,fs,fill,bold,align}
 },
 rect:(x,y,w,h,fill,r=0,stroke='none',sw=1)=>({type:'rect',x,y,w,h,fill,r,stroke,sw}),
 ellipse:(cx,cy,rx,ry,fill,stroke='none',sw=1)=>({type:'ellipse',x:cx-rx,y:cy-ry,w:rx*2,h:ry*2,fill,stroke,sw}),
 line:(x,y,a,b,stroke=rule,sw=2,dash=false)=>({type:'line',x:Math.min(x,a),y:Math.min(y,b),w:Math.abs(a-x),h:Math.abs(b-y),reverse:(a<x)!==(b<y),fill:'none',stroke,sw,dash}),
 icon:(name,x,y,w,stroke=sea)=>({type:'icon',name,x,y,w,h:w,stroke,sw:1.85*w/24,fill:'none'}),
 path(d,fill,stroke='none',sw=1){
  const p=SvgPath(d).abs().unshort().unarc();if(p.err)throw Error(p.err);
  let xs=[],ys=[];p.iterate(([k,t],i,x,y)=>{if(k==='H')return [['L',t,y]];if(k==='V')return [['L',x,t]]});
  for(const [op,...v] of p.segments){if(!'MLQCZ'.includes(op.toUpperCase()))throw Error('Unsupported path command '+op);
   for(let j=0;j<v.length;j+=2){xs.push(v[j]);ys.push(v[j+1])}}
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
  const seg=p.segments.map(([k,...p])=>[k.toUpperCase(),...p.map((v,j)=>j%2?(v-y)/(h||1):(v-x)/(w||1))]);
  return {type:'path',x,y,w,h,seg,fill,stroke,sw}
 }
};
const attrs=s=>Object.fromEntries([...s.matchAll(/([:\w-]+)="([^"]*)"/g)].map(m=>[m[1],unesc(m[2])]));
const iconByBody=new Map(Object.entries(icons).map(([k,s])=>[s.replace(/\s/g,''),k]));
// Read only markup emitted by studio.mjs or by the pinned Lucide subset.
function readShapes(raw){
 const items=[]; const s=raw.replace(/<g transform="translate\(([-0-9.]+) ([-0-9.]+)\) scale\(([0-9.]+)\)"([^>]*)>([\s\S]*?)<\/g>/g,(_,x,y,z,attr,body)=>{
  const name=iconByBody.get(body.replaceAll(attrs(attr).stroke,'currentColor').replace(/\s/g,''));if(!name)throw Error('Unknown icon group');
  return '<glyph x="'+x+'" y="'+y+'" name="'+name+'" w="'+Number(z)*24+'" stroke="'+col(attrs(attr).stroke,ink)+'"/>'});
 for(const m of s.matchAll(/<(rect|circle|ellipse|line|polygon|polyline|path|text|glyph)\b([^>]*)>([^<]*)/g)){
  const [,t,a,txt]=m,b=attrs(a),x=+(b.x||0),y=+(b.y||0),fill=col(b.fill),stroke=col(b.stroke),sw=Number(b['stroke-width']??1);
  let o;
  switch(t){
  case 'glyph':o=make.icon(b.name,x,y,+b.w,stroke);break;
  case 'text':o=make.text(x,y,unesc(txt),+b['font-size'],col(fill,ink),+b['font-weight']>=600,b['text-anchor']||'start');break;
  case 'rect':o=make.rect(x,y,+b.width,+b.height,fill,+b.rx||0,stroke,sw);break;
  case 'ellipse':case 'circle':o=make.ellipse(+b.cx,+b.cy,+(b.r||b.rx),+(b.r||b.ry),fill,stroke,sw);break;
  case 'line':o=make.line(+b.x1,+b.y1,+b.x2,+b.y2,stroke,sw,!!b['stroke-dasharray']);break;
  default:o=make.path(t==='path'?b.d:'M'+b.points+(t==='polygon'?' Z':''),fill,stroke,sw)
  }
  if(![o.x,o.y,o.w,o.h].every(Number.isFinite))throw Error('Invalid geometry in '+t);items.push(o)
 }
 return items
}
function shift(o,dx,dy){o.x+=dx;o.y+=dy;return o}
function resize(o,f){o.w*=f;o.h*=f;for(const k of ['fs','sw','r'])if(o[k])o[k]*=f;return o}
function constrain(o){
 if(o.w>998||o.h>478)resize(o,Math.min(998/o.w,478/o.h));
 o.x=lim(o.x,1,999-o.w);o.y=lim(o.y,1,479-o.h);return o
}
function retitle(o,s,fs=o.fs,b=o.bold){
 const anchor=o.align==='end'?1:o.align==='middle'?.5:0;
 const obj=make.text(o.x+o.w*anchor,o.y+o.fs*.94,s,lim(fs,9,100),o.fill,b,o.align);
 Object.assign(o,obj);return constrain(o)
}
function draw(o,hit=false){
 const {type:t,x,y,w,h}=o,fill=col(o.fill),stroke=col(o.stroke),sw=+o.sw||0;
 const paint=' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+round(sw)+'" stroke-linecap="round" stroke-linejoin="round"'+(o.dash?' stroke-dasharray="5 5"':'');
 const rect='x="'+round(x)+'" y="'+round(y)+'" width="'+round(w)+'" height="'+round(h)+'"';let result;
 if(t==='text'){
  const rtl=isAR(o.txt),align=['middle','end','start'].includes(o.align)?o.align:'start',a=rtl?(align==='middle'?'middle':align==='start'?'end':'start'):align;
  result='<text '+(rtl?'font-family="Cairo" ':'')+'x="'+round(x+(align==='middle'?w/2:align==='end'?w:0))+'" y="'+round(y+o.fs*.94)+'" text-anchor="'+a+'" direction="'+(rtl?'rtl':'ltr')+'" font-weight="'+(o.bold?700:400)+'" font-size="'+round(o.fs)+'" fill="'+col(o.fill,ink)+'">'+esc(o.txt)+'</text>'
 }else if(t==='rect')result='<rect '+rect+' rx="'+round(+o.r||0)+'"'+paint+'/>';
 else if(t==='ellipse')result='<ellipse cx="'+round(x+w/2)+'" cy="'+round(y+h/2)+'" rx="'+round(w/2)+'" ry="'+round(h/2)+'"'+paint+'/>';
 else if(t==='line')result='<line x1="'+round(x)+'" y1="'+round(o.reverse?y+h:y)+'" x2="'+round(x+w)+'" y2="'+round(o.reverse?y:y+h)+'"'+paint+'/>';
 else if(t==='path')result='<path d="'+o.seg.map(([k,...v])=>/^[MLQCZ]$/.test(k)?k+v.map((n,j)=>round(j%2?y+n*h:x+n*w)).join(' '):'').join(' ')+'"'+paint+'/>';
 else if(t==='icon'&&Object.hasOwn(icons,o.name))result='<g transform="translate('+round(x)+' '+round(y)+') scale('+round(w/24)+' '+round(h/24)+')"'+paint.replace('stroke-width="'+round(sw)+'"','stroke-width="'+round(sw*24/w)+'"')+'>'+icons[o.name].replaceAll('currentColor',stroke)+'</g>';
 else throw Error('Unsupported layer');
 if(hit&&(t==='line'||t==='path'))return result+result.replace('stroke="'+stroke+'"','stroke="transparent"').replace('stroke-width="'+round(sw)+'"','stroke-width="'+Math.max(10,sw)+'"');
 return result
}
const svg=(arr,title)=>'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="480" viewBox="0 0 1000 480" role="img" font-family="Arial, Liberation Sans, DejaVu Sans, sans-serif"><title>'+esc(title)+'</title>'+(arr.some(o=>o.txt&&isAR(o.txt))?'<style>'+fontCSS+'</style>':'')+arr.map(o=>draw(o)).join('')+'</svg>';
function styleBook(base){
 const out={...base};
 for(const [name,preset] of Object.entries(PRESETS)){
  const p={...BASE,...preset},a=name==='gold'?'895900':name==='sky'?'1063AD':name==='coral'?'B53423':p.accent;
  out[name]={[sea]:'#'+a,[pale]:'#'+p.callout,[ink]:'#'+p.ink,[slate]:'#'+p.muted,[rule]:'#'+p.rule,'#F1F5F9':'#'+p.panel};
  if(name==='mono')Object.assign(out[name],{[bl]:'#484848',[vio]:'#646464',[orange]:'#333333','#E7F0FF':'#EEEEEE','#F1EAFB':'#F7F7F7','#FCEADD':'#EAEAEA'})
 }
 return out
}
