// Integration only. Rendering and layout checks come from garrytan/gskills.
// The page uses the community sketchbook shell and stylesheet from tunmin11.
// Exact source commits, licenses and original files are under references/.
import {readFileSync,writeFileSync} from 'node:fs';
import {buildDiagram} from '../references/diagram/skills/diagram-design/scripts/diagram.mjs';
import {loadScene,lint,renderSvg as drawBoard} from '../references/diagram/skills/excalidraw/scripts/render.mjs';
import {engine,createKit,credits,cairoCSS} from './runtime.mjs';
import {studio,palettes} from './studio.mjs';
const read = rel => readFileSync(new URL(rel,import.meta.url),'utf8');
const github = rel => read('../references/'+rel);
const safeJSON = obj => JSON.stringify(obj).replace(/</g,'\\u003c');
const section = (s,a,b) => {
  const i=s.indexOf(a), j=s.indexOf(b, i+1);
  if(i<0 || j<0) throw Error('Upstream source section is missing: '+a);
  return s.slice(i,j);
};
const codeBlock=(file,lang)=>section(github(file),'```'+lang+'\n','\n```').split('\n').slice(1).join('\n');
const [input,output,...rest]=process.argv.slice(2);
if(!input || !output?.endsWith('.html') || rest.length) {
  console.error('Usage: node combine.mjs lesson.json new-file.html');
  process.exit(2);
}
const data=JSON.parse(readFileSync(input,'utf8'));
if(!data.title?.trim()||!Array.isArray(data.views)||!data.views.length||data.views.length>60) throw Error('Provide a title and 1–60 views');
const htmlEscape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for(const [i, v] of data.views.entries()){
  if(!v.label?.trim()||!v.ar?.trim()||!v.spec?.alt?.trim())throw Error('Missing label, Arabic explanation or alt text on view '+(i+1));
  if(data.views.some(p=>p.section!==undefined) && (typeof v.section!=='string'||!v.section.trim()))throw Error('Set each view.section when using chapters');
  if(v.check){
   const q=v.check;
   if(!v.recall||!Array.isArray(q.options)||q.options.length<2||q.options.length>5||!q.options.every(x=>typeof x==='string'&&x.trim())||new Set(q.options).size!==q.options.length||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length||!q.why?.trim())throw Error('Check the choices, answer key and rationale in view '+(i+1))
  }
  delete v.boardPreview;
  if(v.board){
    if(!v.board.scene?.elements?.length || !v.board.alt?.trim()) throw Error('A board needs a scene and alt text');
    if(Object.keys(v.board.scene.files||{}).length||v.board.scene.elements.some(e=>e.link||e.type==='image'||e.type==='embeddable')) throw Error('Use geometric scenes without remote media or links');
    const scene=loadScene(JSON.stringify(v.board.scene)), issues=lint(scene);
    if(issues.length)throw Error('Review board in view '+(i+1)+' '+JSON.stringify(issues));
    v.boardPreview=drawBoard(scene).svg;
  }
  const b=buildDiagram(v.spec);
  console.log(i+1,v.spec.type,b.width+'×'+b.height,b.audit.summary);
  if(b.audit.summary.high)throw Error(JSON.stringify(b.audit.findings));
  if(b.audit.findings.length) console.warn(JSON.stringify(b.audit.findings));
}
// Include the pure layout and typography functions only. Node CLI code stays out of HTML.
const base=github('diagram/lib/css-audit.mjs');
const drawing=github('diagram/skills/diagram-design/scripts/diagram.mjs');
const functions=section(base,'// Static CSS','// ------------------------------------------------------------- CSS parse')
 + '\nconst SKILL="diagram-design";\nconst schemaError=({pointer,expected})=>new Error(pointer+" — "+expected);\n'
 + section(drawing,'export const TYPES','export function wrapHtml');
const browser=functions.replace(/^export /gm,'');
if(/<\/script/i.test(browser))throw Error('Unexpected script delimiter');
const notebook=codeBlock('napkin/references/napkin-css.md','css').replace(/^@import .*?$/gm,'');
const page=codeBlock('napkin/references/shell-template.md','html');
const paging=section(page,'  nav {','  iframe {');
const license=(credits+'\n'+['diagram','napkin','schematic','explainer','lucide'].map(k=>github(k+'/LICENSE')).join('\n')).replaceAll('--','—');
const scenes=data.views.map(studio);
const kit=createKit(),colors=kit.styleBook(palettes());
kit.planLesson(data,scenes,colors);
for(const [i,v] of data.views.entries()){
 if(scenes[i])kit.build(v,scenes[i],data.state?.[i]||{},colors,data.skin||'sea');
}
const materials=safeJSON({scenes,colors});
const requiredLicenses=safeJSON(credits+'\n'+['schematic','lucide','explainer'].map(k=>github(k+'/LICENSE')).join('\n'));
const parts={cairoCSS,extraCSS:read('features.css'),extraJS:read('features.js'),extraPanel:read('features.html'),engine,editor:read('editor.js'),editorCSS:read('editor.css'),dialogs:read('editor.html'),license,materials,requiredLicenses,notebook,paging,browser,title:htmlEscape(data.title),lesson:safeJSON(data)};
const html=read('gallery.html').replace(/@@(\w+)@@/g,(_,key)=>parts[key]);
writeFileSync(output,html,{encoding:'utf8',flag:'wx'});
console.log('Saved '+output);
