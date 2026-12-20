// Data edits are staged until Apply. The deck and the viewer read the same state.
const thumb4=(arr,attr)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 480" font-family="Arial,Liberation Sans,sans-serif">'+arr.map(o=>{
 const value=o[attr];if(value==null||!/^[.0-9]+$/.test(String(value)))return kit.draw(o);
 return '<g data-'+(attr==='go'?'jump':'branch')+'="'+value+'">'+kit.draw(o)+'</g>'
}).join('')+'</svg>';
const saveText4=(name,t,mime='text/plain')=>download(name,new Blob([t],{type:mime+';charset=utf-8'}));
const jump4=i=>{if(!pages[i])return;el('atlasDlg').close();openView(i)};
el('course').onclick=()=>{
 const links=el('atlasList');links.replaceChildren();
 try{el('atlasPage').innerHTML=thumb4(kit.atlasObjects(book),'go');el('saveAtlas').disabled=false}
 catch{el('atlasPage').textContent='Select a concept below or export the full outline.';el('saveAtlas').disabled=true}
 pages.forEach((v,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'  '+v.label;b.title=v.spec.title;b.onclick=()=>jump4(i);links.append(b)});
 el('atlasDlg').showModal()
};
el('atlasPage').onclick=e=>{const t=e.target.closest('[data-jump]');if(t)jump4(+t.getAttribute('data-jump'))};
el('atlasClose').onclick=()=>el('atlasDlg').close();
el('courseMD').onclick=()=>saveText4('course-map.md',kit.markdown(kit.atlasFor(book)),'text/markdown');
el('saveAtlas').onclick=()=>saveText4('course-map.svg',kit.svg(kit.atlasObjects(book),book.title).replace('</svg>',()=>'<metadata>'+xmlSafe(notices)+'</metadata></svg>'),'image/svg+xml');

