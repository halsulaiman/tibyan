// Assemble the exact same local engine for the web page and the Node exporter.
// Only pinned modules are read here. No JS is read from a lesson.
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {upstreamCode,collection,notices} from './upstream.mjs';
const ttf2eot=createRequire(import.meta.url)('../references/eot/index.js');
const font=(name,ext)=>readFileSync(new URL('../fonts/Cairo-'+name+'.'+ext,import.meta.url));
export const cairoCSS=['Regular','Bold'].map((name,j)=>'@font-face{font-family:Cairo;font-style:normal;font-weight:'+(j?700:400)+';src:url(data:font/woff;base64,'+font(name,'woff').toString('base64')+') format("woff")}').join('');
const cairoEot=Object.fromEntries(['Regular','Bold'].map(n=>[n.toLowerCase(),Buffer.from(ttf2eot(font(n,'ttf'))).toString('base64')]));

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const upstream=path=>read('../references/'+path);
const between=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1); if(i<0||j<0)throw Error('Missing pinned module '+a);return s.slice(i,j)};
const presets=between(upstream('styles/scripts/build_deck.js'),'const BASE =','let themeIn');
const e=upstream('edit/assets/editor.js');
const history=between(e,'function record()','function restore(')+between(e,'function undo()','function persist(');
const baseIcons=Object.fromEntries(readdirSync(new URL('../references/lucide/icons',import.meta.url)).filter(f=>f.endsWith('.svg')).sort().map(f=>[f.slice(0,-4),upstream('lucide/icons/'+f).split(/<svg[^>]*>/)[1].split('</svg>')[0].trim()]));
const icons={...collection,...baseIcons};
const modules=['svgpath','matrix','path_parse','ellipse','transform_parse','a2c'].map(name=>JSON.stringify('./'+name)+':function(module,exports,require){\n'+upstream('spath/lib/'+name+'.js')+'\n}').join(',\n');
const paths='const SvgPath=(()=>{const files={'+modules+'},cache={};function get(name){if(cache[name])return cache[name].exports;const m=cache[name]={exports:{}};files[name](m,m.exports,get);return m.exports}return get("./svgpath")})();\n';
export const engine=upstream('pptx/dist/pptxgen.bundle.js').replace(/^\/\/# sourceMappingURL=.*$/gm,'')+'\nconst kit=(()=>{\n'+paths+presets+upstreamCode+'\nconst cairoEot='+JSON.stringify(cairoEot)+',fontCSS='+JSON.stringify(cairoCSS)+';\n'+'\nconst icons='+JSON.stringify(icons)+';\n'+read('vector.js').replace('/*GITHUB_HISTORY*/',()=>history)+'\n'+read('relations.js')+'\n'+read('visuals.js')+'\n'+read('embed.js')+'\n'+read('layouts.js')+'\n'+read('explain.js')+'\n'+read('slides.js')+'\nreturn {family41,arabic41,mixKind,teachingOptions,select41,planLesson,templateData,build,available,variants,make,readShapes,draw,svg,styleBook:styles4,editsKey,treeFor,mindDiagram,atlasObjects,atlasFor,rankLayouts,templateSvg,artPalettes,iconIndex,reconnect,live,digestGraph,contrast,markdown,fontCSS,R4,historyFor,exportPPT,resize,shift,constrain,icons,retitle,layers,estimate};})();\n';
if(/<\/script/i.test(engine))throw Error('Invalid script delimiter');
export const credits=read('../LICENSE')+'\n'+notices+'\n'+read('../fonts/OFL.txt')+'\n'+upstream('eot/LICENSE')+'\n'+['styles','edit','layout','native','pptx','spath','pako'].map(k=>upstream(k+'/LICENSE')).join('\n')+'\n'+upstream('jszip/LICENSE.markdown').split('GPL version 3')[0];
export function createKit(){
 const context=vm.createContext({console,TextEncoder,TextDecoder,setImmediate,clearTimeout,setTimeout,Blob});
 return vm.runInContext(engine+'\nkit',context,{filename:'tibyan-engine.js'});
}
