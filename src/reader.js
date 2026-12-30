(()=>{
'use strict';
const $=(s,base=document)=>base.querySelector(s);
const $$=(s,base=document)=>[...base.querySelectorAll(s)];
const root=document.documentElement, body=document.body, mobile=matchMedia('(max-width:1050px)');
const key='lotus.t0412.v1.', chapters=$$('.chapter'), links=$$('[data-chapter]');
const defaults=()=>({theme:'paper',font:'song',size:innerWidth<=760?23:26,gap:'normal',py:true});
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
  return ps.find(p=>p.getBoundingClientRect().bottom>y)||ps.at(-1);
}
function position(){
  const p=current(),r=p.getBoundingClientRect(),limit=root.scrollHeight-innerHeight;
  return {chapter,id:p.id,hash:location.hash,ratio:(topMargin()-r.top)/r.height,start:scrollY<16,bottom:limit>0&&scrollY>=limit-2};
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
function refresh(){
  const amount=Math.round(clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight),0,1)*100);
  $('#progress').style.width=amount+'%';
  $('#progress').setAttribute('aria-valuenow',amount);
  const active=marks.includes(current().id);
  $('#pin').classList.toggle('active',active);
  const verb=active?'移除当前段落书签':'添加当前位置书签';
  $('#pin').title=verb;$('#pin').setAttribute('aria-label',verb);
  $('#toTop').hidden=scrollY<innerHeight*.65;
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
  const rail=$('#contents'),target=links[chapter-1];
  if(target.offsetTop<rail.scrollTop||target.offsetTop+target.offsetHeight>rail.scrollTop+rail.clientHeight)
    rail.scrollTop=target.offsetTop-rail.clientHeight*.48;
}
function clearHit(){
  if(activeHit)$$('.hit',activeHit).forEach(n=>n.classList.remove('hit'));
  activeHit=null;clearTimeout(timer);
}
function goto(num,anchor=null,push=true){
  clearHit();
  chapter=clamp(Number(num)||1,1,13);
  if(panel.open)panel.close();
  drawer(false);
  chapters.forEach((el,i)=>{el.hidden=i!==chapter-1;links[i].removeAttribute('aria-current')});
  links[chapter-1].setAttribute('aria-current','page');
  const active=chapters[chapter-1];
  ps=$$('.passages p',active);
  document.title=active.dataset.name+' · 地藏菩萨本愿经';
  reveal();
  if(push){
    const hash='#read-'+(typeof anchor==='string'&&valid(anchor)?anchor:'ch'+chapter);
    if(location.hash!==hash)try{history.pushState(null,'',hash)}catch{location.hash=hash}
  }
  if(typeof anchor==='string'&&valid(anchor))restore({id:anchor});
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
  entry.className='entry';title.textContent=chapters[n-1].dataset.name;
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
  drawer(false);
  const labels={marks:'阅读书签',find:'搜索经文',settings:'阅读设置',book:'经目与版本说明'};
  $('#panelTitle').textContent=labels[name];
  for(const el of $('#panelBody').children)el.hidden=el.id!==name;
  if(name==='marks')paintMarks();
  if(name==='find')search();
  panel.showModal();panel.scrollTop=0;
  if(name==='find')$('#query').focus();
}
const actions={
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
document.addEventListener('keydown',event=>{
  if(panel.open||event.altKey||event.metaKey||event.ctrlKey||event.isComposing)return;
  if(event.key==='Escape'){if(body.classList.contains('drawer'))drawer(false);else if(zen)actions.focus();return}
  if(event.key==='/'){event.preventDefault();show('find')}
  if(event.key==='ArrowRight'&&chapter<13)goto(chapter+1);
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
if(location.protocol==='file:')download.hidden=true;
else {const url=new URL(location.href);url.hash='';url.search='';download.href=url.href}
sync();fromHash(true);
})();
