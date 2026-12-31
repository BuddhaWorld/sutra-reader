"""Read the main text in the two CBETA files, retaining their paragraph boundaries."""
from pathlib import Path
from xml.etree import ElementTree as ET
import json
import re

def tag(n):
    return n.tag.split('}')[-1]

def text(n):
    name=tag(n)
    if name in ('lb','pb','anchor','note','rdg','mulu','milestone'):
        return ''
    if name=='foreign':
        assert n.get('{http://www.cbeta.org/ns/1.0}place')=='foot'
        return ''
    if name=='app':
        return text(next(x for x in n if tag(x)=='lem'))
    if name=='g':
        return {'#CB00595':'麨'}[n.get('ref')]
    assert name in ('div','lem','p'), name
    return re.sub(r'\s+','',(n.text or '')+''.join(text(x)+(x.tail or '') for x in n))

def read(code):
    root=ET.parse(Path(__file__).with_name('T12n'+code+'.xml')).getroot()
    div,=root.findall('.//{*}div[@type="jing"]')
    pars=[text(x) for x in div if tag(x)=='p']
    assert ''.join(pars)==text(div)
    assert len(pars)=={'0365':46,'0366':20}[code]
    return pars

if __name__=='__main__':
    print(json.dumps({code:read(code) for code in ['0365','0366']},ensure_ascii=False))
