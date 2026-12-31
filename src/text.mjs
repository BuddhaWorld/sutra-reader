import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {Converter} from 'opencc-js';
import {pronounce} from './pronunciation.mjs';
import assert from 'node:assert/strict';
const file=readFileSync(new URL('T13n0412.xml',import.meta.url),'utf8');
export const header=file.match(/<teiHeader>[\s\S]*?<\/teiHeader>/)[0];
const sha=createHash('sha256').update(file).digest('hex');
assert.equal(sha,'d902a9fd2fc33f6042e893e6b059f8ab0a01218234363d13005d36f723f84520');
const script=new URL('extract.py',import.meta.url);
export const original=JSON.parse(execFileSync('python3',[decodeURIComponent(script.pathname)],{encoding:'utf8'}));
const convert=Converter({from:'tw',to:'cn'});
// Common forms for uncommon variants and extension characters with limited font support.
export const forms={'𨪏鏫':'蒺藜','𫓧':'斧','彊':'强','鬪':'斗','麁':'粗','毘':'毗','隣':'邻','婬':'淫','辠':'罪','悋':'吝','旛':'幡','尫':'尪','羗':'羌','鼈':'鳖','氷':'冰','勅':'敕','惛':'昏','啗':'啖','鞞':'鞞'};
export function simplify(s){
  let t=convert(s);
  for (const [from,to] of Object.entries(forms))t=t.replaceAll(from,to);
  assert.equal([...t].length,[...s].length);
  return t;
}
// Insert layout breaks only at phrase boundaries. Preserve the wording and punctuation.
export function divide(text){
  const blocks=[];
  let line='';
  for(const part of text.match(/[^。！？；]+[。！？；]*[」』]*/gu)??[text]){
    if(line.length>=55&&line.length+part.length>105){blocks.push(line);line=''}
    line+=part;
  }
  if(line)blocks.push(line);
  assert.equal(blocks.join(''),text);
  return blocks;
}
export const chapters=original.map((ch,j)=>{
  const paragraphs=ch.paragraphs.flatMap(p=>divide(simplify(p)));
  return {num:j+1,volume:ch.volume==='1'?'上':'下',title:simplify(ch.title),paragraphs};
});
export function markup(text,book){
  const tones=pronounce(text,book);
  const parts=[];
  let prefix='';
  const chars=[...text];
  for(const [i,ch] of chars.entries()){
    if(tones[i]){
      let end='';
      while(i+1+end.length<chars.length&&'，。；：！？、」』——'.includes(chars[i+1+end.length]))end+=chars[i+1+end.length];
      const char='<ruby>'+ch+'<rt aria-hidden="true">'+tones[i]+'</rt></ruby>';
      parts.push(prefix||end?'<span class="unit">'+prefix+char+end+'</span>':char);
      prefix='';
    }else if('「『'.includes(ch))prefix+=ch;
  }
  const html=parts.join('');
  assert.equal(html.replace(/<rt[^>]*>.*?<\/rt>/g,'').replace(/<[^>]+>/g,''),text);
  return html;
}
