import {readFileSync,writeFileSync} from 'node:fs';
import {chapters,header,markup} from './text.mjs';
const load=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const numbers=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三'];
const icons={
  lotus:'<path d="M12 20C5 20 2.5 16 1 10c6 .5 9 3 11 10Zm0 0c7 0 9.5-4 11-10-6 .5-9 3-11 10Zm0-1c-4.2-4.2-4.5-10.1 0-16 4.5 5.9 4.2 11.8 0 16ZM4.9 10.8 4.2 6a16 16 0 0 1 4.9 3m5.8 0c1.6-1.4 3.1-2.4 4.9-3l-.7 4.8M4 20c4 2.1 12 2.1 16 0"/>',
  list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h.8M3 12h.8M3 19h.8"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  bookmark:'<path d="M6 3.5h12v17l-6-4-6 4z"/>',
  add:'<path d="M6 3.5h12v17l-6-4-6 4zM12 6.8v6m-3-3h6"/>',
  settings:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/>',
  book:'<path d="M2 5q5-2 10 1.3Q17 3 22 5v14q-5-2-10 1.3Q7 17 2 19zM12 6.3v14"/>',
  moon:'<path d="M20.8 14.7A9 9 0 0 1 9.3 3.2 9 9 0 1 0 20.8 14.7Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  cross:'<path d="m6 6 12 12M6 18 18 6"/>', left:'<path d="m14 5-7 7 7 7"/>', right:'<path d="m10 5 7 7-7 7"/>',
  up:'<path d="m5 14 7-7 7 7"/>',
  focus:'<path d="M9 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
const sprite='<svg aria-hidden="true" style="display:none" xmlns="http://www.w3.org/2000/svg">'+Object.entries(icons).map(([key,path])=>'<symbol id="i-'+key+'" viewBox="0 0 24 24">'+path+'</symbol>').join('')+'</svg>';
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const iconTags=s=>s.replace(/\[\[([a-z]+)\]\]/g,(_,name)=>{if(!icons[name])throw Error(name);return icon(name)});
const sections=chapters.map((c,i)=>{
  const paras=c.paragraphs.map((line,p)=>'<p id="p'+c.num+'-'+(p+1)+'">'+markup(line)+'</p>').join('\n');
  const next=i===12?'<button data-step="start">回到卷首</button>':'<button data-step="next">下一品 '+icon('right')+'</button>';
  return `<section class="chapter" id="ch${c.num}" data-name="${c.title}" data-volume="${c.volume}" aria-labelledby="h${c.num}">
  <div class="chapter-head">
    <div class="vol">地藏菩萨本愿经 · 卷${c.volume}</div>
    <h1 id="h${c.num}" tabindex="-1">${markup(c.title)}</h1>
    <div class="author">唐 · 于阗国三藏沙门实叉难陀 译</div>
    <div class="ornament">${icon('lotus')}</div>
  </div>
  <div class="passages">${paras}</div>
  <footer>${i?'<button data-step="prev">'+icon('left')+' 上一品</button>':'<span></span>'}<button class="middle" data-action="contents">第${numbers[i]}品 · 共十三品</button>${next}</footer>
  </section>`;
}).join('\n');
const toc=chapters.map((c,i)=>(i===0||i===6?'<div class="group"><span>卷'+c.volume+'</span></div>':'')+
  '<a data-chapter="'+c.num+'" href="#ch'+c.num+'" aria-label="'+c.title+'"><span>'+String(c.num).padStart(2,'0')+'</span>'+c.title.split('品第')[0]+'品</a>').join('\n');
const html=load('page.html').replace('@CSS@',()=>load('style.css')).replace('@HEADER@',()=>header).replace('@ICONS@',sprite)
 .replace('@CONTENTS@',toc).replace('@CHAPTERS@',()=>sections).replace('@JS@',()=>load('reader.js'));
writeFileSync(new URL('../index.html',import.meta.url),iconTags(html));
console.log('十三品已生成，共 '+(html.match(/<ruby>/g)??[]).length+' 处注音。');
