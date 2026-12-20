// Bundle only the reviewed pure parts of pinned upstream code. No lesson can supply code.
import {readFileSync,readdirSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const raw=p=>readFileSync(new URL('../references/'+p,import.meta.url),'utf8');
function cut(t,a,b){const i=t.indexOf(a),j=t.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return t.slice(i,j)}
const m=raw('m0/skills/mindmap/UPSTREAM.md'),iso=raw('iso/skills/iso-figure/UPSTREAM.md');
const mm=cut(m,'function edgePoint(','function buildCurve(')+cut(m,'function buildLayout(','\n```')+'\n'+cut(m,'function toMarkmap(','function handleMarkmap(');
const projection=cut(iso,'const C = Math.cos','const plane =');
const rr=raw('rough/src/renderer.ts'),math=raw('rough/src/math.ts');
const rough=stripTypeScriptTypes(math.replace(/export /g,'')+'\n'+cut(rr,'function random(ops','function _curveWithOffset('));
const roughPalette=cut(raw('hand/skills/handdrawn-diagrams/template.html'),'const PALETTE=',';')+';';
const shared=raw('met/library/_shared/svg.mjs'),names=[...shared.matchAll(/export (?:const|function) (\w+)/g)].map(m=>m[1]);
const ids=readdirSync(new URL('../references/met/library',import.meta.url)).filter(k=>/^[a-z0-9-]+$/.test(k));
// Adapt the in-memory source only. Keep originals and blob IDs intact.
function adapted(id){
 let s=raw('met/library/'+id+'/template.js').replace(/^import .*$/gm,'').replace(/export function /g,'function ');
 if(id==='trend-3d')s=s.replace('const y = Y(v);','const y = Y0(v);').replace('/ (hi - lo);','/ ((hi - lo) || 1);');
 if(id==='steps-3d')s=s.replace('const labY = topY - 44;','const labY = topY - (steps[i].desc ? 66 : 44);');
 if(id==='timeline-3d')s=s.replace('Math.min(190, (x1 - x0) / n - 10)','Math.min(214, (x1 - x0) / (n - 1 || 1) * 1.43)')
   .replace('stemTop + cardH - 62','stemTop - (cardH - 26)').replace('stemTop + cardH : stemTop - 0','stemTop : stemTop')
   .replace('cx0 + 14, y: cy0 + 26','cx0 + 10, y: cy0 + 27').replace('cx0 + 14, y: cy0 + 46','cx0 + 10, y: cy0 + 46');
 if(id==='org-tree')s=s.replace('S.textWidth(s.label ?? s, 11.5) + 34','S.textWidth(s.label ?? s, 11.5, {bold:true}) + 43');
 return s
}
const templates=ids.map(id=>JSON.stringify(id)+':(S=>{'+adapted(id)+'\nreturn render})(shared)').join(',\n');
const palette=JSON.parse(raw('met/palettes/index.json'));
const sci=raw('scient/scientific-color/references/palettes.md').split('### 1.1')[1].split('###')[0].match(/#[a-f0-9]{6}/ig);
const search=Object.fromEntries(raw('luc/references/icon-index.md').split('\n').filter(t=>/^[a-z0-9-]+ \|/.test(t)).map(t=>[t.split(' |')[0],t.slice(t.indexOf('|')+1)]));
const all=JSON.parse(raw('data/json/lucide.json')).icons;
export const collection=Object.fromEntries(Object.entries(all).filter(([k,v])=>!v.hidden).map(([k,v])=>[k,v.body.replace(/<\/?g[^>]*>/g,'').replace(/ (fill|stroke|stroke-linecap|stroke-linejoin|stroke-width)="[^"]*"/g,'')]));
const dag=raw('dagre/dist/dagre.min.js');
const conf=cut(raw('dagSkill/assets/template.html'),'const g = new dagre.graphlib.Graph();','g.setDefaultEdgeLabel').trim();
export const upstreamCode=[
 'const dagre=(()=>{const window={};'+dag+'\nreturn window.dagre})();',
 'function makeGraph(state){'+conf+'\nreturn g}',
 'const origMind=(()=>{'+mm+'\nreturn {buildLayout,edgePoint,toMarkmap}})();',
 'const isoPoint=(()=>{'+projection+'\nreturn D})();',
 'const sketchPen=(()=>{'+roughPalette+'\n'+rough+'\nreturn {colors:PALETTE,line:_doubleLine}})();',
 'const shared=(()=>{'+shared.replace(/^export /gm,'')+'\nreturn {'+names+'}})();',
 'const infographics={'+templates+'};',
 'const artPalettes='+JSON.stringify(palette)+',scientific='+JSON.stringify(sci)+',iconIndex='+JSON.stringify(search)+';'
].join('\n');
export const notices=['m0','dagSkill','dagre','gLib','lo','hand','rough','iso','met','scient','pals','ico','luc'].map(k=>raw(k+'/LICENSE')).join('\n');

