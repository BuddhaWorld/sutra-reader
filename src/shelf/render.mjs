import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {pinyin} from 'pinyin-pro';
import {sprite,iconTags} from '../icons.mjs';
import {library,order} from '../library.mjs';
import {chapters as dizang} from '../text.mjs';
import {guides,translations,lotus} from './guides.mjs';
import {names} from './paths.mjs';
import {catalog} from './catalog.mjs';
import {fixed} from '../pronunciation.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),dir=path.resolve(here,'../..'),data=process.argv[2];
const load=file=>read(path.join(here,file),'utf8');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const json=s=>JSON.stringify(s).replaceAll('<','\\u003c');
const html=load('../page.html'),style=load('../style.css'),script=load('prepare.js')+'\n'+load('../reader.js')+'\n'+load('../live.js'),terms=JSON.parse(load('terms.json'));
const all=[];
const plain=id=>load('../vernacular/'+id+'.txt').trim().split(/\r?\n/);
translations['1524']=plain('1524');
translations['0293:40']=plain('0293-40');
const vows=plain('0360-vows'),rebirth=plain('0360-rebirth');
assert.equal(vows.length,48);assert.equal(rebirth.length,7);
const vowsWhite=vows.map((text,i)=>{
 const vow='第'+numeral(i+1)+'愿。法藏比丘发愿，如果我成佛，'+text;
 return vow+(i===21?'':'若这个愿望不能实现，我就不成正觉。');
});
vowsWhite.splice(22,0,'这些菩萨的行持超出通常各个阶位的修行，当下修习普贤菩萨的德行。若这第二十二愿不能实现，我就不成正觉。');
function numeral(n){
 const d='零一二三四五六七八九';
 if(n<10)return d[n];
 if(n<100)return (n<20?'':d[Math.floor(n/10)])+'十'+(n%10?d[n%10]:'');
 return '一百'+(n===100?'':(n<110?'零':'')+(n>=110&&n<120?'一':'')+numeral(n%100));
}
const parts={
 '0293:40':[40,40,0,Infinity,'普贤菩萨行愿品','《四十华严》卷四十'],
 '0945:nian':[5,5,58,58,'大势至菩萨念佛圆通章','《楞严经》卷五'],
 '0945:ear':[6,6,0,4,'观世音菩萨耳根圆通章','《楞严经》卷六'],
 '0945:spell':[7,7,8,8,'楞严咒','《楞严经》卷七'],
 '1060:bei':[1,1,41,41,'大悲咒','《大悲心陀罗尼经》'],
 '0262:25':[7,7,20,51,'观世音菩萨普门品','《法华经》卷七 · 第二十五品'],
 '0310:5':[17,18,0,Infinity,'无量寿如来会','《大宝积经》第五会'],
 '1521:yi':[5,5,0,102,'易行品','《十住毗婆沙论》卷五 · 第九品'],
 '0279:11':[14,14,0,51,'净行品','《八十华严》卷十四 · 第十一品'],
 '0279:12':[14,15,52,Infinity,'贤首品','《八十华严》第十二品']
};
const keys={
 '0360':{1:{27:'法藏比丘发心',47:'四十八愿',96:'重誓偈'},2:{1:'三辈往生 · 上辈',3:'中辈往生',5:'下辈往生',72:'五恶、五痛、五烧'}},
 '0945':{5:{},6:{0:'观世音菩萨耳根圆通章'}},
 '1524':{1:{0:'愿生偈',13:'五念门',16:'观察国土庄严',25:'观察佛庄严',29:'观察菩萨庄严',33:'回向与善巧方便'}},
 '0779':{1:Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,'第'+numeral(i+1)+'觉']))},
 '0450':{1:Object.fromEntries(Array.from({length:12},(_,i)=>[i+5,'第'+numeral(i+1)+'大愿']))},
 '0293:40':{1:Object.fromEntries([3,6,9,14,16,19,21,23,27,32,44].map((j,i)=>[j,'礼敬诸佛 称赞如来 广修供养 忏悔业障 随喜功德 请转法轮 请佛住世 常随佛学 恒顺众生 普皆回向 重颂'.split(' ')[i]]))}
};
const tones={...fixed,'法华':'fǎ huā','楞严':'léng yán','楞伽':'léng qié','大势至':'dà shì zhì','观无量寿':'guān wú liàng shòu','佛':'fó','行愿':'hèng yuàn','普贤行愿品':'pǔ xián hèng yuàn pǐn','无量寿':'wú liàng shòu','妙法莲华经':'miào fǎ lián huā jīng','般若波罗蜜多心经':'bō rě bō luó mì duō xīn jīng','阿弥陀':'ā mí tuó','往生':'wǎng shēng','三昧':'sān mèi','大乘':'dà shèng','盂兰盆':'yú lán pén','长阿含':'cháng ā hán','弥勒':'mí lè'};
function titleChanges(t){
 const sounds=pinyin(t,{type:'array',nonZh:'spaced',toneSandhi:false,surname:'off'});
 for(const k of Object.keys(tones).sort((a,b)=>a.length-b.length)){
  if(t.includes(k))sounds.splice([...t.slice(0,t.indexOf(k))].length,[...k].length,...tones[k].split(' '));
 }
 return sounds.flatMap((s,i)=>[i,s]);
}
const old=['地藏经 地藏三经 地藏本愿经','观无量寿经 观经 韦提希 十六观 九品往生 净土三经','阿弥陀经 弥陀经 小经 六方诸佛 净土三经'];
for(const [i,code] of order.entries()){
 const b=library[code];
 all.push({id:code,code,title:b.title,short:i?['','观无量寿佛经','阿弥陀经'][i]:b.short,file:b.file,by:b.author,info:b.summary,alias:old[i],category:i?'净土':'地藏与弥勒',count:i?1:2,chars:[16932,7514,1857][i],white:true,points:i?[]:dizang.map(c=>[c.title,'ch'+c.num])});
}
let category='',numVols=4,numChars=26303;
for(const line of load('books.txt').split(/\r?\n/)){
 if(!line)continue;
 if(line.startsWith('# ')){category=line.slice(2);continue}
 const [id,short,...aliases]=line.split(' '),code=id.split(':')[0],piece=parts[id];
 const doc=JSON.parse(read(path.join(data,code+'.json'),'utf8'));
 assert.equal(doc.n,code);
 const range=piece?doc.chapters.slice(piece[0]-1,piece[1]).map((c,k)=>c.filter(r=>(k||r.i>=piece[2])&&r.i<=piece[3])):doc.chapters;
 const title=piece?piece[4]:id==='1909'?'梁皇宝忏':id==='0945'?'楞严经':id==='1524'?'往生论':doc.name;
 const codeKey=id.replace(':','-'),file=(names[id]||'t'+codeKey.toLowerCase())+'.html',by=doc.by.replaceAll('𫖮','顗')||'《大正新修大藏经》';
 const count=range.length,white=!!translations[id],points=[],base={};
 let toc='',chars=0,hIndex=0,words=0,will=0;
 const spec=keys[id]||{};if(id==='0293')spec[40]=keys['0293:40'][1];
 const vols=range.map((rows,k)=>{
  const n=k+1,number=k+(piece?.[0]||1);
  const label=count===1?(piece?'选篇':'卷一'):(count===2&&!piece?'卷'+['上','下'][k]:'卷'+numeral(number));
  const kicker=[piece?.[5]||(id==='1909'?'慈悲道场忏法':id==='1524'?'无量寿经优波提舍':category),count===1?(piece?'选篇':'全一卷'):label].join(' · ');
  toc+='<a class="vol-link" href="#read-ch'+n+'" data-chapter="'+n+'"><span>'+String(n).padStart(2,'0')+'</span>'+escape(count===1?short:label)+'</a>';
  const lines=[];
  let para=0,part='',pending=[];
  const labels=spec[n]||{};
  for(const [j,r] of rows.entries()){
   if(r.h){
    ++hIndex;
    const guide=id==='0262'?lotus[hIndex-1]:'';
    pending.push(r.h);
    lines.push(['h',r.full,r.sounds.flatMap((s,i)=>s?[i,s]:[]),'',guide]);continue;
   }
   if(labels[j])pending.push(labels[j]);
   if(id==='0360'&&k===0&&r.s.includes('设我得佛')){
    will++;pending=['第'+numeral(will)+'愿'+(will===1?' · 四十八愿':'')];
   }
   if(id==='0945'&&k===4&&r.i===58&&rows[j-1]?.i!==58)pending.push('大势至菩萨念佛圆通章');
   if(id==='0945'&&k===6&&r.i===8&&rows[j-1]?.i!==8)pending.push('楞严咒');
   if(id==='1060'&&r.i===41&&rows[j-1]?.i!==41)pending.push('大悲咒');
   ++para;
   if(pending.length){
    part=pending.at(-1);
    const anchor='p'+n+'-'+para;
    for(const heading of pending){
     toc+='<a class="part" data-jump="'+anchor+'" href="#read-'+anchor+'">'+escape(heading)+'</a>';
     points.push([heading,anchor]);
    }
   }
   for(const c of r.s)if(c in doc.base){base[c]=doc.base[c];chars++}
   const entry=[r.t,r.s,r.changes];
   let meaning=translations[id]?.[words];
   if(id==='0945'&&k===4&&r.i===58)meaning=translations['0945:nian'][rows.slice(0,j).filter(a=>a.i===58).length];
   if(id==='0293'&&k===39)meaning=translations['0293:40'][j];
   if(id==='0360'&&k===0&&j>=47&&j<=95)meaning=vowsWhite[j-47];
   if(id==='0360'&&k===1&&j<7)meaning=rebirth[j];
   if(pending.length||meaning)entry.push(pending.length?part:'');
   if(meaning)entry.push('',meaning);
   lines.push(entry);
   pending=[];words++;
  }
  assert(para>0,id);
  return {label,kicker,guide:guides[id]?.[k]||'',lines};
 });
 if(id==='0360')assert.equal(will,48);
 if(id==='0262')assert.equal(hIndex,28);
 if(white)assert.equal(words,translations[id].length,id);
 if(!piece){assert.equal(chars,doc.chars);numChars+=chars;numVols+=count}
 const info=piece?piece[5]:numeral(count)+'卷'+(id==='0262'?' · 二十八品':'');
 const guide=!!guides[id]||id==='0262';
 const rec={id,code:codeKey,title,short,file,by,category,count,chars,info,excerpt:!!piece,partial:!white&&vols.some(v=>v.lines.some(r=>r[5])),alias:[doc.name,...aliases].join(' '),white,guide,points};
 all.push(rec);
 const payload={base,title,titleChanges:titleChanges(title),by,white,vols,terms:white?{}:terms};
 const desc='《大正新修大藏经》T'+code+'《'+escape(doc.name)+'》。'+(piece?'节选自'+piece[5]+'。':'')+'目录中部分段名为方便定位所加。';
 const other=order.map(id=>'<a href="'+library[id].file+'">[[lotus]]<div><strong>'+library[id].title+'</strong><small>'+library[id].summary+'</small></div>[[right]]</a>').join('');
 const vars={CODE:codeKey,FILE:file,TITLE:escape(title),SHORT:escape(short),SUMMARY:escape(info),TOC:count===1?(piece?'选篇':'一卷'):numeral(count)+'卷',UNIT:'本卷',RESTART:'从头开始阅读',AUTHOR:escape(by),DESC:desc,LIBRARY:other,CSS:style,HEADER:doc.header,ICONS:sprite,CONTENTS:toc,CHAPTERS:'<noscript>请启用 JavaScript 以排印本卷汉字与拼音。</noscript><script type="application/json" id="scripture">'+json(payload)+'</script>',JS:script};
 let template=html.replace('/T@CODE@','/T'+code).replace('疑问句末的“不”读 fǒu。','少数生僻字保留原字，缺少可靠读音时留空。咒文按汉字标音，未作梵音转写。').replace('<button class="switchbook" data-action="library">[[book]]换经</button>','<a href="library.html" class="switchbook">[[book]]换经</a>');
 if(!white)template=template.replace('与逐段白话意译','与随文词释').replace('底本、注音与白话说明','底本、注音与词释说明').replaceAll('逐段显示白话译文','显示随文词释与导读').replace('逐段对照译文，或选中经文查看本段白话','展开随文词释，选中经文也可查看').replace('<b>译</b><span>对照</span>','<b>释</b><span>释义</span>').replace('选中经句可查看所在段的白话意译。','选中经句可查看本段已收录的词释或导读，部分段落尚无解释。').replace(/<p>白话部分.+?<\/p>/,'<p>已有词语的浅释及部分篇目的导读由 AI 辅助整理，仅供理解大意，未经法师审定。此本尚无完整逐段白话。请以原经为准。</p>').replaceAll('白话意译','随文释义').replace('关闭译文','关闭释义');
 if(rec.partial)template=template.replace('此本尚无完整逐段白话。','部分章节另附逐段白话，其他段落提供已收录的词释。').replace('已有词语的浅释及部分篇目的导读','白话、词释及导读');
 const page=iconTags(template).replace(/@([A-Z]+)@/g,(_,key)=>{assert(key in vars,key);return vars[key]});
 write(path.join(dir,file),page);
}
assert.equal(all.length,new Set(all.map(b=>b.file)).size);
const summary={items:all.length,vols:numVols,chars:numChars,excerpts:all.filter(x=>x.excerpt).length};
console.log(summary);
catalog(dir,all,summary);
