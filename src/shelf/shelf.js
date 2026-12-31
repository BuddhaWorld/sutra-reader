(()=>{
 'use strict';
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const books=JSON.parse($('#bw-books').textContent),single=document.documentElement.classList.contains('bw-single'),local=location.protocol==='file:';
 const path=single?'':local?'../sutra-reader/':'/sutra-reader/';
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const store=(k,d)=>{try{localStorage.setItem(k,JSON.stringify(d))}catch{}};
 const state=new URLSearchParams(location.search),q=$('#bw-q'),cat=$('#bw-category'),grid=$('#bw-grid'),more=$('.bw-more'),empty=$('.bw-empty');
 const stats=window.bwStats,rank=$('#bw-popular'),rankInfo=$('#bw-rank-info'),sortKey='bw.shelf.order';
 let popular=state.has('sort')?state.get('sort')==='clicks':read(sortKey,'default')==='clicks';
 let counts=null,waiting=stats.hosted;
 rank.disabled=false;
 if(!stats.hosted){
   rank.querySelector('span').textContent='本机点击';
   rank.title='按此浏览器本地累计点击量排列，再点恢复默认排序';
 }
 const groups={
   five:'0360 0365 0366 0293:40 0945:nian 1524',
   versions:'0360 0361 0362 0310:5 0363',
   dizang:'0412 0411 0839',
   usual:'0251 0235 0412 0366 0262:25 0450 0360 0365 0293:40 0945:nian 1060:bei 0945:spell 0368 1909 1910 0779 0389 0685 0784 0600 0279:11 2014 2010 1524'
 };
 const info={five:'净土三经、普贤行愿品、念佛圆通章和往生论。两篇选文也能在对应的整部经里查到。',versions:'按汉、吴、曹魏、唐、宋列出五种译本。唐译为《大宝积经》第五会。',short:'正文不超过三千字，含独立选篇。',white:'选中经句可读本段白话。轻点工具栏的「译」可逐段对照。',favorites:'收藏保存在当前浏览器中。',recent:'按最近打开的时间排列，点书名可接着读。',pure:'收录净土五经一论、异译、会集本、礼赞和历代论疏，另收与念佛及其他净土有关的经文。'};
 const favKey='bw.shelf.stars',stars=new Set(read(favKey,[])),size=18;
 const filterNames=$$('[data-filter]').map(b=>b.dataset.filter);
 let filter=filterNames.includes(state.get('set'))?state.get('set'):'all',mode=read('bw.shelf.view','tiles'),limit=Math.min(books.length,Math.max(size,Number(state.get('n'))||size));
 q.value=(state.get('q')||'').slice(0,60);
 cat.value=Array.from(cat.options).some(o=>o.value===state.get('cat'))?state.get('cat'):'';
 if(single&&local)for(const link of $$('[data-home]'))link.href='../homepage/index.html';
 const pos=b=>read('lotus.t'+b.code+'.v1.position',null);
 const group=(b,k)=>groups[k].split(' ').includes(b.id);
 function match(b){
  if(cat.value&&cat.value!==b.category)return false;
  if(groups[filter])return group(b,filter);
  switch(filter){
    case 'pure':return b.category.startsWith('净土')||['1984','1982'].includes(b.id);
    case 'repent':return b.category==='忏法';
    case 'lengyan':return b.category==='楞严'||b.id==='0945:nian';
    case 'fahua':return b.category==='法华';
    case 'huayan':return b.category==='华严'||b.id==='0293:40';
    case 'short':return b.chars<=3000;
    case 'white':return b.white;
    case 'favorites':return stars.has(b.id);
    case 'recent':return !!b.pos;
    default:return true;
  }
 }
 const zh='零一二三四五六七八九';
 function decode(s){
  if(Number(s))return Number(s);
  if(s==='上')return 1;if(s==='下')return 2;
  let n=0,d=0;
  for(const c of s){if(c==='十'||c==='百'){n+=(d||1)*(c==='十'?10:100);d=0}else d=zh.indexOf(c)}
  return n+d;
 }
 const norm=s=>s.toLowerCase().replace(/[《》〈〉「」·\s]/g,'').replaceAll('經','经').replaceAll('華','华').replaceAll('嚴','严').replaceAll('淨','净').replaceAll('壽','寿').replaceAll('無','无').replaceAll('觀','观').replaceAll('彌','弥').replaceAll('陀經','陀经');
 const elem=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el};
 const glyph=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 function link(b){
   const a=elem('a','bw-book');
   const label=b.short;
   a.href=path+b.file+(b.jump?'#read-'+b.jump:'');
   a.dataset.bookId=b.id;
   a.title=b.title+' · '+b.by;
   const cover=elem('span','bw-cover');
   cover.setAttribute('aria-hidden','true');
   cover.innerHTML=glyph(['bw-flower','bw-tower','bw-sun'][b.idx%3]);
   cover.append(elem('i','bw-thread'),elem('b','bw-slip',label.length<=7?label:label.slice(0,6)+'…'));
   const desc=elem('div','bw-txt'),small=elem('div','bw-meta');
   const head=elem('h3','bw-name',label);
   const normal=b.id==='0362'?'吴译大阿弥陀经':label;
   head.textContent=normal;
   if(b.id==='0362')cover.lastChild.textContent='吴译大经';
   const credit=elem('div','bw-author',b.by);
   const meta=b.excerpt?b.info:b.info.split(' · ')[0];
   small.append(elem('span','bw-size',meta));
   if(b.white)small.append(elem('span','bw-tag','逐段白话'));
   else if(b.partial)small.append(elem('span','bw-tag','选段白话'));
   else if(b.guide&&!b.excerpt)small.append(elem('span','bw-tag','导读'));
   const nums=b.chars<10000?b.chars.toLocaleString('zh-CN')+' 字':(b.chars/10000).toFixed(1)+' 万字';
   const msg=b.locator?'直达 '+b.locator:(b.pos&&!b.pos.start||b.pos?.chapter>1)?'续读 '+(b.pos.label||'上次位置'):(b.excerpt?'选篇':b.category)+' · '+nums;
   desc.append(head,credit,small,elem('div',b.locator||msg.startsWith('续读')?'bw-loc read':'bw-loc',msg));
   if(popular&&counts){
     const n=b.visits;
     const tally=elem('span','bw-tally',n.toLocaleString('zh-CN')+' 次点击');
     small.append(tally);
   }
   a.append(cover,desc);
   return a;
 }
 function card(b){
  const item=elem('article','bw-card tone-'+[0,1,2,3,4,5,2,3,0,4,1,5][b.idx%12]);
  if(popular&&counts&&b.visits>0){
    const order=elem('span','bw-place',String(b.place));order.setAttribute('aria-label','第 '+b.place+' 名');
    if(b.place<=3)order.classList.add('winner');
    item.append(order);
  }
  const star=elem('button','bw-star');star.innerHTML=glyph('bw-heart');
  function toggle(){
    const has=stars.has(b.id);star.setAttribute('aria-pressed',has);
    star.title=(has?'取消收藏':'收藏')+'《'+b.short+'》';star.setAttribute('aria-label',star.title);
    $('#bw-saved').textContent=stars.size?' '+stars.size:'';
  }
  toggle();
  star.onclick=()=>{
    if(stars.has(b.id))stars.delete(b.id);else stars.add(b.id);
    store(favKey,[...stars]);toggle();
    if(filter==='favorites')render();
  };
  item.append(link(b),star);
  return item;
 }
 function updateURL(){
  const u=new URL(location.href);
  for(const [k,v] of Object.entries({sort:popular?'clicks':'',set:filter==='all'?'':filter,q:q.value.trim(),cat:cat.value,n:limit>size?limit:''})){
   if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);
  }
  if(!single)u.hash='library';
  try{history.replaceState(null,'',u)}catch{}
 }
 function render(){
  const raw=q.value.trim(),part=raw.match(/(?:第([一二三四五六七八九十百零\d]+)卷|卷第?([一二三四五六七八九十百零上下\d]+)|([上下])卷)$/u);
  const n=part?decode(part[1]||part[2]||part[3]):0;
  const fragments=(part?raw.slice(0,part.index):raw).split(/\s+/).map(norm).filter(Boolean);
  const joined=fragments.join('');
  let results=books.filter((b,i)=>{
    b.idx=i;b.pos=pos(b);b.jump='';b.locator='';b.score=0;
    if(!match(b)||n>b.count)return false;
    if(n){b.jump='ch'+(b.id==='0412'?(n===2?7:1):n);b.locator=part[0]}
    const name=norm(b.short+' '+b.title),full=norm(b.alias+' '+b.category+' '+b.by+' T'+b.id+' '+b.words);
    let search=fragments;
    if(fragments.length===1&&joined.startsWith(norm(b.short))&&joined.length>norm(b.short).length&&!name.includes(joined))search=[norm(b.short),joined.slice(norm(b.short).length)];
    for(const key of search){
      if(name.includes(key)){b.score+=norm(b.short)===key?6:3;continue}
      const point=b.points.find(([name])=>norm(name).includes(key));
      if(point){
        if(!n||point[1].startsWith('p'+n+'-')){b.locator=point[0];b.jump=point[1];b.score+=2}
        else return false;
      }else if(!full.includes(key))return false;
    }
    return true;
  });
  if(filter==='recent')results.sort((a,b)=>b.pos.updated-a.pos.updated);
  else if(filter==='versions'){
    const ids='0361 0362 0360 0310:5 0363'.split(' ');results.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));
  }else if(groups[filter])results.sort((a,b)=>groups[filter].indexOf(a.id)-groups[filter].indexOf(b.id));
  if(raw)results.sort((a,b)=>b.score-a.score);
  rank.setAttribute('aria-pressed',popular);
  rankInfo.hidden=!popular;
  if(popular){
    if(!counts)rankInfo.textContent=waiting?'正在读取全站点击量…':'统计暂不可用，先按默认顺序显示。';
    else{
     for(const b of results)b.visits=counts[b.id]||0;
     results.sort((a,b)=>b.visits-a.visits);
     for(const [i,b] of results.entries())b.place=i&&b.visits===results[i-1].visits?results[i-1].place:i+1;
     const scope=stats.hosted?'全站累计点击':'本机累计点击';
     rankInfo.textContent=results[0]?.visits?scope+'由多到少排列，同次数并列。再次点按可恢复默认排序。':scope+'暂无记录，先按默认顺序显示。';
    }
  }
  for(const button of $$('[data-filter]'))button.setAttribute('aria-pressed',filter===button.dataset.filter);
  for(const button of $$('[data-view]'))button.setAttribute('aria-pressed',mode===button.dataset.view);
  grid.classList.toggle('as-rows',mode==='rows');
  grid.replaceChildren(...results.slice(0,limit).map(card));
  const count=results.length;
  $('#bw-count').textContent=(raw?'匹配 ':'')+count+' 项';
  $('.bw-stat').textContent=count===books.length?'共 '+count+' 项':count+' / '+books.length+' 项';
  $('#bw-saved').textContent=stars.size?' '+stars.size:'';
  const des=$('#bw-description');des.textContent=popular&&['recent','versions'].includes(filter)?'':info[filter]||'';des.hidden=!count||!des.textContent;
  empty.hidden=count>0;
  empty.querySelector('p').textContent=filter==='favorites'&&!stars.size?'点书名旁的爱心，把常读的经文收藏在这里。':filter==='recent'&&!raw&&!cat.value?'读过的经文会出现在这里。':'没有找到相符的经目，试试其他书名或部类。';
  more.hidden=limit>=count;
  more.innerHTML='再看 '+Math.max(0,Math.min(size,count-limit))+' 项 '+glyph('i-right');
 }
 const change=()=>{limit=size;updateURL();render()};
 for(const b of $$('[data-filter]'))b.onclick=()=>{filter=b.dataset.filter;cat.value='';q.value='';change()};
 for(const b of $$('[data-view]'))b.onclick=()=>{mode=b.dataset.view;store('bw.shelf.view',mode);render()};
 rank.onclick=()=>{
   popular=!popular;
   store(sortKey,popular?'clicks':'default');
   change();
 };
 function record(e){
   if(e.defaultPrevented||!(e.type==='click'?e.button===0:e.button===1))return;
   const a=e.target.closest('a[data-book-id]');
   if(a)stats.click(a.dataset.bookId);
 }
 grid.addEventListener('click',record);
 grid.addEventListener('auxclick',record);
 cat.onchange=()=>{filter='all';change()};
 q.oninput=change;
 more.onclick=()=>{const from=limit;limit+=size;updateURL();render();grid.children[from]?.querySelector('a')?.focus({preventScroll:true})};
 $('#bw-reset').onclick=()=>{filter='all';q.value='';cat.value='';change()};
 addEventListener('keydown',e=>{
   if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.isComposing&&document.activeElement!==q){e.preventDefault();q.focus();q.select()}
 });
 grid.onpointermove=e=>{
  const el=e.target.closest('.bw-card');
  if(!el||e.pointerType==='touch'||document.body.classList.contains('paused')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const r=el.getBoundingClientRect();
  el.style.setProperty('--mx',e.clientX-r.x+'px');el.style.setProperty('--my',e.clientY-r.y+'px');
 };
 addEventListener('pageshow',e=>{if(e.persisted)render()});
 addEventListener('storage',e=>{
   if(e.key===favKey){stars.clear();for(const id of read(favKey,[]))stars.add(id);render()}
   else if(e.key===sortKey){popular=read(sortKey,'default')==='clicks';updateURL();render()}
   else if(e.key?.endsWith('.v1.position')&&filter==='recent')render();
 });
 if(stats.hosted){
   const about=elem('a','','共读统计与说明');
   about.href='https://buddhaworld-reading.ziyanggong6.chatgpt.site/';about.target='_blank';about.rel='noreferrer noopener';
   $('#bw-stats-link').append(' · ',about);
 }
 stats.subscribe(next=>{
   const before=counts;waiting=false;counts=next;
   if(popular&&(next===null||!before||books.some(b=>before[b.id]!==next[b.id]))){
     const focused=document.activeElement?.closest('.bw-card');
     const target=focused?.querySelector('.bw-book')?.dataset.bookId;
     const star=document.activeElement?.classList.contains('bw-star');
     render();
     if(target){
       const a=grid.querySelector('[data-book-id="'+target+'"]');
       (star?a?.nextElementSibling:a)?.focus({preventScroll:true});
     }
   }
 });
 render();
})();
