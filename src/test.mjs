import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {original,chapters,header,simplify} from './text.mjs';
import {pronounce} from './pronunciation.mjs';
import {readPure,pureSimplify} from './pure.mjs';
import {library,order} from './library.mjs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const plain=s=>s.replace(/<rt[^>]*>[^<]*<\/rt>/g,'').replace(/<[^>]+>/g,'');
const hanCount=s=>(s.match(/\p{Script=Han}/gu)||[]).length;
const bodyCounts={'0412':16932,'0365':7514,'0366':1857};
const paraCounts={'0412':274,'0365':118,'0366':28};
let all=0;
for(const code of order){
  const file=read('../'+library[code].file);
  const isDz=code==='0412',pure=isDz?null:readPure(code);
  assert(file.includes(isDz?header:pure.header));
  assert(!/@[A-Z]+@/.test(file));
  assert(!/<(?:link|script|img)[^>]*(?:href|src)="https?:/i.test(file));
  const entries=[...file.matchAll(/<section class="chapter"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.equal(entries.length,isDz?13:1);
  let n=0,total=0;
  const ids=new Set();
  for(const [i,entry] of entries.entries()){
    const ref=isDz?original[i].paragraphs.map(simplify):pure.original.map(pureSimplify);
    const expected=isDz?chapters[i].paragraphs:pure.paragraphs.map(p=>p.text);
    const name=isDz?'0412-'+(i+1):code;
    const translations=read('vernacular/'+name+'.txt').trim().split(/\r?\n/);
    const passage=entry[1].match(/<div class="passages">([\s\S]*?)<\/div>/)[1];
    const pairs=[...passage.matchAll(/<p id="(p\d+-\d+)" data-label="[^"]+">(.+?)<\/p><aside class="gloss" id="v\1" aria-label="白话意译"><b>白话<\/b>([^<]+)<\/aside>/gu)];
    assert.equal(pairs.length,expected.length,name);
    assert.equal(translations.length,pairs.length);
    const texts=[];
    for(const [j,[,id,html,meaning]] of pairs.entries()){
      assert.equal(id,'p'+(i+1)+'-'+(j+1));
      assert(!ids.has(id));ids.add(id);
      const line=plain(html);texts.push(line);
      assert.equal(line,expected[j],id);
      assert.equal(meaning,translations[j],id);
      assert(hanCount(meaning)>=4&&meaning!==line&&!/待译|待补|PLACEHOLDER/.test(meaning),id);
      assert.equal(hanCount(line),(html.match(/<rt /g)||[]).length,id);
      n+=hanCount(line);total++;
    }
    assert.equal(texts.join(''),ref.join(''));
  }
  assert.equal(n,bodyCounts[code]);assert.equal(total,paraCounts[code]);all+=total;
  for(const [,link] of file.matchAll(/data-point="(p\d+-\d+)"/g))assert(ids.has(link));
  for(const c of order)assert(file.includes('href="'+library[c].file+'"'));
  if(code==='0365'){
    assert.equal((file.match(/data-point="p1-\d+"><span>\d\d<\/span>/g)||[]).length,16);
    for(const [i,par] of [82,87,91,94,97,100,102,106,109].entries()){
      const label='上中下'[Math.floor(i/3)]+'品'+'上中下'[i%3]+'生';
      assert(file.includes('data-point="p1-'+par+'">'+label+'</a>'));
      assert(pure.paragraphs[par-1].text.includes(label+'者'));
    }
  }else if(code==='0366')assert.equal((file.match(/data-point="p1-\d+">.方诸佛/g)||[]).length,6);
  else assert.equal((file.match(/<ruby>/g)||[]).length,17036);
  console.log('T'+code+' · '+n+' 个正文汉字 · '+total+' 段原文、注音、白话与底本头检查通过');
}
assert.equal(all,420);
for(const [key,tone] of Object.entries({'地藏':'dì zàng','释迦牟尼':'shì jiā móu ní','般若':'bō rě','阿弥陀佛':'ā mí tuó fó','阿僧祇':'ā sēng qí','重白':'chóng bái','汝知数不':'rǔ zhī shù fǒu','校量':'jiào liàng','万行':'wàn hèng','安乐':'ān lè','愿乐欲闻':'yuàn yào yù wén','伎乐':'jì yuè','𨪏鏫':'jí lí','普贤':'pǔ xián','兜率':'dōu shuài','供养':'gòng yǎng','大乘':'dà shèng','伽蓝':'qié lán','知苦乐法':'zhī kǔ yào fǎ'}))assert.equal(pronounce(simplify(key)).join(' '),tone,key);
for(const [key,tone] of Object.entries({'阿阇世':'ā shé shì','念佛三昧':'niàn fó sān mèi','无量寿佛':'wú liàng shòu fó','南无阿弥陀佛':'ná mó ā mí tuó fó','七重行树':'qī chóng háng shù','祇树给孤独园':'qí shù jǐ gū dú yuán','舍利弗':'shè lì fú','舍卫国':'shè wèi guó','汝今知不':'rǔ jīn zhī fǒu','迦叶':'jiā shè','阿㝹楼驮':'ā nóu lóu tuó','天雨曼陀罗华':'tiān yù màn tuó luó huā'}))assert.equal(pronounce(key,'0366').join(' '),tone,key);
console.log('十三品、十六观、九品往生、六方诸佛与关键读音检查通过');
