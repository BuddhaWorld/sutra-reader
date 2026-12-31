import {readPure} from './pure.mjs';
import {library,order,groups} from './library.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {chapters,header,markup} from './text.mjs';
const load=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const numbers=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三'];
import {sprite,icon,iconTags} from './icons.mjs';
function translations(id,expected){
  const lines=load('vernacular/'+id+'.txt').trim().split(/\r?\n/);
  assert.equal(lines.length,expected,id+' 白话段数与原文不符');
  assert(lines.every(s=>s.trim()&&!/[<>&]/.test(s)));
  return lines;
}
function section(code,num,title,volume,texts,meanings,labels,footer){
  const book=library[code];
  const paras=texts.map((text,i)=>{
    const id='p'+num+'-'+(i+1), label=labels?.[i]||title;
    return '<p id="'+id+'" data-label="'+label+'">'+markup(text,code)+'</p><aside class="gloss" id="v'+id+'" aria-label="白话意译"><b>白话</b>'+meanings[i]+'</aside>';
  }).join('\n');
  return `<section class="chapter" id="ch${num}" data-name="${title}" data-volume="${volume}" aria-labelledby="h${num}">
    <div class="chapter-head">
      <div class="vol">${code==='0412'?book.title+' · 卷'+volume:'净土三经 · 一卷'}</div>
      <h1 id="h${num}" tabindex="-1">${markup(title,code)}</h1>
      <div class="author">${book.author}</div>
      <div class="ornament">${icon('lotus')}</div>
    </div>
    <div class="passages">${paras}</div>
    <footer>${footer}</footer>
  </section>`;
}
function dizang(){
  const sections=chapters.map((c,i)=>{
    const v=translations('0412-'+c.num,c.paragraphs.length);
    const next=i===12?'<button data-step="start">回到卷首</button>':'<button data-step="next">下一品 '+icon('right')+'</button>';
    const prev=i?'<button data-step="prev">'+icon('left')+' 上一品</button>':'<span></span>';
    return section('0412',c.num,c.title,c.volume,c.paragraphs,v,null,prev+'<button class="middle" data-action="contents">第'+numbers[i]+'品 · 共十三品</button>'+next);
  }).join('\n');
  const toc=chapters.map((c,i)=>(i===0||i===6?'<div class="group"><span>卷'+c.volume+'</span></div>':'')+
    '<a data-chapter="'+c.num+'" href="#ch'+c.num+'" aria-label="'+c.title+'"><span>'+String(c.num).padStart(2,'0')+'</span>'+c.title.split('品第')[0]+'品</a>').join('\n');
  return {sections,toc,header};
}
function pureLand(code){
  const {header,paragraphs}=readPure(code);
  const labels=new Map();
  function jump(source,name,no){
    const i=paragraphs.findIndex(p=>p.source===source);
    assert(i>=0);
    labels.set(source,name);
    const id='p1-'+(i+1);
    return '<a href="#read-'+id+'" data-point="'+id+'">'+(no?'<span>'+String(no).padStart(2,'0')+'</span>':'')+name+'</a>';
  }
  const toc=groups[code].map(([name,items])=>'<div class="group"><span>'+name+'</span></div>'+
    items.map(([s,t,more],i)=>jump(s,t,name==='十六观'?i+1:0)+(more?'<div class="grades">'+more.map(([s,t])=>jump(s,t)).join('')+'</div>':'')).join('')).join('\n');
  let current='';
  const names=paragraphs.map(p=>current=labels.get(p.source)||current);
  const footer='<button data-action="up">[[up]] 回到卷首</button><button class="middle" data-action="contents">目录</button><button data-action="library">换经 [[book]]</button>';
  const sections=section(code,1,library[code].title,'一',paragraphs.map(p=>p.text),translations(code,paragraphs.length),names,footer);
  return {toc,sections,header};
}
for(const code of order){
  const book=library[code], isDz=code==='0412';
  const {toc,sections,header}=isDz?dizang():pureLand(code);
  const books=order.map(c=>{
    const b=library[c];
    return '<a href="'+b.file+'"'+(c===code?' aria-current="page"':'')+'>[[lotus]]<div><strong>'+b.title+'</strong><small>'+b.summary+'</small></div>'+(c===code?'[[check]]':'[[right]]')+'</a>';
  }).join('');
  const vars={CODE:code,FILE:book.file,SHORT:book.short,TITLE:book.title,SUMMARY:book.summary,TOC:book.toc,UNIT:isDz?'本品':'本经',
    RESTART:isDz?'从第一品开始阅读':'从卷首开始阅读',AUTHOR:book.author,DESC:book.desc,LIBRARY:books,
    CSS:load('style.css'),HEADER:header,ICONS:sprite,CONTENTS:toc,CHAPTERS:sections,JS:load('reader.js')+'\n'+load('live.js')};
  const html=load('page.html').replace(/@([A-Z]+)@/g,(_,key)=>{assert(key in vars,key);return vars[key]});
  writeFileSync(new URL('../'+book.file,import.meta.url),iconTags(html));
  console.log(book.title+' · '+(html.match(/<ruby>/g)??[]).length+' 处注音 · '+(html.match(/<aside class="gloss"/g)??[]).length+' 段白话');
}
