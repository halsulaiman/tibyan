// Offline adapter for the pinned infographic-slides renderer. Use trusted local JSON.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createKit,credits} from './runtime.mjs';
const k=createKit(),root=new URL('../references/met/library/',import.meta.url),ids=readdirSync(root).filter(t=>/^[a-z0-9-]+$/.test(t));
const [op,id,out,theme]=process.argv.slice(2);
const usage='node infographic.mjs --list  |  --samples folder  |  --demo <template> new.svg [palette]  |  <template> data.json new.svg [palette]';
const getJSON=p=>JSON.parse(readFileSync(p,'utf8'));
const example=name=>getJSON(new URL(name+'/data.example.json',root));
const palettes=k.artPalettes.map(p=>p.id);
function render(name,data,dest,p='verdant'){
 if(!dest?.endsWith('.svg')||!ids.includes(name)||!palettes.includes(p))throw Error(usage);
 const svg=k.templateSvg(name,data,p,1200,675);
 if(/NaN|Infinity|<script\b|<foreignObject\b|\son[a-z]+="|(?:src|href)="(?:https?:|\/\/)/i.test(svg)||!svg.includes('<svg'))throw Error('Review the data schema and text.');
 const xml=svg.replace(/<text\b([^>]*?)>([\s\S]*?)<\/text>/g,(all,opts,t)=>/[\u0600-\u06ff]/.test(t)?'<text '+opts.replace(/font-family="[^"]*"/g,'')+' style="font-family:Cairo" direction="rtl">'+t+'</text>':all);
 const metadata=credits.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 writeFileSync(dest,xml.replace('</svg>',()=> (/[\u0600-\u06ff]/.test(xml)?'<style>'+k.fontCSS+'</style>':'')+'<metadata>'+metadata+'</metadata></svg>'),{flag:'wx'})
}
if(op==='--list')console.log(ids.join(' ')+'\n'+palettes.join(' '));
else if(op==='--samples'&&id){mkdirSync(id,{recursive:true});for(const name of ids)for(const p of palettes)render(name,example(name),join(id,name+'-'+p+'.svg'),p);console.log(ids.length*palettes.length,'sample files')}
else if(op==='--demo'&&ids.includes(id))render(id,example(id),out,theme);
else if(ids.includes(op)&&id)render(op,getJSON(id),out,theme);
else throw Error(usage);

