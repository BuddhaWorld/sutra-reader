import {mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url));
const tmp=mkdtempSync(path.join(tmpdir(),'buddha-reader-'));
const invoke=(program,...args)=>execFileSync(program,args,{cwd:here,stdio:'inherit'});
try{
  invoke('python3','extract.py',path.join(tmp,'raw'));
  invoke(process.execPath,'compile.mjs',path.join(tmp,'raw'),path.join(tmp,'books'));
  invoke(process.execPath,'render.mjs',path.join(tmp,'books'));
}finally{
  rmSync(tmp,{recursive:true,force:true});
}