let tree4,path4,undo4,edges4;
function findBranch(p){return p.split('.').slice(1).reduce((o,j)=>o.children[+j],tree4)}
const remember4=()=>{undo4.push({t:copyOf(tree4),p:path4});if(undo4.length>50)undo4.shift()};
function paintMind(){
 const n=findBranch(path4),issue=el('mapIssue');
 try{
  if(!n.label.trim())throw Error('Enter a name first.');
  const a=kit.mindDiagram(pages[index],{mind:tree4},el('orientation').value);
  el('mapPreview').innerHTML=thumb4(a,'branch');
  for(const g of el('mapPreview').querySelectorAll('[data-branch="'+path4+'"]'))g.style.filter='drop-shadow(0 0 4px #007c77)';
  issue.textContent=a.some(o=>o.type==='text'&&o.fs<11)?'Some labels are small. Shorten them or collapse a branch.':'';
  el('mapApply').disabled=el('branchMd').disabled=false
 }catch(e){el('mapPreview').replaceChildren();issue.textContent=e.message;el('mapApply').disabled=el('branchMd').disabled=true}
 el('mapUndo').disabled=!undo4.length
}
function editBranch(p){
 path4=p;const n=findBranch(p),parents=el('branchParent'),menu=el('branch');
 menu.replaceChildren();parents.replaceChildren();
 function walk(t,id,d){
  const text='· '.repeat(d)+t.label;addOption(menu,id,text);
  if(id!==path4&&!id.startsWith(path4+'.')&&id!==path4.slice(0,path4.lastIndexOf('.')))addOption(parents,id,text);
  (t.children||[]).forEach((z,j)=>walk(z,id+'.'+j,d+1))
 }
 walk(tree4,'0',0);menu.value=p;
 if(parents.children.length)parents.value=parents.children[0].value;
 el('branchName').value=n.label;el('branchName').dataset.initial=n.label;
 el('branchRemove').disabled=p==='0';el('branchFold').disabled=!n.children?.length;
 el('branchFold').textContent=n.collapsed?'Expand':'Collapse';el('reparent').disabled=!parents.children.length||p==='0';
 paintMind()
}
el('orientation').onchange=paintMind;
el('branch').onchange=e=>editBranch(e.target.value);
el('mapPreview').onclick=e=>{const g=e.target.closest('[data-branch]');if(g)editBranch(g.getAttribute('data-branch'))};
el('branchName').oninput=e=>{
 const n=findBranch(path4);if(n.label===e.target.dataset.initial)remember4();
 n.label=e.target.value.trim()||'New idea';
 const item=[...el('branch').children].find(c=>c.value===path4);if(item)item.textContent='· '.repeat(path4.split('.').length-1)+n.label;
 paintMind()
};
el('branchAdd').onclick=()=>{
 if(path4.split('.').length>=5){el('mapIssue').textContent='There are already five levels.';return}
 remember4();const n=findBranch(path4);n.collapsed=false;(n.children??=[]).push({label:'New idea'});
 editBranch(path4+'.'+(n.children.length-1));el('branchName').focus();el('branchName').select?.()
};
el('branchFold').onclick=()=>{remember4();const n=findBranch(path4);n.collapsed=!n.collapsed;editBranch(path4)};
function removeBranch(){
 const head=path4.slice(0,path4.lastIndexOf('.')),node=findBranch(head);
 const [cut]=node.children.splice(+path4.split('.').at(-1),1);if(!node.children.length)node.collapsed=false;
 return {head,cut}
}
el('branchRemove').onclick=()=>{if(path4!=='0'){remember4();editBranch(removeBranch().head)}};
el('reparent').onclick=()=>{
 const id=el('branchParent').value;if(!id||id===path4||id.startsWith(path4+'.'))return;
 const target=findBranch(id);remember4();const {cut}=removeBranch();target.collapsed=false;(target.children??=[]).push(cut);editBranch('0')
};
el('mapUndo').onclick=()=>{if(undo4.length){let o=undo4.pop();tree4=o.t;editBranch(o.p)}};
el('mapReset').onclick=()=>{remember4();tree4=kit.treeFor(pages[index]);editBranch('0')};
el('branchMd').onclick=()=>saveText4(fileStem()+'.md',kit.markdown(tree4),'text/markdown');
el('mapCancel').onclick=()=>el('mapDlg').close();
el('mapApply').onclick=()=>{
 const st=state();st.mind=copyOf(tree4);
 for(const key of Object.keys(st.designs||{}))if(/^(horizontal|map|down|together|live-map)@/.test(key))delete st.designs[key];
 const prefer=el('orientation').value;
 const keep=kit.family41(st.layout)==='together'&&choicesFor(index).includes(st.layout)&&prefer==='map';
 st.layout=keep?st.layout:choicesFor(index).includes(prefer)?prefer:'map';
 el('mapDlg').close();update()
};

