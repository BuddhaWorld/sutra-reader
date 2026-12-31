"""Extract the CBETA main text, separating volume markers, chapter headings and liturgical cues."""
from pathlib import Path
import json,gzip,hashlib,collections,re,sys,xml.etree.ElementTree as E
here=Path(__file__).resolve().parent
tmp=Path(sys.argv[1])
tmp.mkdir(exist_ok=True,parents=True)
raw=Path(sys.argv[2]) if len(sys.argv)>2 else None
files=here/'editions'
files.mkdir(exist_ok=True)
gaiji=json.loads((raw.parent/'gaiji.json' if raw else here/'gaiji.json').read_text())
used={}
unknown=collections.Counter()
def tag(e):
    return e.tag.rsplit('}',1)[1]
def glyph(e):
    k=e.get('ref').lstrip('#')
    g=gaiji.get(k,{})
    used[k]=g
    v=g.get('norm_big5_char') or g.get('norm_uni_char') or g.get('uni_char') or g.get('composition')
    if not v:
        unknown[(number,k)]+=1
        return '〔'+k+'〕'
    return v
def cleaned(el):
    t=tag(el)
    if t=='note':
        if not cues or el.get('place')!='inline' or el.get('type') is not None:return ''
        m=''.join(cleaned(e)+(e.tail or '') for e in el)
        return '（'+(el.text or '')+m+'）'
    if t in ('byline','rdg','lb','pb','anchor','mulu','foreign','milestone','yin','fan','docNumber','juan','trailer'):return ''
    if t=='g':return glyph(el)
    if t=='caesura':return '　'
    if t=='space':return '　'
    if t=='tt':
        return ''.join(cleaned(e) for e in el if e.get('{http://www.w3.org/XML/1998/namespace}lang','').startswith('zh'))
    if t=='app':
        lemma=el.find('{*}lem')
        assert lemma is not None
        return cleaned(lemma)
    if t=='choice':
        return cleaned(el.find('{*}corr'))
    return (el.text or '')+''.join(cleaned(e)+(e.tail or '') for e in el)
def txt(el):
    return re.sub(r'[ \n\t\r]+','',cleaned(el)).strip()
def push(kind,text):
    if not text:return
    rows=chapters[volume-1]
    rows.append([kind,text])
def visit(e):
    global volume
    t=tag(e)
    if t=='div' and e.get('type') in ('xu','w'):return
    if t in ['lb','pb','anchor','mulu','note','byline','docNumber','juan','trailer','space','foreign']:return
    if t=='milestone':
        if e.get('unit')=='juan':volume=int(e.get('n'))
        return
    if t=='head':
        push('h',txt(e));return
    if t=='p':
        assert not e.findall('.//{*}milestone')
        push('p',txt(e));return
    if t=='lg':
        lines=[txt(n) for n in e if tag(n)=='l']
        if not lines:push('v',txt(e))
        else:
            if re.sub(r'\s+','',''.join(lines))!=re.sub(r'\s+','',txt(e)):
                push('v',txt(e));return
            for i in range(0,len(lines),4):
                push('v','\n'.join(lines[i:i+4]))
        return
    if t in ('item','ab','l'):
        push('p',txt(e));return
    if t=='figure':return
    if t not in ('body','div','list','ttr','tt','app','lem','rdg','orig','corr','sic','choice','t'):
        if txt(e):raise ValueError((number,t,txt(e)[:40]))
    if t in ('rdg','sic'):return
    for n in e:visit(n)
def extract(number):
    global chapters,volume,cues
    if raw:
        inp,=raw.glob('*n'+number+'.xml')
        xml=inp.read_bytes()
        dest=files/(inp.name+'.gz')
        if not dest.exists() or gzip.decompress(dest.read_bytes())!=xml:dest.write_bytes(gzip.compress(xml,compresslevel=5,mtime=0))
    else:
        inp,=files.glob('*n'+number+'.xml.gz')
        xml=gzip.decompress(inp.read_bytes())
    ref=inp.name.partition('.')[0]
    root=E.fromstring(xml)
    header=re.search('<teiHeader>.*?</teiHeader>',xml.decode(),re.S)[0]
    body=root.find('.//{*}body')
    cues=number in '1909 1910 1940 1941 1945 1946 1949 1950 1982 1984 1979 1980 1981 1983'.split()
    vols=[int(e.get('n')) for e in body.iter() if tag(e)=='milestone' and e.get('unit')=='juan']
    assert vols==list(range(1,len(vols)+1)) and len(vols)>0
    volume=1; chapters=[[] for _ in vols]
    visit(body)
    assert all(any(t!='h' for t,s in ch) for ch in chapters),(number,[n+1 for n,ch in enumerate(chapters) if not any(t!='h' for t,s in ch)])
    author=root.find('.//{*}author')
    name=txt(root.find('.//{*}title[@level="m"]'))
    record={'n':number,'name':name,'by':' '.join(cleaned(author).split()) if author is not None else '', 'xml':ref,'sha':hashlib.sha256(xml).hexdigest(),'header':header,'chapters':chapters}
    (tmp/(number+'.json')).write_text(json.dumps(record,ensure_ascii=False,separators=(',',':')))
spec=[r.split()[0].split(':')[0] for r in (here/'books.txt').read_text().splitlines() if r and r[0]!='#']
problems=[]
for number in sorted(set(spec)):
    try:extract(number)
    except Exception as e:
        print('check',number,str(e)[:85],flush=True);problems.append(number)
if raw:(here/'gaiji.json').write_text(json.dumps(used,ensure_ascii=False,sort_keys=True,indent=1)+'\n')
print('Extracted',len(set(spec))-len(problems),'editions. Unresolved gaiji',len(unknown),collections.Counter(k[0] for k in unknown).most_common(12))
if problems:sys.exit(1)
