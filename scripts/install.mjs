// Install only files listed in this release's manifest, without invoking a shell or a network service.
import { readFileSync, writeFileSync, mkdirSync, lstatSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve, relative, isAbsolute } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const base = fileURLToPath(new URL('../', import.meta.url));
const slash = 'tibyan';
const [host, mode='--user', project, ...rest] = process.argv.slice(2);
const usage = 'Usage: node scripts/install.mjs codex|claude|both [--user | --project [existing-directory]]';
if (host === '--help') { console.log(usage); process.exit(0); }
if (!['codex','claude','both'].includes(host) || !['--user','--project'].includes(mode) ||
    (mode === '--user' && project) || rest.length) {
  console.error(usage); process.exit(2);
}
if (Number(process.versions.node.split('.')[0]) < 24) { console.error('Use Node.js 24.'); process.exit(2); }
const root = mode === '--user' ? homedir() : resolve(project || '.');
const targets = [
  ['codex', '.agents', '$tibyan'],
  ['claude', '.claude', '/tibyan']
].filter(([name]) => host === 'both' || name === host)
 .map(([name,folder,command]) => ({name,command,dest:join(root,folder,'skills',slash)}));
const name = 'INSTALL-MANIFEST.json';
const owned = [];
try {
  const manifest = readFileSync(join(base,name));
  const { files } = JSON.parse(manifest);
  if (!files['SKILL.md'] || !files['scripts/self-test.mjs'] || !files['scripts/render.mjs']) {
    throw new Error('Missing required files in ' + name);
  }
  const verified = [];
  for (const [rel,hash] of Object.entries(files)) {
    const path = join(base,rel);
    if (!/^[\w./@+,\[\]-]+$/.test(rel) || rel.split('/').some(s=>!s || s === '..' || s === '.') ||
        isAbsolute(rel) || relative(base,path).split(/[\\/]/).includes('..')) {
      throw new Error('Unexpected path: ' + rel);
    }
    let item = base;
    for (const piece of rel.split('/')) {
      item = join(item,piece);
      if (lstatSync(item).isSymbolicLink()) throw new Error('Unexpected symbolic link: ' + rel);
    }
    const data = readFileSync(path);
    if (createHash('sha256').update(data).digest('hex') !== hash) {
      throw new Error('The release has changed. Review this file before installing: ' + rel);
    }
    verified.push([rel,data]);
  }
  if (!lstatSync(root).isDirectory()) throw new Error('Choose an existing project directory.');
  for (const {dest} of targets) {
    try {
      lstatSync(dest);
      throw new Error('Already installed: '+dest+' — move or back up the old folder before reinstalling.');
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
    }
  }
  for (const {dest} of targets) {
    mkdirSync(dirname(dest), { recursive: true });
    mkdirSync(dest);
    owned.push(dest);
    for (const [rel,data] of [...verified,[name,manifest]]) {
      const path = join(dest,rel);
      mkdirSync(dirname(path),{recursive:true});
      writeFileSync(path,data,{flag:'wx'});
    }
  }
  for (const {name,dest,command} of targets) {
    console.log('Installed for', name, 'in', dest);
    console.log('In the agent chat, type:', command, 'Explain lecture.pdf in English with Arabic notes.');
  }
} catch (error) {
  for (const dest of owned) rmSync(dest, { recursive:true, force:true });
  console.error(error.message);
  process.exitCode = 1;
}
