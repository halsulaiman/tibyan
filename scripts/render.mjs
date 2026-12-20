// Produce both study formats in a fresh folder. Only explicit paths are passed to Node.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const [lesson, folder, ...extra] = process.argv.slice(2);
const usage = 'Usage: node scripts/render.mjs <lesson.json | --demo> <new-folder>';
if (lesson === '--help') { console.log(usage); process.exit(0); }
if (!lesson || !folder || extra.length) { console.error(usage); process.exit(2); }
const input = lesson === '--demo' ? join(here,'../examples/mean.json') : resolve(lesson);
const dest = resolve(folder);
const done = [];
let created = false;
try {
  const bytes = readFileSync(input);
  const book = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(book?.views) || !book.views.length || book.views.length > 60) {
    throw new Error('Expected a lesson JSON file with 1–60 views. Use Codex or Claude Code to turn notes or a PDF into this structure first.');
  }
  mkdirSync(dirname(dest), { recursive: true });
  mkdirSync(dest, { mode: 0o700 });
  created = true;
  const json = join(dest, 'lesson.json');
  writeFileSync(json, JSON.stringify(book, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  done.push(json);
  for (const [script, ext] of [['combine', 'html'], ['powerpoint', 'pptx']]) {
    const output = join(dest, 'lesson.' + ext);
    execFileSync(process.execPath, [join(here, script + '.mjs'), json, output], { stdio: 'inherit' });
    done.push(output);
  }
  console.log('Created lesson.html, lesson.pptx and lesson.json in', dest);
} catch (error) {
  if (created) {
    for (const file of done) { try { unlinkSync(file); } catch {} }
    try { rmdirSync(dest); } catch {}
  }
  console.error(!created && error.code === 'EEXIST' ? 'Choose a new folder. This path already exists: ' + dest : error.message);
  process.exitCode = 1;
}
