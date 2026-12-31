import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {simplify,divide} from './text.mjs';

const hashes={
  '0365':'7f29b085d35cc26634c68f1ea9c46d21595f4b22616b012ed519929e2328766f',
  '0366':'9212d76f1e3ae26311b224c614add46da85a5f7bf34a4d32b4683211201f6b72'
};
const script=fileURLToPath(new URL('./pure.py',import.meta.url));
const originals=JSON.parse(execFileSync('python3',[script],{encoding:'utf8'}));
export function pureSimplify(s){
  // Preserve 乾 in proper names. Use familiar forms for the absent glyph and rare variants.
  const line=simplify(s).replaceAll('𪎊','麨').replaceAll('𫄨','絺').replaceAll('车𤦲','砗磲')
    .replaceAll('目干连','目乾连').replaceAll('干陀诃提','乾陀诃提');
  assert.equal([...line].length,[...s].length);
  return line;
}
export function readPure(code){
  const xml=readFileSync(new URL('./T12n'+code+'.xml',import.meta.url),'utf8');
  assert.equal(createHash('sha256').update(xml).digest('hex'),hashes[code]);
  const header=xml.match(/<teiHeader>[\s\S]*?<\/teiHeader>/)[0];
  const original=originals[code];
  const lines=original.map(pureSimplify);
  const paragraphs=lines.flatMap((line,source)=>divide(line).map((text,i)=>({source,text,start:i===0})));
  assert.equal(paragraphs.map(p=>p.text).join(''),lines.join(''));
  return {header,original,lines,paragraphs};
}
