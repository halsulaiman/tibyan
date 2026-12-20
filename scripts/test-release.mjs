// Exercise both installation modes in isolated temporary directories.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const file=(...parts)=>join(root,...parts);
const temp=mkdtempSync(join(tmpdir(),'tibyan-check-'));
const home=join(temp,'Home folder'), course=join(temp,'Course 01');
const env={...process.env,HOME:home,USERPROFILE:home};
const launch=(args,pass=true)=>{
  const result=spawnSync(process.execPath,args,{cwd:course,env,encoding:'utf8',timeout:90000});
  if (result.error) throw result.error;
  if(pass) assert.equal(result.status,0,result.stderr);
  else assert.notEqual(result.status,0,'Expected the command to stop');
  return result;
};
const install=file('scripts','install.mjs');
const codex='.agents',claude='.claude';
const target=(folder,host)=>join(folder,host,'skills','tibyan');
try {
  mkdirSync(home);mkdirSync(course);
  launch([install,'both','--project',course]);
  for(const host of [codex,claude]) {
    const path=target(course,host);
    assert.match(readFileSync(join(path,'SKILL.md'),'utf8'),/^---\nname: tibyan\n/);
    assert.match(readFileSync(join(path,'agents','openai.yaml'),'utf8'),/\$tibyan/);
    launch([join(path,'scripts','manifest.mjs')]);
    const script=join(path,'scripts','render.mjs'), out=join(course,'Output '+host);
    launch([script,'--demo',out]);
    for(const ext of ['json','html','pptx'])assert(readFileSync(join(out,'lesson.'+ext)).length>500);
    const json=join(out,'lesson.json');
    const before=readFileSync(json);
    launch([script,'--demo',out],false);
    assert.deepEqual(readFileSync(json),before);
  }
  launch([install,'claude']);
  const pinned=join(target(home,claude),'SKILL.md');
  writeFileSync(pinned,'preserve local changes');
  launch([install,'both'],false);
  assert.equal(readFileSync(pinned,'utf8'),'preserve local changes');
  assert(!existsSync(target(home,codex)));
  launch([install,'codex']);
  launch([install,'invalid'],false);
  const folder=join(course,'Invalid output');
  const bad=join(course,'bad input.json');
  writeFileSync(bad,'{"views":[]}');
  launch([file('scripts','render.mjs'),bad,folder],false);
  assert(!existsSync(folder));
  console.log('Both hosts, user and project copies, paths with spaces, demo exports, input checks and overwrite protection passed.');
}finally{
  rmSync(temp,{recursive:true,force:true});
}
