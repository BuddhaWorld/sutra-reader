(()=>{
'use strict';
const $=(s,base=document)=>base.querySelector(s);
const $$=(s,base=document)=>[...base.querySelectorAll(s)];
const root=document.documentElement, body=document.body, mobile=matchMedia('(max-width:1050px)');
const key='lotus.t'+root.dataset.book+'.v1.', chapters=$$('.chapter'), links=$$('[data-chapter]');
const points=$$('[data-point]'), sections=[...new Set(points.map(a=>a.dataset.point))];
let activePoint='',arrival=0;
const defaults=()=>({theme:'paper',font:'song',size:innerWidth<=760?23:26,gap:'normal',py:true,translate:false,pop:true});
const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(key+name))??fallback}catch{return fallback}};
const write=(name,value)=>{try{localStorage.setItem(key+name,JSON.stringify(value));return true}catch{return false}};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
let prefs={...defaults(),...read('preferences',{})};
let lastLight=read('light','paper'),marks=read('bookmarks',[]),chapter=1,ps=[];
let timer=0,saveTimer=0,raf=0,zen=false,notice=0,cache=null,activeHit=null;
const panel=$('#panel');
const valid=id=>/^p\d+-\d+$/.test(id)&&document.getElementById(id);
if(!Array.isArray(marks))marks=[];
marks=marks.filter(id=>valid(id));
if('scrollRestoration' in history)history.scrollRestoration='manual';
const textOf=p=>{if(!p.dataset.text){let clone=p.cloneNode(true);$$('rt',clone).forEach(n=>n.remove());p.dataset.text=clone.textContent}return p.dataset.text};
function toast(str){
  clearTimeout(notice);const box=$('#message');box.textContent=str;box.hidden=false;
  notice=setTimeout(()=>box.hidden=true,2300);
}
function sync(){
  for(const name of ['theme','font','gap']){
    root.dataset[name]=prefs[name];
    $$('button[data-'+name+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[name]===prefs[name]));
  }
  prefs.size=clamp(+prefs.size||defaults().size,18,40);
  root.style.setProperty('--size',prefs.size+'px');
  root.classList.toggle('plain',!prefs.py);
  $('#pinyin').setAttribute('aria-pressed',!!prefs.py);
  root.classList.toggle('parallel',!!prefs.translate);
  $('#translate').setAttribute('aria-pressed',!!prefs.translate);
  $('#showTranslation').checked=!!prefs.translate;
  $('#selectionTip').checked=!!prefs.pop;
  $('#showPy').checked=!!prefs.py;
  $('#size').value=prefs.size;
  $('#sizeLabel').textContent=prefs.size;
  $('.night').setAttribute('aria-pressed',prefs.theme==='dark');
  $('[data-action=smaller]').disabled=prefs.size<=18;
  $('[data-action=larger]').disabled=prefs.size>=40;
  $('#zen').checked=zen;
  body.classList.toggle('zen',zen);
  $('#return').hidden=!zen;
  $('.focus').setAttribute('aria-pressed',zen);
  if(prefs.theme!=='dark'){lastLight=prefs.theme;write('light',lastLight)}
  write('preferences',prefs);
}
const topMargin=()=>zen?20:$('#top').offsetHeight+18;
function current(){
  const y=topMargin()+Math.min(90,innerHeight*.13);
  // An expanded translation belongs to the paragraph immediately before it.
  return ps.find(p=>(prefs.translate&&p.nextElementSibling?.classList.contains("gloss")?p.nextElementSibling:p).getBoundingClientRect().bottom>y)||ps.at(-1);
}
function position(){
  const p=current(),r=p.getBoundingClientRect(),limit=root.scrollHeight-innerHeight;
  return {chapter,updated:Date.now(),label:p.dataset.label,id:p.id,hash:location.hash,ratio:(topMargin()-r.top)/r.height,start:scrollY<16,bottom:limit>0&&scrollY>=limit-2};
}
function restore(pos){
  if(!pos||pos.start||!valid(pos.id))return scrollTo(0,0);
  if(pos.bottom)return scrollTo(0,root.scrollHeight);
  const rect=valid(pos.id).getBoundingClientRect();
  scrollTo(0,scrollY+rect.top+rect.height*(pos.ratio||0)-topMargin());
}
function keepPlace(fn){
  const pos=position(),p=valid(pos.id),relative=p.getBoundingClientRect().top-topMargin();
  fn();
  if(!pos.start&&relative>0&&!pos.bottom)scrollTo(0,scrollY+p.getBoundingClientRect().top-topMargin()-relative);
  else restore(pos);
  refresh();
}
function configure(fields){keepPlace(()=>{Object.assign(prefs,fields);sync()})}
function highlightSection(target){
  if(!target||activePoint===target)return;
  activePoint=target;
  for(const a of points){
    if(a.dataset.point===target)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  reveal();
}
function refresh(){
  const amount=Math.round(clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight),0,1)*100);
  $('#progress').style.width=amount+'%';
  $('#progress').setAttribute('aria-valuenow',amount);
  const active=marks.includes(current().id);
  $('#pin').classList.toggle('active',active);
  const verb=active?'移除当前段落书签':'添加当前位置书签';
  $('#pin').title=verb;$('#pin').setAttribute('aria-label',verb);
  $('#toTop').hidden=scrollY<innerHeight*.65;
  if(points.length){
    const atEnd=scrollY>=root.scrollHeight-innerHeight-2;
    const jumped=location.hash.replace('#read-','');
    const target=atEnd?(sections.includes(jumped)&&valid(jumped).getBoundingClientRect().top>=topMargin()-1?jumped:sections.at(-1)):
      sections.findLast(id=>valid(id).getBoundingClientRect().top<=topMargin()+5)||sections[0];
    if(pop.hidden)highlightSection(target);
  }
  if(window.updatePart){const target=window.updatePart(chapter,topMargin()+8);if(target)reveal()}
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>write('position',position()),150);
}
function drawer(open){
  body.classList.toggle('drawer',open&&mobile.matches);
  $('.scrim').hidden=!open||!mobile.matches;
  $('#toggle').setAttribute('aria-expanded',mobile.matches?open:!body.classList.contains('fold'));
  if(mobile.matches){
    $('#pages').inert=open;
    $('#top').inert=open;
    $('.float').inert=open;
    if(open){$('.tabtop .x').focus();reveal()}
  }
  if(!open)for(const s of ['#pages','#top','.float'])$(s).inert=false;
}
function contents(){
  if(zen){zen=false;sync()}
  if(mobile.matches)drawer(!body.classList.contains('drawer'));
  else keepPlace(()=>{body.classList.toggle('fold');drawer(false);reveal()});
}
function reveal(){
  const rail=$('.toc'),target=$('.toc [data-jump][aria-current]')||links[chapter-1]||$('.grades [aria-current]')||$('.toc [aria-current]')||points[0];
  if(!target||!rail.clientHeight)return;
  if(target.offsetTop<rail.scrollTop||target.offsetTop+target.offsetHeight>rail.scrollTop+rail.clientHeight)
    rail.scrollTop=target.offsetTop-rail.clientHeight*.48;
}
function clearHit(){
  if(activeHit)$$('.hit',activeHit).forEach(n=>n.classList.remove('hit'));
  activeHit=null;clearTimeout(timer);
}
function goto(num,anchor=null,push=true){
  clearHit();hidePopup();
  chapter=clamp(Number(num)||1,1,chapters.length);
  if(panel.open)panel.close();
  drawer(false);
  chapters.forEach((el,i)=>{el.hidden=i!==chapter-1;links[i]?.removeAttribute('aria-current')});
  links[chapter-1]?.setAttribute('aria-current','page');
  const active=chapters[chapter-1];
  window.renderScripture?.(chapter);
  ps=$$('.passages p',active);
  document.title=chapters.length>1?active.dataset.name+' · '+root.dataset.title:root.dataset.title+' · 简体注音本';
  reveal();
  if(push){
    const hash='#read-'+(typeof anchor==='string'&&valid(anchor)?anchor:'ch'+chapter);
    if(location.hash!==hash)try{history.pushState(null,'',hash)}catch{location.hash=hash}
  }
  clearTimeout(arrival);$('.arrived')?.classList.remove('arrived');
  if(typeof anchor==='string'&&valid(anchor)){
    const p=valid(anchor);
    let heading=p.previousElementSibling;
    if(heading?.classList.contains('guide'))heading=heading.previousElementSibling;
    if(heading?.tagName==='H2'){
      scrollTo(0,scrollY+heading.getBoundingClientRect().top-topMargin());
    }else restore({id:anchor});
    p.classList.add('arrived');arrival=setTimeout(()=>p.classList.remove('arrived'),2300);
  }
  else restore(anchor);
  if(push)$('h1',active).focus({preventScroll:true});
  refresh();
}
function fromHash(initial=false){
  const match=location.hash.match(/^#(?:read-)?(?:ch(\d+)|p(\d+)-(\d+))$/);
  const pos=initial?read('position',null):null;
  const num=match?Number(match[1]||match[2]):Number(pos?.chapter)||1;
  const id=match?.[2]?'p'+match[2]+'-'+match[3]:null;
  const resume=pos&&num===pos.chapter&&valid(pos.id)&&(!location.hash||pos.hash===location.hash);
  goto(num,resume?pos:id,false);
  if(resume&&!pos.start)toast('已续读至'+chapters[chapter-1].dataset.name);
}
function mark(id=current().id,remove=true){
  if(!valid(id))return;
  if(marks.includes(id)){
    if(!remove){panel.close();toast('这段经文已有书签');return}
    marks=marks.filter(x=>x!==id)
  }else marks.unshift(id);
  const added=marks.includes(id);
  valid(id).classList.toggle('marked',added);
  if(panel.open&&added)panel.close();
  if(panel.open)paintMarks();
  refresh();
  const kept=write('bookmarks',marks);
  toast(kept?(added?'已收藏当前段落':'已移除书签'):'当前浏览器未允许保存，书签只在本次阅读中有效');
}
function row(p,offset=-1,len=0){
  const entry=document.createElement('div'),btn=document.createElement('button'),title=document.createElement('small');
  const txt=textOf(p),n=Number(p.id.slice(1).split('-')[0]);
  entry.className='entry';title.textContent=p.dataset.label;
  btn.append(title);entry.append(btn);
  if(offset>=0){
    const matched=document.createElement('mark');matched.textContent=txt.slice(offset,offset+len);
    btn.append((offset>10?'…':'')+txt.slice(Math.max(0,offset-10),offset),matched,txt.slice(offset+len,offset+len+23)+(txt.length>offset+len+23?'…':''));
  }else{
    btn.append(txt.slice(0,35)+(txt.length>35?'…':''));
    const del=document.createElement('button');del.textContent='移除';del.setAttribute('aria-label','移除书签 '+txt.slice(0,8));del.addEventListener('click',()=>mark(p.id));entry.append(del);
  }
  btn.addEventListener('click',()=>{
    goto(n,p.id);
    if(offset<0)return;
    activeHit=p;
    const count=t=>(t.match(/\p{Script=Han}/gu)||[]).length;
    const first=count(txt.slice(0,offset)),nodes=$$('ruby',p).slice(first,first+count(txt.slice(offset,offset+len)));
    nodes.forEach(node=>node.classList.add('hit'));
    if(nodes.length)nodes[0].scrollIntoView({block:'center'});
    timer=setTimeout(clearHit,6000);
  });
  return entry;
}
function paintMarks(){
  const list=$('#saved');list.replaceChildren();
  if(!marks.length){const hint=document.createElement('p');hint.className='note';hint.textContent='还没有书签。收藏后，可以从这里回到原段落。';list.append(hint)}
  marks.forEach(id=>list.append(row(valid(id))));
}
function search(){
  const query=$('#query').value.trim(),results=$('#hits'),msg=$('#found');
  results.replaceChildren();msg.textContent='请输入想查找的字词。';
  if(!query)return;
  if(!cache)cache=$$('.passages p').map(p=>[p,textOf(p)]);
  const matches=[];
  for(const [p,txt] of cache){
    for(let at=txt.indexOf(query);at!==-1;at=txt.indexOf(query,at+query.length))matches.push([p,at]);
  }
  msg.textContent=matches.length?'共找到 '+matches.length+' 处':'未找到匹配的经句，请换个词试试。';
  let shown=0;
  const more=document.createElement('button');more.className='wide';more.textContent='显示更多';
  function batch(){
    more.remove();
    for(const [p,at] of matches.slice(shown,shown+30))results.append(row(p,at,query.length));
    shown+=30;
    if(shown<matches.length)results.append(more)
  }
  more.onclick=batch;batch();
}
function show(name){
  hidePopup();drawer(false);
  const labels={library:'切换经文',marks:'阅读书签',find:'搜索经文',settings:'阅读设置',book:'经目与版本说明'};
  $('#panelTitle').textContent=labels[name];
  for(const el of $('#panelBody').children)el.hidden=el.id!==name;
  if(name==='marks')paintMarks();
  if(name==='find')search();
  panel.showModal();panel.scrollTop=0;
  if(name==='find')$('#query').focus();
}
// Match DOM ranges to original paragraphs. Never use pinyin or the text as a lookup key.
const pop=$('#translation'), meaning=$('#meaning');
let selected=[],delay=0,dragging=false,anchorRange=null,touch=null;
function hidePopup(clear=false){
  clearTimeout(delay);
  const wasOpen=!pop.hidden;
  selected.forEach(p=>p.classList.remove('reading'));
  selected=[];pop.hidden=true;anchorRange=null;
  if(wasOpen&&ps.length&&points.length)refresh();
  if(clear)getSelection()?.removeAllRanges();
}
function scrollHint(){
  $('#continuation').hidden=meaning.scrollHeight-meaning.scrollTop-meaning.clientHeight<3;
}
meaning.addEventListener('scroll',scrollHint,{passive:true});
function placePopup(){
  if(pop.hidden)return;
  const view=window.visualViewport,x=view?.offsetLeft||0,y=view?.offsetTop||0;
  const w=view?.width||innerWidth,h=view?.height||innerHeight;
  const pad=12,top=y+(zen?pad:$('#top').offsetHeight+8),bottom=y+h-pad;
  const rect=anchorRange?.getBoundingClientRect()||selected[0].getBoundingClientRect();
  const space=Math.max(88,bottom-top);
  pop.style.width=Math.min(478,w-2*pad)+'px';
  pop.style.maxHeight=Math.min(space,Math.max(144,h*.46))+'px';
  const width=pop.offsetWidth,height=pop.offsetHeight;
  const left=clamp((rect.left+rect.right-width)/2,x+pad,x+w-width-pad);
  const down=bottom-rect.bottom-10,up=rect.top-top-10;
  let py=down>=height?rect.bottom+10:up>=height?rect.top-10-height:down>=up?bottom-height:top;
  pop.style.left=Math.round(left)+'px';
  pop.style.top=Math.round(clamp(py,top,bottom-height))+'px';
  scrollHint();
}
function displayTranslation(rows,range){
  if(!rows.length)return hidePopup();
  anchorRange=range;
  if(!pop.hidden&&rows.length===selected.length&&rows.every((p,i)=>selected[i]===p)){
    placePopup();return;
  }
  selected.forEach(p=>p.classList.remove('reading'));
  selected=rows;meaning.replaceChildren();
  if(window.readingNote)$('#translation strong').textContent=rows.every(p=>p.nextElementSibling?.querySelector('b')?.textContent==='白话')?'白话意译':'随文释义';
  if(points.length){
    const first=Number(rows[0].id.split('-')[1]);
    highlightSection(sections.findLast(id=>Number(id.split('-')[1])<=first));
  }
  $('#where').textContent=rows.length===1?rows[0].dataset.label:rows[0].dataset.label+' · '+rows.length+' 段';
  for(const p of rows){
    p.classList.add('reading');
    const item=document.createElement('p');
    item.textContent=window.readingNote?window.readingNote(p):p.nextElementSibling.lastChild.textContent;
    if(meaning.lastElementChild?.textContent===item.textContent)continue;
    meaning.append(item);
  }
  pop.hidden=false;meaning.scrollTop=0;placePopup();
}
function checkSelection(){
  if(dragging||panel.open||!prefs.pop||body.classList.contains('drawer'))return;
  const sel=getSelection();
  if(sel?.anchorNode&&pop.contains(sel.anchorNode))return;
  if(!sel?.rangeCount||sel.isCollapsed){if(anchorRange)hidePopup();return}
  const range=sel.getRangeAt(0);
  const node=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement;
  if(!node.closest('.passages')||node.closest('.gloss'))return hidePopup();
  const rows=ps.filter(p=>{
    if(!range.intersectsNode(p))return false;
    if(!p.contains(range.startContainer)&&!p.contains(range.endContainer))return true;
    const clip=range.cloneRange();
    if(!p.contains(clip.startContainer))clip.setStart(p,0);
    if(!p.contains(clip.endContainer))clip.setEnd(p,p.childNodes.length);
    const fragment=clip.cloneContents();
    $$('rt',fragment).forEach(rt=>rt.remove());
    return /\p{Script=Han}/u.test(fragment.textContent);
  });
  displayTranslation(rows,range.cloneRange());
}
function schedule(){clearTimeout(delay);delay=setTimeout(checkSelection,100)}
document.addEventListener('selectionchange',()=>{if(!dragging)schedule()});
document.addEventListener('pointerdown',e=>{
  if(pop.contains(e.target))return;
  touch=null;
  const p=e.target.closest('.passages p');
  if(e.pointerType!=='mouse'&&p)touch={p,x:e.clientX,y:e.clientY,ts:performance.now(),same:selected[0]===p&&!anchorRange};
  if(e.pointerType==='mouse'&&p&&e.button===0)dragging=true;
  hidePopup();
});
document.addEventListener('pointerup',e=>{
  if(dragging){dragging=false;schedule()}
  if(!touch||e.pointerType==='mouse')return;
  const {p,x,y,ts,same}=touch;
  touch=null;
  if(same||!prefs.pop||prefs.translate||performance.now()-ts>400||Math.hypot(e.clientX-x,e.clientY-y)>10)return;
  // A tap is separate from a native long-press selection.
  setTimeout(()=>{if(getSelection()?.isCollapsed&&!panel.open&&p.isConnected&&p.offsetHeight)displayTranslation([p],null)},60);
});
document.addEventListener('pointercancel',()=>{dragging=false;touch=null});
window.addEventListener('blur',()=>{dragging=false;touch=null});
addEventListener('scroll',()=>{if(!pop.hidden)hidePopup()},{passive:true});
addEventListener('resize',placePopup);
window.visualViewport?.addEventListener('resize',placePopup);

const actions={
  translate:()=>{hidePopup();configure({translate:!prefs.translate})},
  closeTranslation:()=>hidePopup(true),library:()=>show('library'),
  settings:()=>show('settings'),find:()=>show('find'),book:()=>show('book'),marks:()=>show('marks'),
  close:()=>panel.close(),contents,dismiss:()=>drawer(false),phonetic:()=>configure({py:!prefs.py}),
  night:()=>configure({theme:prefs.theme==='dark'?lastLight:'dark'}),add:()=>mark(current().id,!panel.open),
  up:()=>scrollTo(0,0),restart:()=>goto(1),reset:()=>configure(defaults()),
  smaller:()=>configure({size:prefs.size-1}),larger:()=>configure({size:prefs.size+1}),
  focus:()=>{if(panel.open)panel.close();drawer(false);keepPlace(()=>{zen=!zen;sync()});if(zen)toast('点右下角图标或按退出键返回')}
};
document.addEventListener('click',event=>{
  const b=event.target.closest('button,a');
  if(!b)return;
  const data=b.dataset;
  if(data.action)actions[data.action]();
  if(data.jump){event.preventDefault();goto(data.jump.slice(1).split('-')[0],data.jump)}
  if(data.point){event.preventDefault();goto(1,data.point)}
  if(data.chapter){event.preventDefault();goto(data.chapter)}
  if(data.step)goto(data.step==='start'?1:chapter+(data.step==='next'?1:-1));
  for(const name of ['theme','font','gap'])if(data[name])configure({[name]:data[name]});
});
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
$('#size').oninput=e=>configure({size:Number(e.target.value)});
$('#showPy').onchange=actions.phonetic;$('#zen').onchange=actions.focus;
$('#query').oninput=search;
$('#showTranslation').onchange=actions.translate;
$('#selectionTip').onchange=e=>configure({pop:e.target.checked});
document.addEventListener('keydown',event=>{
  if(panel.open||event.shiftKey||event.altKey||event.metaKey||event.ctrlKey||event.isComposing)return;
  if(event.key==='Escape'){if(!pop.hidden){hidePopup(true);return}if(body.classList.contains('drawer'))drawer(false);else if(zen)actions.focus();return}
  if(event.key==='/'){event.preventDefault();show('find')}
  if(body.classList.contains('drawer'))return;
  if(sections.length&&['ArrowRight','ArrowLeft'].includes(event.key)){
    const i=sections.indexOf(activePoint)+(event.key==='ArrowRight'?1:-1);
    if(sections[i])goto(1,sections[i]);else if(i<0)goto(1);
    return;
  }
  if(event.key==='ArrowRight'&&chapter<chapters.length)goto(chapter+1);
  if(event.key==='ArrowLeft'&&chapter>1)goto(chapter-1);
});
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;refresh()})},{passive:true});
addEventListener('resize',refresh);
mobile.addEventListener('change',()=>drawer(false));
addEventListener('hashchange',()=>fromHash());
addEventListener('pagehide',()=>write('position',position()));
document.addEventListener('visibilitychange',()=>{if(document.hidden)write('position',position())});
for(const id of marks)valid(id).classList.add('marked');
const download=$('#offline');
if(location.protocol==='file:'){download.hidden=true;$('#offlineTip').hidden=false;}
else {const url=new URL(location.href);url.hash='';url.search='';download.href=url.href}
sync();fromHash(true);
})();