function paintEdges(){
 const v=pages[index],s=scenes[index],st={...state(),designs:{},disabledEdges:edges4};
 const m=kit.digestGraph(v,s,st),list=kit.build(v,s,st,colors,skin,'circuit');
 el('connectPreview').innerHTML=kit.svg(list,'XOR');
 el('edgeResult').textContent='z = '+m.z+'    →    ŷ = '+m.val.y+'    ·    '+m.edges.length+' / '+v.spec.edges.length;
}
function showEdges(){
 const box=el('edgeGrid');box.replaceChildren();
 const names={x1:'x₁',x2:'x₂',or:'h₁',and:'h₂',y:'ŷ'};
 pages[index].spec.edges.forEach((e,j)=>{
  const l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.checked=!edges4.includes(j);
  b.onchange=()=>{edges4=edges4.filter(i=>i!==j);if(!b.checked)edges4.push(j);paintEdges()};
  l.append(b,document.createTextNode(' '+names[e.from]+' → '+names[e.to]));box.append(l)
 });paintEdges()
}
el('allEdges').onclick=()=>{edges4=[];showEdges()};
el('keepEdges').onclick=()=>{
 const st=state();st.disabledEdges=edges4.slice();st.designs={};st.layout='circuit';el('connections').close();update()
};
el('connectClose').onclick=()=>el('connections').close();
el('structure').onclick=()=>{
 if(pages[index].figure?.kind==='xor'){
  edges4=(state().disabledEdges||[]).slice();showEdges();el('connections').showModal()
 }else{
  tree4=kit.treeFor(pages[index],state());undo4=[];
  const id=activeLayout(index);
  el('orientation').value=['map','down','horizontal'].includes(id)?id:'map';editBranch('0');el('mapDlg').showModal()
 }
};
const choices4=Object.keys(kit.icons).sort();
function search4(query){
 const q=query.trim().toLowerCase().split(/\s+/);
 const names=choices4.filter(name=>q.every(t=>(name+' '+(kit.iconIndex[name]||'')).toLowerCase().includes(t)));
 const list=el('glyph'),tray=el('iconTray');list.replaceChildren();tray.replaceChildren();
 for(const name of names.slice(0,100))addOption(list,name,name);
 if(names.length)list.value=names[0];
 el('newIcon').disabled=!names.length;
 for(const name of names.slice(0,22)){
  const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);
  b.innerHTML='<svg viewBox="-2 -2 28 28">'+kit.draw(mk.icon(name,0,0,24,'#183B51'))+'</svg>';
  b.onclick=()=>{list.value=name;el('newIcon').onclick()};tray.append(b)
 }
 if(!names.length)tray.textContent='No matching icons. Search in English.';
 list.title=names.length+' matching icons. Showing the first 100.'
}
el('iconFind').oninput=e=>search4(e.target.value);search4('');

// Full SVG templates are distinct from the native PowerPoint layout adapters.
const posters4=book.illustrations||[];
let art4='';
el('posters').hidden=!posters4.length;
function meta4(svg){return svg.replace('</svg>',()=>'<metadata>'+xmlSafe(notices)+'</metadata></svg>')}
function renderPoster4(pos,data){
 const item=posters4[pos],view=pages[item.view],p=el('postPalette').value;
 const svg=kit.templateSvg(item.id,data,p,1200,675);
 if(/NaN|Infinity|<script\b|<foreignObject|\son[a-z]+="|(?:src|href)="(?:https?:|\/\/)/i.test(svg))throw Error('Invalid content. Check the numbers and fields.');
 if(!svg.includes('<svg'))throw Error('Missing graphic');
 const ar=el('showArabic').checked&&view&&(view.slideAr||view.ar);
 let s=svg.replace(/<text\b([^>]*?)>([\s\S]*?)<\/text>/g,(all,opts,t)=>/[\u0600-\u06ff]/.test(t)?'<text '+opts+' style="font-family:Cairo" direction="rtl">'+t+'</text>':all);
 if(/[\u0600-\u06ff]/.test(s))s=s.replace('</svg>',()=>'<style>'+kit.fontCSS+'</style></svg>');
 el('posterArt').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
 el('posterArt').alt=data.title||item.id;el('postNote').textContent=ar||'';el('postNote').hidden=!ar;
 if(ar&&el('withAR').checked){
  const words=ar.split(/\s+/),lines=[''];
  for(const word of words){const t=(lines.at(-1)+' '+word).trim();if(kit.estimate(t,21,false)>1080)lines.push(word);else lines[lines.length-1]=t}
  const h=lines.length*42+32;
  s=s.replace('viewBox="0 0 1200 675"','viewBox="0 0 1200 '+(675+h)+'"').replace('height="675"','height="'+(675+h)+'"').replace('</svg>',()=>'<style>'+kit.fontCSS+'</style><rect x="0" y="675" width="1200" height="'+h+'" fill="#eaf6f2"/>'+lines.map((t,i)=>'<text x="1150" y="'+(718+42*i)+'" font-family="Cairo" font-size="21" direction="rtl" fill="#15394A">'+xmlSafe(t)+'</text>').join('')+'</svg>')
 }
 art4=s;el('postMsg').textContent='';el('postSave').disabled=false
}
function posterIndex(){return Number(el('postList').value)||0}
function openPoster4(i){
 const item=posters4[i];el('postList').value=String(i);el('postPalette').value=item.style||'verdant';
 el('postData').value=JSON.stringify(item.data,null,2);
 try{renderPoster4(i,item.data)}catch(e){el('posterArt').removeAttribute('src');el('postMsg').textContent=e.message;el('postToggle').open=true;el('postSave').disabled=true}
}
el('posters').onclick=()=>{
 el('postList').replaceChildren();el('postPalette').replaceChildren();
 for(const [j,row] of posters4.entries())addOption(el('postList'),j,(j+1)+' · '+(row.data.title||row.id));
 for(const p of kit.artPalettes)addOption(el('postPalette'),p.id,p.id[0].toUpperCase()+p.id.slice(1));
 openPoster4(Math.max(0,posters4.findIndex(item=>item.view===index)));el('postDlg').showModal()
};
el('postList').onchange=()=>openPoster4(posterIndex());
el('postPalette').onchange=()=>{const j=posterIndex();posters4[j].style=el('postPalette').value;renderPoster4(j,posters4[j].data)};
el('postNext').onclick=()=>openPoster4((posterIndex()+1)%posters4.length);
el('postSave').onclick=()=>saveText4('infographic-'+(posterIndex()+1)+'.svg',meta4(art4),'image/svg+xml');
el('postClose').onclick=()=>el('postDlg').close();
el('postApply').onclick=()=>{
 try{const data=JSON.parse(el('postData').value),i=posterIndex();renderPoster4(i,data);posters4[i].data=data;el('postList').children[i].textContent=(i+1)+' · '+(data.title||posters4[i].id);el('postMsg').textContent='Updated'}
 catch(e){el('postMsg').textContent='Review the JSON. '+e.message}
};
el('postOriginal').onclick=()=>{const i=posterIndex();posters4[i]=copyOf(initial.illustrations[i]);openPoster4(i)};


