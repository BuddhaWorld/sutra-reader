import path from 'node:path';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {pinyin} from 'pinyin-pro';
import {iconTags,sprite} from '../icons.mjs';
const load=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const order='1909 0945 0262 0360 0412 0251 0235 0365 0366 0293:40 0945:nian 1524 0262:25 0450 1060:bei 0279 2008 0779 1910 0945:spell 0842 0475 0368 0279:11 0685 0389 0600 0784 0361 0362 0310:5 0363 0364 0367 1762 1819 1753 1958 1961'.split(' ');
export function catalog(dir,books,summary){
 const rank=id=>{const i=order.indexOf(id);return i<0?1e3:i};
 const groups=[...new Set(books.map(b=>b.category))];
 books.sort((a,b)=>rank(a.id)-rank(b.id));
 for(const b of books){
   const aliases=[b.short,b.title,...b.alias.split(' ')];
   const expanded=new Set();
   for(const t of aliases){
    const list=pinyin(t,{type:'array',toneType:'none',surname:'off'}).map(x=>x==='ü'?'v':x.replaceAll('ü','v'));
    expanded.add(list.join(''));expanded.add(list.map(x=>x[0]).join(''));
    const custom=[...list];
    for(const [word,py] of Object.entries({'地藏':'di zang','般若':'bo re','行愿':'heng yuan','大乘':'da sheng','楞伽':'leng qie','阿弥陀':'a mi tuo'})){
      const at=t.indexOf(word);
      if(at>=0)custom.splice(at,word.length,...py.split(' '));
    }
    expanded.add(custom.join(''));expanded.add(custom.map(x=>x[0]).join(''));
   }
   b.words=[...expanded].join(' ');
 }
 const css=load('shelf.css'),js=load('../live.js')+'\n'+load('shelf.js');
 const fragment=iconTags(load('shelf.html')).replace('@CATEGORIES@',groups.map(g=>'<option>'+g+'</option>').join('')).replace('@COUNT@',summary.items).replace('@BOOKS@',JSON.stringify(books).replaceAll('<','\\u003c'));
 const standalone=load('library.html').replace('@CSS@',css).replace('@SPRITE@',sprite).replace('@SHELF@',()=>fragment).replace('@SCRIPT@',()=>js);
 writeFileSync(path.join(dir,'library.html'),standalone);
 const home=path.resolve(dir,'../homepage/index.html');
 if(existsSync(home)){
   const text=readFileSync(home,'utf8');
   if(text.includes('<!-- shelf:start -->')){
    writeFileSync(home,text.replace(/<!-- shelf:start -->[\s\S]*?<!-- shelf:end -->/,()=>'<!-- shelf:start -->\n'+sprite+'\n'+fragment+'\n<!-- shelf:end -->'));
    writeFileSync(path.join(home,'../shelf.css'),css);
    writeFileSync(path.join(home,'../shelf.js'),js);
   }
 }
}
