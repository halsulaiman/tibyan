// Rebuild only when intentionally changing the packaged skill. Distribute from a clean checkout.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, lstatSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
const fixed = ['SKILL.md','LICENSE','THIRD_PARTY_NOTICES.md','INTEGRATION.md','SOURCES.md','agents/openai.yaml',
 'examples/mean.json','examples/lecture.docx','examples/lesson.json','examples/practice.json','examples/xor.excalidraw'];
const scan = rel => {
  const dir = join(root,rel);
  if (lstatSync(dir).isSymbolicLink()) throw Error('Unexpected link '+rel);
  return readdirSync(dir,{withFileTypes:true}).flatMap(e => {
    if (e.name.startsWith('.') || e.name==='__pycache__' || e.name==='node_modules') return [];
    const path = rel+'/'+e.name;
    if (e.isSymbolicLink()) throw Error('Unexpected link '+path);
    if (e.isDirectory()) return scan(path);
    if (!e.isFile()) throw Error('Unsupported file type '+path);
    return [path];
  });
};
const paths = [...fixed,...['fonts','scripts','references'].flatMap(scan)].sort();
const files = Object.fromEntries(paths.map(rel=>{
  if (lstatSync(join(root,rel)).isSymbolicLink()) throw Error('Unexpected link '+rel);
  return [rel,createHash('sha256').update(readFileSync(join(root,rel))).digest('hex')];
}));
const output=join(root,'INSTALL-MANIFEST.json');
const data=JSON.stringify({version:'4.1.0',files},null,2)+'\n';
if (process.argv[2]==='--write') writeFileSync(output,data);
else if (readFileSync(output,'utf8')!==data) throw Error('Review changes to bundled files and regenerate INSTALL-MANIFEST.json.');
console.log(paths.length,'installation files',process.argv[2]==='--write'?'indexed':'checked');
