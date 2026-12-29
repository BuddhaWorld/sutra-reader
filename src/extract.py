"""Read only the selected text of each fascicle, keeping CBETA's paragraph divisions."""
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ns = {'t': 'http://www.tei-c.org/ns/1.0', 'cb': 'http://www.cbeta.org/ns/1.0'}
root = ET.parse(Path(__file__).with_name('T13n0412.xml'))
def tag(node):
    return node.tag.rsplit('}', 1)[-1]

def text(node):
    if tag(node) in {'note','rdg','lb','pb','mulu','milestone','juan'}:
        return ''
    if tag(node) == 'app':
        return text(node.find('t:lem', ns))
    if tag(node) == 'g':
        raise ValueError('底本有未处理的缺字')
    return re.sub(r'\s+', '', (node.text or '') + ''.join(text(n) + (n.tail or '') for n in node))

result = []
volume = None
for ch in root.iter():
    if tag(ch) == 'milestone' and ch.get('unit') == 'juan':
        volume = ch.get('n')
    if tag(ch) != 'div' or ch.get('type') != 'pin':
        continue
    ps = [text(n) for n in ch if tag(n) in {'p','lg'}]
    result.append(dict(title=text(ch.find('t:head', ns)), paragraphs=ps, volume=volume))
assert [c['volume'] for c in result] == ['1']*6 + ['2']*7
print(json.dumps(result))
