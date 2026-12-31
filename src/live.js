/* Shared aggregate statistics. Static downloads and third-party mirrors never contact the live service. */
(()=>{
 'use strict';
 const hosted=location.origin==='https://buddhaworld.github.io';
 const service='https://buddhaworld-reading.ziyanggong6.chatgpt.site';
 const book=document.documentElement.dataset.book;
 const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
 const labels=[];
 function label(){
   const a=document.createElement('a');
   a.className='bw-presence';a.href=service+'/';a.target='_blank';a.rel='noopener noreferrer';
   a.title='查看全站共读统计。后台打开的经文也计入，同一浏览器只算一位。';
   a.hidden=true;labels.push(a);return a;
 }
 function online(n){
   for(const el of labels){
     if(!Number.isSafeInteger(n)||n<0){el.hidden=true;continue}
     el.hidden=false;
     const text=(book?'全站 ':'')+n.toLocaleString('zh-CN')+' 人正在读经';
     if(el.textContent!==text)el.textContent=text;
   }
 }
 async function api(route,body){
   const request={cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',mode:'cors',redirect:'error'};
   if(body)Object.assign(request,{method:'POST',keepalive:true,body:JSON.stringify(body)});
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11500);
   try{
     const r=await fetch(service+'/api/'+route,{...request,signal:controller.signal});
     if(!r.ok)throw Error('unavailable');
     return await r.json();
   }finally{clearTimeout(timer)}
 }
 if(book){
   if(!hosted)return;
   for(const head of document.querySelectorAll('.chapter-head')){
      const slot=head.querySelector('.ornament');head.insertBefore(label(),slot);
   }
   const key='bw.reading.lease.v1';
   let fallback='',reader='',tab='',timer=0,seq=0;
   // Never send the title, page path, position or selected text with a heartbeat.
   function browser(){
     const now=Date.now(),last=load(key,{});
     let token=fallback||id();
     if(/^[a-f0-9]{32}$/.test(last?.id)&&Math.abs(now-last.at)<600000)token=last.id;
     save(key,{id:token,at:now});fallback=token;
     return load(key,{id:token})?.id||token;
   }
   async function pulse(){
     if(!tab)return;
     clearTimeout(timer);
     const n=++seq;
     reader=browser();
     // Hidden tabs stay active. A suspended tab is counted again when it resumes.
     timer=setTimeout(pulse,document.hidden?55000:35000);
     try{
       const data=await api('pulse',{tab,reader,leave:false});
       if(n===seq)online(data.online);
     }catch{if(n===seq)online(null)}
   }
   function enter(){if(tab||document.prerendering)return;tab=id();pulse()}
   function leave(){
     if(!tab)return;
     ++seq;clearTimeout(timer);
     const body={tab,reader,leave:true};tab='';
     api('pulse',body).catch(()=>{});
   }
   addEventListener('pagehide',leave);
   addEventListener('pageshow',enter);
   document.addEventListener('prerenderingchange',enter);
   document.addEventListener('visibilitychange',pulse);
   document.addEventListener('resume',pulse);
   addEventListener('online',pulse);
   enter();
   return;
 }
 const bar=document.querySelector('.bw-label');
 if(!bar)return;
 if(hosted)bar.append(label());
 const localKey='bw.reading.local-clicks.v1';
 const clean=source=>Object.fromEntries(Object.entries(source||{}).filter(([,n])=>Number.isSafeInteger(n)&&n>=0));
 let counts=hosted?null:clean(load(localKey,{})),notify=()=>{},inFlight=0,delay=0;
 const refresh=async()=>{
   clearTimeout(delay);
   const n=++inFlight;
   if(!hosted){counts=clean(load(localKey,counts));notify(counts);return}
   try{
     const data=await api('stats');
     if(n!==inFlight)return;
     if(!Number.isSafeInteger(data.online)||!data.clicks)throw Error();
     online(data.online);counts=clean(data.clicks);notify(counts);
   }catch{if(n===inFlight){online(null);counts=null;notify(null)}}
   finally{if(n===inFlight&&!document.hidden)delay=setTimeout(refresh,30000)}
 };
 let lastClick='',when=0;
 function click(idBook){
   const now=Date.now();
   if(lastClick===idBook&&now-when<1000)return;
   lastClick=idBook;when=now;
   if(!hosted){
     counts=clean(load(localKey,counts));counts[idBook]=(counts[idBook]||0)+1;
     save(localKey,counts);setTimeout(()=>notify(counts),0);return;
   }
   // Independent one-time event id. The click and the presence lease cannot be joined.
   const body={book:idBook,token:id()};
   api('click',body).then(()=>{if(!document.hidden)refresh()}).catch(()=>{});
 }
 window.bwStats={
   hosted,click,
   subscribe(callback){notify=callback;refresh()}
 };
 addEventListener('pagehide',()=>{++inFlight;clearTimeout(delay)});
 addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 addEventListener('online',refresh);
})();
