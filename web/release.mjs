import {cpSync, readFileSync, existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
execFileSync('npm', ['run','build'], {stdio:'inherit'});
const sw = readFileSync('dist/sw.js','utf8');
const files = JSON.parse(sw.match(/const files = (\[.*\]);/)[1]);
for (const path of files) {
  if (!existsSync('dist/'+path)) throw Error('Fehlende Datei '+path);
}
// Preserve the previous bundles for tabs still running the older version.
for (const file of files) if (file !== './' && file !== './index.html') cpSync('dist/'+file,'../'+file);
for (const file of ['index.html','sw.js']) cpSync('dist/'+file,'../'+file);
