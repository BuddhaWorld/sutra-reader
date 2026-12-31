(()=>{
  'use strict';
  // Only the current volume needs ruby nodes. Keep the text of all volumes searchable.
  const payload=JSON.parse(document.getElementById('scripture').textContent);
  const {base,vols,terms}=payload;
  const make=(tag,cls='',txt='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
  const pages=document.getElementById('pages'), notes=new WeakMap(),volumes=[],parts=[];
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function ruby(s,change){
    const a=Array.from(s),sounds={};
    for(let i=0;i<change.length;i+=2)sounds[change[i]]=change[i+1];
    let lines='',prefix='';
    for(let i=0;i<a.length;i++){
      const c=a[i];
      if('「『（《〈“'.includes(c)){prefix+=c;continue}
      if(!/\p{Script=Han}/u.test(c)){lines+=prefix+escape(c);prefix='';continue}
      const tone=sounds[i]??base[c]??'';
      const ch='<ruby>'+c+'<rt aria-hidden="true">'+(tone||'&#160;')+'</rt></ruby>';
      let end='';
      while(i+1<a.length&&'，。！？；：、」』）》〉”—…'.includes(a[i+1]))end+=a[++i];
      lines+=prefix||end?'<span class="unit">'+prefix+ch+end+'</span>':ch;
      prefix='';
    }
    return lines+prefix;
  }
  const dictionary=Object.keys(terms).sort((a,b)=>b.length-a.length);
  const pattern=new RegExp(dictionary.join('|'),'g');
  function gloss(s){
    const unique=new Set(s.match(pattern)||[]);
    return Array.from(unique).slice(0,4).map(k=>'〔'+k+'〕'+terms[k]).join('\n');
  }
  function intro(text){
    const box=make('aside','guide');
    box.append(make('b','','导读'),text);return box;
  }
  function footButton(text,step){
    const b=make('button','',text);
    if(step)b.dataset.step=step;
    else{b.className='middle';b.dataset.action='contents'}
    return b;
  }
  const lot=document.querySelector('#title svg');
  for(const [i,v] of vols.entries()){
    const num=i+1,section=make('section','chapter'),head=make('div','chapter-head'),h=make('h1');
    section.hidden=true;section.id='ch'+num;section.dataset.name=v.label;
    section.setAttribute('aria-labelledby','h'+num);
    h.id='h'+num;h.tabIndex=-1;h.innerHTML=ruby(payload.title,payload.titleChanges);
    const ornament=make('div','ornament');ornament.append(lot.cloneNode(true));
    head.append(make('div','vol',v.kicker),h,make('div','author',payload.by),ornament);
    const passages=make('div','passages'),footer=make('footer');
    section.append(head,passages,footer);pages.append(section);
    const rows=[];
    if(v.guide)passages.append(intro(v.guide));
    let count=0,guide=v.guide,label=v.label;
    for(const [kind,s,changes,part,localGuide,meaning] of v.lines){
      if(kind==='h'){
        const title=make('h2');title.innerHTML=ruby(s,changes);passages.append(title);
        if(localGuide){guide=localGuide;passages.append(intro(localGuide))}
        continue;
      }
      if(part)label=v.label===part?part:v.label+' · '+part;
      const p=make('p',kind==='v'?'verse':'');p.dataset.text=s;p.dataset.label=label;
      p.id='p'+num+'-'+(++count);passages.append(p);
      notes.set(p,{meaning,guide});
      rows.push([p,changes]);
    }
    const prev=i?footButton('‹ 上一卷','prev'):make('span');
    const next=num<vols.length?footButton('下一卷 ›','next'):footButton('回到卷首','start');
    footer.append(prev,footButton(v.label, null),next);
    volumes.push(rows);
  }
  for(const el of document.querySelectorAll('[data-jump]')){
    const n=+el.dataset.jump.slice(1).split('-')[0],p=document.getElementById(el.dataset.jump);
    (parts[n]??=[]).push([el,p]);
  }
  let active=0,currentPart;
  window.updatePart=(n,top)=>{
    const next=parts[n]?.findLast(pair=>pair[1].getBoundingClientRect().top<=top)?.[0];
    if(next===currentPart)return false;
    currentPart?.removeAttribute('aria-current');currentPart=next;
    next?.setAttribute('aria-current','location');return true;
  };
  window.readingNote=p=>{
    const info=notes.get(p);
    if(info.meaning)return info.meaning;
    const def=gloss(p.dataset.text);
    const summary=info.guide?'导读　'+info.guide:'';
    if(def||summary)return [def,summary].filter(Boolean).join('\n\n');
    const py=Array.from(p.querySelectorAll('rt'),el=>el.textContent.trim()||'□').join(' ');
    return '这段暂无白话或词释。\n\n本段读音　'+py;
  };
  window.renderScripture=n=>{
    if(active===n)return;
    if(active)for(const [p] of volumes[active-1]){
      p.replaceChildren();
      if(p.nextElementSibling?.classList.contains('gloss'))p.nextElementSibling.remove();
    }
    active=n;
    for(const [p,changes] of volumes[n-1]){
      p.innerHTML=ruby(p.dataset.text,changes);
      const info=notes.get(p),note=info.meaning||gloss(p.dataset.text);
      if(!note)continue;
      const g=make('aside','gloss');g.id='v'+p.id;
      g.append(make('b','',info.meaning?'白话':'词释'),note);p.after(g);
    }
  };
})();
