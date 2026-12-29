import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {original,chapters,header,simplify} from './text.mjs';
import {pronounce} from './pronunciation.mjs';
const file=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert(file.includes(header));
assert.equal(chapters.length,13);
const rx=/<section class="chapter"[^>]*>([\s\S]*?)<\/section>/g;
const entries=[...file.matchAll(rx)];
assert.equal(entries.length,13);
let count=0;
for(const [i,entry] of entries.entries()){
 const target=original[i];
 const html=entry[1].match(/<div class="passages">([\s\S]*?)<\/div>/)[1];
 const raw=html.replace(/<rt[^>]*>.+?<\/rt>/g,'').replace(/<[^>]+>/g,'').trim().replaceAll('\n','');
 assert.equal(raw,target.paragraphs.map(simplify).join(''));
 const n=(raw.match(/\p{Script=Han}/gu)||[]).length;
 assert.equal((html.match(/<rt /g)||[]).length,n);
 count+=n;
}
assert.equal((file.match(/<ruby>/g)||[]).length,17036);
for(const [key,tone] of Object.entries({'地藏':'dì zàng','释迦牟尼':'shì jiā móu ní','般若':'bō rě','阿弥陀佛':'ā mí tuó fó','阿僧祇':'ā sēng qí','重白':'chóng bái','汝知数不':'rǔ zhī shù fǒu','校量':'jiào liàng','万行':'wàn hèng','安乐':'ān lè','愿乐欲闻':'yuàn yào yù wén','伎乐':'jì yuè','𨪏鏫':'jí lí','普贤':'pǔ xián','兜率':'dōu shuài','供养':'gòng yǎng','大乘':'dà shèng','伽蓝':'qié lán','知苦乐法':'zhī kǔ yào fǎ'}))assert.equal(pronounce(simplify(key)).join(' '),tone,key);
console.log('覆盖十三品正文 '+count+' 个汉字，逐段文字、拼音数量、关键读音和版本头检查通过。');
