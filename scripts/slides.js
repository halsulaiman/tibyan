// Native export. Retains Rich627's widescreen, no-margin text contract and
// uses the shape/anchor mapping adapted from the pinned DrawingML reference.
const toIn=x=>x/75,hex=(s,f='142942')=>col(s,'#'+f).slice(1);
function nativePoints(o){
 return o.seg.map(([k,...v])=>{
  if(k==='Z')return {close:true};
  const xy=v.map((t,j)=>toIn(t*(j%2?o.h:o.w)));
  const p={x:xy.at(-2),y:xy.at(-1)};
  if(k==='M')p.moveTo=true;
  if(k==='Q'||k==='C'){
   p.curve={type:k==='C'?'cubic':'quadratic',x1:xy[0],y1:xy[1]};
   if(k==='C')Object.assign(p.curve,{x2:xy[2],y2:xy[3]})
  }return p
 })
}
function pptObject(slide,o,label){
 const {x,y,w,h}=o,box={x:toIn(x),y:toIn(y),w:toIn(Math.max(w,.01)),h:toIn(Math.max(h,.01)),objectName:label};
 if(o.type==='text'){
  const ar=isAR(o.txt),a=o.align==='end'?1:o.align==='middle'?.5:0;
  const width=Math.min(997,Math.max(w*1.07,estimate(o.txt,o.fs,o.bold)*1.09+3));
  // Add reversible breathing room without moving the anchor.
  const p=lim(x+a*w,0,1000);
  const ww=Math.min(width,a===1?p:a===.5?2*Math.min(p,1000-p):1000-p);
  const xx=lim(p-a*ww,0,1000-ww);
  slide.addText(clean(o.txt),{...box,x:toIn(xx),w:toIn(Math.max(.1,ww)),y:toIn(Math.max(0,y+o.fs*.015)),h:toIn(o.fs*1.22),
    margin:0,paraSpaceAfter:0,paraSpaceBefore:0,fontFace:ar?'Cairo':'Arial',fontSize:o.fs*.96,bold:!!o.bold,
    align:a===.5?'center':a===1?'right':'left',color:hex(o.fill),valign:'middle',wrap:false,
    lang:ar?'ar-SA':'en-US',rtlMode:ar,breakLine:false,objectName:label+' · '+clean(o.txt).slice(0,45)});
  return
 }
 if(o.type==='icon'){
  const pieces=readShapes(icons[o.name]);
  pieces.forEach((piece,j)=>{const f=w/24;piece.x=x+f*piece.x;piece.y=y+f*piece.y;resize(piece,f);piece.stroke=o.stroke;piece.sw=o.sw;
   pptObject(slide,piece,label+' · '+o.name+' '+(j+1))});return
 }
 const fill=col(o.fill)==='none'?{transparency:100,color:'FFFFFF'}:{color:hex(o.fill)};
 const line=col(o.stroke)==='none'||!o.sw?{type:'none',transparency:100,width:0}:{color:hex(o.stroke),width:o.sw*.96,beginArrowType:undefined,dashType:o.dash?'dash':'solid',cap:'round'};
 const type=o.type==='path'?'custGeom':o.type==='rect'&&o.r>0?'roundRect':o.type;
 const extra=type==='custGeom'?{points:nativePoints(o)}:type==='roundRect'?{rectRadius:toIn(Math.min(w/2,h/2,o.r))}:o.reverse?{flipV:true}:{};
 slide.addShape(type,{...box,fill,line,...extra})
}
function coverSlide(deck,book,ar){
 const slide=deck.addSlide();slide.background={color:'10273E'};
 const {text:T,ellipse:O,line:L,rect:R}=make,teal='#66E0BF',gold='#FFD079',muted='#B7D0E1',bg='#10273E';
 const arr=[R(50,54,38,5,teal),T(50,102,book.source||'TIBYAN',17,muted,true,'start',890)];
 let fs=55,lines=wrap(book.title,535,fs,true);
 while(fs>19&&lines.length>3)lines=wrap(book.title,535,--fs,true);
 lines.forEach((l,j)=>arr.push(T(47,250+(j-(lines.length-1)/2)*fs*1.16,l,fs,white,true,'start',540)));
 if(ar&&book.arTitle)arr.push(T(53,377,book.arTitle,28,teal,true,'start',525));
 const net=book.views.some(v=>v.figure?.kind==='xor');
 if(net){
  const a=[[631,195],[631,350]],b=[[767,175],[767,370]],c=[[907,272.5]];
  for(const p of a)for(const q of b)arr.push(L(...p,...q,'#66899D',2.4));
  for(const [i,p] of b.entries())arr.push(L(...p,...c[0],i?gold:teal,3.5));
  for(const [i,cells] of [a,b,c].entries())cells.forEach(([x,y],j)=>{
   const tone=['#84BAFF','#C7A7FF',teal][i];arr.push(O(x,y,33,33,i===2?tone:bg,tone,2.5),T(x,y+8,['x','h','ŷ'][i]+(i===2?'':j?'₂':'₁'),26,i===2?bg:tone,true,'middle'))});
  arr.push(T(771,443,'XOR   /   2 inputs, 2 hidden units, 1 output',14,muted,false,'middle',370))
 }else{
  const count=book.views.length;
  arr.push(T(776,307,String(count).padStart(2,'0'),129,teal,true,'middle'),T(776,375,count===1?'CONCEPT':'CONCEPTS',19,muted,true,'middle'))
 }
 arr.push(L(50,479,950,479,'#476079',1),T(50,519,[...new Set(book.views.map(v=>v.section||book.title))].length+([...new Set(book.views.map(v=>v.section||book.title))].length===1?' topic':' topics')+'     /     '+book.views.length+' concepts',17,white,true),T(949,519,ar?'EN   +   AR':'EN',16,teal,true,'end'));
 arr.forEach((o,i)=>pptObject(slide,o,'Cover '+(i+1)));slide.addNotes(book.source||book.title)
}
async function exportPPT(book,scenes,colors,only=null,ar=true){
 const targets=[];const deck=new PptxGenJS();deck.layout='LAYOUT_WIDE';deck.author='Tibyan';deck.title=book.title;deck.subject=book.source||book.title;
 deck.theme={headFontFace:'Arial',bodyFontFace:'Arial',lang:'en-US'};
 if(only===null&&book.views.length>1&&!book.omitCover){
  coverSlide(deck,book,ar);
  if(book.overview&&book.views.length>=3&&book.views.length<=24&&new Set(book.views.map(v=>v.section)).size>1){
   const s=deck.addSlide();const objs=atlasObjects(book);
   objs.slice(1).forEach((o,j)=>{
    if(Number.isInteger(o.go))targets.push([j+1,o.go+3]);
    pptObject(s,{...o,y:o.y+30},'Overview '+(j+1))
   });
   s.addNotes(book.source||book.title)
  }
 }
 for(const [i,v] of book.views.entries()){
  if(only!==null&&only!==i)continue;
  const st=book.state?.[i]||{},scene=scenes[i],slide=deck.addSlide();
  const arr=build(v,scene,st,colors,book.skin||'sea');
  slide.background={color:hex(arr[0]?.fill,'FFFFFF')};
  arr.forEach((o,j)=>{
   if(j===0&&o.type==='rect'&&o.w===1000&&o.h===480)return;
   const obj={...o};if(!ar)obj.y+=41.25;
   pptObject(slide,obj,String(j).padStart(2,'0')+' · '+o.type)
  });
  if(ar){
   const arText=st.disabledEdges?.length?'هذه تجربة لفصل وصلات من الشبكة. الرسم يعرض نتيجة التعديل، والسؤال في الملاحظات يخص الشبكة الأصلية.':arabic41(v,st.layout||v.layout,true),sz=Math.min(18,Math.max(13,Math.floor(2300/Math.max(arText.length,1))));
   slide.addShape('rect',{x:0,y:6.4,w:13.33333,h:1.1,fill:{color:'EFF5F6'},line:{type:'none',transparency:100},objectName:'Note background'});
   slide.addText(clean(arText),{x:.49,y:6.425,w:12.28,h:1.015,fontFace:'Cairo',fontSize:sz,rtlMode:true,lang:'ar-SA',align:'right',valign:'middle',margin:0,color:'143F42',wrap:true,fit:'shrink',paraSpaceAfter:0,objectName:'Arabic explanation'});
  }
  const q=v.check;
  const notes=[v.spec.kicker,v.spec.caption,ar&&v.ar,v.recall,q&&q.options.map((a,k)=>'ABCDE'[k]+'. '+a).join('\n'),q&&'Answer  '+('ABCDE'[q.answer])+'   '+q.options[q.answer],ar&&q?.why].filter(Boolean);
  slide.addNotes(notes.join('\n\n'))
 }
 // PptxGenJS 4.0.1 declares a master per slide but writes only the masters in use.
 // Remove orphaned declarations after checking against the real ZIP directory.
 const raw=await deck.write({outputType:'uint8array'});
 const zip=await JSZip.loadAsync(raw),mf='[Content_Types].xml';
 const types=await zip.file(mf).async('string');
 if(targets.length){
  const slidePath='ppt/slides/slide2.xml',relPath='ppt/slides/_rels/slide2.xml.rels';
  let slide=await zip.file(slidePath).async('string'),rels=await zip.file(relPath).async('string');
  const numbers=new Map(targets);
  for(const t of new Set(numbers.values()))rels=rels.replace('</Relationships>','<Relationship Id="rIdJump'+t+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slide'+t+'.xml"/></Relationships>');
  slide=slide.replace(/<p:cNvPr [^>]*name="Overview (\d+)[^>]*>/g,(m,k)=>{
   const dest=numbers.get(Number(k));if(!dest)return m;
   const a='<a:hlinkClick r:id="rIdJump'+dest+'" action="ppaction://hlinksldjump"/>';
   return m.endsWith('/>')?m.slice(0,-2)+'>'+a+'</p:cNvPr>':m+a
  });
  zip.file(slidePath,slide);zip.file(relPath,rels)
 }
 zip.file(mf,types.replace(/<Override PartName="\/(ppt\/slideMasters\/slideMaster\d+\.xml)"[^>]*\/>/g,(m,path)=>zip.file(path)?m:''));
 if(ar||book.views.some((v,i)=>isAR(JSON.stringify(book.state?.[i]||{}))))await embedCairo(zip);
 if(Object.keys(zip.files).some(path=>/^ppt\/media\/.+/.test(path)))throw Error('Unexpected flattened media');
 return zip.generateAsync({type:'uint8array',compression:'DEFLATE',compressionOptions:{level:6}})
}
