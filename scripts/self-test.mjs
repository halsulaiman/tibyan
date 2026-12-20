// Local integration test. This script never reads a user's lesson.
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {studio,palettes} from './studio.mjs';
import {engine,createKit} from './runtime.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),f=(...args)=>join(root,...args);
const list=JSON.parse(readFileSync(f('references','SOURCES.json'))).files;
for(const row of list){
 const data=readFileSync(f(row.rel));
 assert.equal(data.length,row.size,row.rel);
 assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),row.blob,row.rel)
}
const scene=JSON.parse(readFileSync(f('examples','xor.excalidraw')));
const {loadScene,lint,renderSvg}=await import('../references/diagram/skills/excalidraw/scripts/render.mjs');
const loaded=loadScene(JSON.stringify(scene));
assert.deepEqual(lint(loaded),[]);
assert(renderSvg(loaded).svg.includes('<svg'));
console.log('Editable board render passed');
const kit=createKit(),pal=kit.styleBook(palettes());
const folder=mkdtempSync(join(tmpdir(),'tibyan-'));
try{
 const jszip=vm.runInNewContext(engine+'\nJSZip',{console,TextEncoder,TextDecoder,setImmediate,setTimeout,clearTimeout,Blob});
 for(const id of ['mean','practice','lesson']){
  const input=f('examples',id+'.json'),lesson=JSON.parse(readFileSync(input,'utf8')),sc=lesson.views.map(studio);
  if(id==='practice'||id==='mean'){
    const planned=structuredClone(lesson);
    kit.planLesson(planned,sc,pal);
    const i=planned.views.length-1,v=planned.views[i];
    assert.equal(v.layout,'together');
    const choices=kit.teachingOptions(v,sc[i],{});assert(choices.mind&&choices.infographic&&choices.together);
    for(const key of ['mind','infographic','together']){
     assert.equal(kit.arabic41(v,choices[key]),v.guidance[key]);
     const obs=kit.build(v,sc[i],{},pal,'sea',choices[key]);
     assert(obs.some(o=>o.type==='text')&&!kit.svg(obs,v.label).includes('NaN'));
     if(key==='together')assert(obs.some(o=>o.branch)&&obs.some(o=>o.type==='path'))
    }
  }
  let n=0;
  for(const [i,v] of lesson.views.entries())for(const layout of kit.available(v,sc[i])){
   const img=kit.svg(kit.build(v,sc[i],{},pal,'sea',layout),v.label);
   assert(img.includes('<svg')&&!img.includes('NaN'));n++
  }
  for(const [script,ext] of [['combine','html'],['powerpoint','pptx']]){
   const output=join(folder,id+'.'+ext);
   execFileSync(process.execPath,[f('scripts',script+'.mjs'),input,output],{stdio:'pipe'});
   if(ext==='html'){
    const text=readFileSync(output,'utf8');
    assert(text.includes('TIBYAN')&&text.includes('تِبيان')&&text.includes('Tibyan contributors'));
    assert(text.includes('connect-src \'none\'')&&text.includes('id="designer"')&&!text.includes('@@engine@@'))
   }else{
    const zip=await jszip.loadAsync(readFileSync(output).toString('base64'),{base64:true});
    assert((await zip.file('docProps/core.xml').async('string')).includes('Tibyan'));
    const names=Object.keys(zip.files).filter(n=>/^ppt\/slides\/slide\d+.xml$/.test(n));
    assert.equal(names.length,lesson.views.length+Number(lesson.views.length>1&&!lesson.omitCover)*(1+Number(!!lesson.overview)));
    assert(zip.file('ppt/fonts/Cairo-regular.fntdata')&&zip.file('ppt/fonts/Cairo-bold.fntdata'));
    for(const name of names){
     const slide=await zip.file(name).async('string');assert(slide.includes('<p:sp>')&&slide.includes('<a:t>')&&!slide.includes('<p:pic>'))
    }
    const types=await zip.file('[Content_Types].xml').async('string');
    for(const m of types.matchAll(/PartName="\/([^"]+)"/g))assert(zip.file(m[1]),m[1]);
   }
  }
  console.log(id,n,'layout checks and both exports passed')
 }
 for(const [name,body] of Object.entries(kit.icons))assert(kit.readShapes(body).length>0,name);
 const names=['bar-3d','compare','cycle-3d','donut-3d','funnel-3d','gantt','kpi-cards','matrix-2x2','org-tree','people-ratio','pyramid-3d','roadmap','steps-3d','swot','timeline-3d','trend-3d'];
 for(const id of names){
  const data=JSON.parse(readFileSync(f('references','met','library',id,'data.example.json')));
  for(const p of kit.artPalettes){const s=kit.templateSvg(id,data,p.id,1200,675);assert(s.includes('<svg')&&!/NaN|Infinity|undefined/.test(s),id)}
 }
 const v={spec:{type:'graph',nodes:['x1','x2','or','and','y'].map(id=>({id})),edges:[['x1','or'],['x1','and'],['x2','or'],['x2','and'],['or','y'],['and','y','−2']].map(([from,to,label])=>({from,to,label}))},figure:{kind:'xor'}};
 const sc={start:3,labels:['00','01','10','11']};
 for(let i=0;i<64;i++){
  let off=[0,1,2,3,4,5].filter(j=>i&(1<<j)),on=n=>Number(!off.includes(n));
  for(let j=0;j<4;j++){
   const out=kit.digestGraph(v,sc,{frame:j,disabledEdges:off}),x=j>>1,y=j&1;
   const z=+(x*on(0)+y*on(2)>=.5)*on(4)-2*(x*on(1)+y*on(3)>=1.5)*on(5)-.5;
   assert.equal(out.z,z);assert.equal(out.val.y,+(z>=0))
  }
 }
 for(const style of Object.values(pal))for(const c of Object.values(kit.R4))assert(kit.contrast(style[c]||c,'#FFFFFF')>=4.5);
 console.log(list.length,'GitHub files verified,',Object.keys(kit.icons).length,'icon geometries,',names.length*kit.artPalettes.length,'template samples, 256 XOR calculations,',Object.keys(pal).length,'role palettes')
}finally{rmSync(folder,{recursive:true,force:true})}