// Shortcuts switch the lesson itself. The poster gallery remains accessible separately.
const explainArabic41=i=>kit.arabic41(pages[i],states[i].mode==='visual'?activeLayout(i):'notes');
const teacher41={
 teachMind:['mind','خريطة ذهنية'],teachInfo:['infographic','إنفوجرافيك'],
 teachBoth:['together','خريطة مع إنفوجرافيك'],teachLive:['diagram','الرسم الأصلي']
};
function showTeaching41(){
 const v=pages[index],sc=scenes[index],st=state(),id=activeLayout(index);
 const bar=el('teachBar');bar.hidden=st.mode!=='visual'||v.spec.type==='graph';
 el('glossLabel').textContent=st.disabledEdges?.length?'شرح الشبكة الأصلية':'الشرح بالعربي';
 if(bar.hidden)return;
 const routes=kit.teachingOptions(v,sc,st),current=kit.family41(id);
 const entries=Object.entries(teacher41);
 for(const [key,[family,name]] of entries){
  const b=el(key),dest=routes[family];
  b.hidden=!dest||(family==='diagram'&&dest!=='figure');
  b.disabled=!dest||!valid;b.setAttribute('aria-pressed',String(current===family));
  b.title=dest?kit.variants[dest]:'';
  b.onclick=()=>{if(dest){st.layout=dest;update()}}
 }
 const initial=choicesFor(index).includes(v.layout)?v.layout:kit.select41(v,sc,st,colors,skin);
 el('teachAuto').disabled=!valid||id===initial;
 el('teachAuto').title='Restore '+kit.variants[initial];
 el('teachAuto').onclick=()=>{st.layout=initial;update()};
 el('methodNote').hidden=!el('showArabic').checked;
 el('methodNote').textContent=entries.find(([,a])=>a[0]===current)?.[1][1]||'';
 bar.hidden=entries.filter(([key])=>!el(key).hidden).length<2
}

