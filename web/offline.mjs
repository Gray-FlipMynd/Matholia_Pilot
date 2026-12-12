import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
process.chdir('dist');
const digest=createHash('sha256');
function list(dir){
  return readdirSync(dir,{withFileTypes:true}).flatMap(f=>{
    const path=join(dir,f.name);
    return f.isDirectory()?list(path):[path.replaceAll('\\','/')];
  });
}
const files=list('.').sort();
for(const path of files) digest.update(path).update(readFileSync(path));
const manifest=['./',...files.filter(f=>f!=='sw.js').map(f=>'./'+f)];
writeFileSync('sw.js',readFileSync('sw.js','utf8').replace('__BUILD_ID__',digest.digest('hex').slice(0,20))
 .replace('/*BLOOM_FILES*/ []',JSON.stringify(manifest)));
