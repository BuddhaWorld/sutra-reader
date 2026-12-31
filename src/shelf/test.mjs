import assert from 'node:assert/strict';
import {readFileSync as read,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const load=name=>read(path.join(root,name),'utf8');
const catalog=load('library.html');
const books=JSON.parse(catalog.match(/id="bw-books" type="application\/json">([^<]+)/)[1]);
assert(catalog.includes('id="bw-popular"'));
assert(catalog.includes('bw.shelf.order'));
const ids=new Map(books.map(b=>[b.id,b]));
const raws=readdirSync(path.join(here,'editions'));
assert.equal(books.length,169);assert.equal(ids.size,books.length);
assert.equal(new Set(books.map(b=>b.file)).size,books.length);
assert.equal(books.filter(b=>b.excerpt).length,10);
assert.equal(books.filter(b=>b.white).length,8);
for(const id of '0360 0365 0366 0293:40 0945:nian 1524 0361 0362 0310:5 0363'.split(' '))assert(ids.has(id));
for(const [id,n] of [['1909',10],['0262',7],['0945',10],['0360',2],['0293',40],['0279',80],['0310',120]])assert.equal(ids.get(id).count,n);
assert.equal(ids.get('0262').points.length,28);
assert.equal(ids.get('0360').points.filter(([s])=>/^第\S+愿/.test(s)).length,48);
const keeps=new Map();
let chars=0,volumes=0,unmarked=0,translated=0;
for(const b of books){
 const html=load(b.file);
 assert(html.includes("const service='https://buddhaworld-reading.ziyanggong6.chatgpt.site'"),b.id);
 assert(html.includes("addEventListener('pagehide',leave)"),b.id);
 assert(html.includes('href="library.html"'));
 assert(!/@[A-Z]+@/.test(html),b.file);
 assert(!/<(?:link|script|img)[^>]*(?:href|src)="https?:/i.test(html));
 assert(!html.includes('\uFFFD'));
 if(!b.excerpt){chars+=b.chars;volumes+=b.count}
 const raw=html.match(/id="scripture">([^<]+)/)?.[1];
 if(!raw){assert(['0412','0365','0366'].includes(b.id));translated+=(html.match(/<aside class="gloss"/g)||[]).length;continue}
 const src=raws.find(x=>x.endsWith('n'+b.id.split(':')[0]+'.xml.gz'));
 const header=gunzipSync(read(path.join(here,'editions',src))).toString('utf8').match(/<teiHeader>[\s\S]*?<\/teiHeader>/)[0];
 assert(html.includes(header),b.id);
 const {base,vols}=JSON.parse(raw);
 assert.equal(vols.length,b.count);
 const anchors=new Set();let count=0;
 for(const [k,v] of vols.entries()){
   let n=0;
   for(const [type,s,c,part,guide,meaning] of v.lines){
     assert(s.trim());
     if(type==='h'){if(b.id==='0262')assert(guide);continue}
     n++;anchors.add('p'+(k+1)+'-'+n);
     if(b.white)assert(meaning,b.id+'/'+n);
     if(meaning&&!b.excerpt)translated++;
     if(!b.excerpt&&['0293','0945','1060','0262','0310','0279','1521'].includes(b.id))keeps.set(b.id+'-'+(k+1),(keeps.get(b.id+'-'+(k+1))||'')+s);
     const text=Array.from(s),changes={};
     assert.equal(c.length%2,0);
     for(let j=0;j<c.length;j+=2){
       assert(c[j]<text.length);
       changes[c[j]]=c[j+1];
     }
     for(let j=0;j<text.length;j++){
       if(!/\p{Script=Han}/u.test(text[j]))continue;
       count++;assert(text[j] in base,b.id);
       const tone=changes[j]??base[text[j]];
       assert.equal(typeof tone,'string');
       assert(!/\p{Script=Han}|[<>&]/u.test(tone));
       if(!tone&&!b.excerpt)unmarked++;
     }
   }
   assert(n>0);
 }
 assert.equal(count,b.chars);
 for(const [,id] of b.points)assert(anchors.has(id),b.id+' '+id);
}
for(const [id,n] of Object.entries({'0293:40':40,'0945:nian':5,'0945:ear':6,'0945:spell':7,'0262:25':7,'1060:bei':1,'0310:5':17,'0279:11':14,'0279:12':14,'1521:yi':5})){
 const b=ids.get(id),raw=JSON.parse(load(b.file).match(/id="scripture">([^<]+)/)[1]);
 raw.vols.forEach((v,k)=>assert(keeps.get(id.split(':')[0]+'-'+(n+k)).includes(v.lines.filter(r=>r[0]!=='h').map(r=>r[1]).join('')),id));
}
assert.equal(volumes,1237);assert.equal(chars,9980455);assert.equal(translated,625);
console.log('全库检查通过',books.length,'项',volumes,'卷',chars,'正文汉字',unmarked,'处生僻字缺音',translated,'段白话（选篇去重）');
