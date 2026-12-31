import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Converter} from 'opencc-js';
import {pinyin} from 'pinyin-pro';
import {fixed,singles} from '../pronunciation.mjs';
import {pureTerms} from '../pure-tones.mjs';
import {forms} from '../text.mjs';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));
const [src,dest,fallback]=process.argv.slice(2);
fs.mkdirSync(dest,{recursive:true});
const alt=JSON.parse(fs.readFileSync(fallback||path.join(here,'unihan.json'),'utf8'));
const used={},missing={},all=new Map();
const cn=Converter({from:'tw',to:'cn'});
const normal=JSON.parse(fs.readFileSync(path.join(here,'variants.json'),'utf8'));
const variants={...forms,'呪':'咒','懺':'忏','歸':'归','衆':'众','勸':'劝','𨈛':'肢','䟽':'疏','䭾':'驮','㹠':'豚','㑥':'易','髣':'仿','彿':'佛','𠯗':'咂','㜸':'孽','𡱁':'屎','㖿':'耶','乾陀':'乾陀','㢡':'奖','𤦲':'磲','㒋':'厮','𫘤':'騃','讚':'赞','闇':'暗','雜':'杂','寳':'宝','剎':'刹','廻':'回','顚':'颠','觀':'观','迴':'回','罣':'挂','隨':'随','慙':'惭','竝':'并','祇':'祇','慾':'欲','𧈲':'虱','𤼣':'癵','𬬻':'炉'};
const rx=new RegExp(Object.keys(variants).join('|'),'gu');
function simple(raw){
 return cn([...raw].map(c=>normal[c]||c).join("")).replace(rx,c=>variants[c]).replace(/车磲/g,'砗磲').replaceAll('目干连','目乾连').replaceAll('干闼婆','乾闼婆').replaceAll('干陀','乾陀');
}
const rules={...fixed,...pureTerms,'南无':'ná mó','身口意':'shēn kǒu yì','为母':'wèi mǔ','为人演说':'wèi rén yǎn shuō','安乐国':'ān lè guó','了义':'liǎo yì','般剌蜜帝':'bō là mì dì','五阴':'wǔ yīn','阿耨多罗':'ā nòu duō luó','阿耨多罗三藐三菩提':'ā nòu duō luó sān miǎo sān pú tí','弥陀':'mí tuó','无挂碍':'wú guà ài','波罗蜜多时':'bō luó mì duō shí','法华三昧':'fǎ huā sān mèi','楞严咒':'léng yán zhòu','净土':'jìng tǔ','当知':'dāng zhī','长者':'zhǎng zhě','无上正等正觉':'wú shàng zhèng děng zhèng jué','行愿':'hèng yuàn','普贤行愿品':'pǔ xián hèng yuàn pǐn','八大人觉':'bā dà rén jué','咒曰':'zhòu yuē','大乘':'dà shèng','小乘':'xiǎo shèng','一乘':'yī shèng','三乘':'sān shèng','二乘':'èr shèng','五乘':'wǔ shèng','佛乘':'fó shèng','上乘':'shàng shèng','声闻乘':'shēng wén shèng','乘船':'chéng chuán','乘马':'chéng mǎ','乘车':'chéng chē','法华':'fǎ huā','莲华':'lián huā','楞严':'léng yán','楞伽':'léng qié','般若':'bō rě','波罗蜜':'bō luó mì','般罗揭帝':'bō luó jiē dì','般罗僧':'bō luó sēng','莎婆诃':'suō pó hē','行深':'xíng shēn','五蕴':'wǔ yùn','舍利子':'shè lì zǐ','菩提萨埵':'pú tí sà duǒ','摩诃萨':'mó hē sà','须菩提':'xū pú tí','如来':'rú lái','祇园':'qí yuán','涅槃':'niè pán','伽陀':'qié tuó','伽耶':'qié yé','伽蓝':'qié lán','僧伽':'sēng qié','伽婆':'qié pó','耆阇崛':'qí shé jué','目犍连':'mù jiān lián','毗舍离':'pí shè lí','毗婆尸':'pí pó shī','夜叉':'yè chā','迦旃延':'jiā zhān yán','罗刹':'luó chà','摩尼':'mó ní','眷属':'juàn shǔ','善知识':'shàn zhī shí','禅定':'chán dìng','舍身':'shě shēn','舍宅':'shè zhái','精舍':'jīng shè','舍离':'shě lí','舍罗':'shè luó','舍卫国':'shè wèi guó','阿难':'ā nán','阿阇梨':'ā shé lí','阿修罗':'ā xiū luó','阿那律':'ā nà lǜ','三摩地':'sān mó dì','三摩提':'sān mó tí','三藐三菩提':'sān miǎo sān pú tí','波旬':'bō xún','陀罗尼':'tuó luó ní','世尊':'shì zūn','无尽意':'wú jìn yì','无上':'wú shàng','归依':'guī yī','忏悔':'chàn huǐ','忏法':'chàn fǎ','瞻礼':'zhān lǐ','忏主':'chàn zhǔ','稽首':'qǐ shǒu','佛刹':'fó chà','刹那':'chà nà','普贤':'pǔ xián','文殊师利':'wén shū shī lì','伎乐':'jì yuè','重说':'chóng shuō','重宣':'chóng xuān','调御':'tiáo yù','系缚':'xì fù','供佛':'gòng fó','供奉':'gòng fèng','供具':'gòng jù','宝藏':'bǎo zàng','如来藏':'rú lái zàng','三藏':'sān zàng','佛藏':'fó zàng','秘藏':'mì zàng','无所住':'wú suǒ zhù','应无所住':'yīng wú suǒ zhù','摩顶':'mó dǐng','法幢':'fǎ chuáng','精进':'jīng jìn','大势至':'dà shì zhì','念佛':'niàn fó','缘觉':'yuán jué','圆觉':'yuán jué','辟支佛':'pì zhī fó','梵网':'fàn wǎng','比丘':'bǐ qiū','比丘尼':'bǐ qiū ní','钵盂':'bō yú','阿弥':'ā mí','南无阿弥陀佛':'ná mó ā mí tuó fó','法身':'fǎ shēn','菩萨道':'pú sà dào','五浊':'wǔ zhuó','自在':'zì zài','观自在':'guān zì zài','佛法':'fó fǎ','我闻':'wǒ wén','衣钵':'yī bō','难陀':'nán tuó','阿难陀':'ā nán tuó','法会':'fǎ huì','凡夫':'fán fū','身相':'shēn xiàng','空相':'kōng xiàng','皆空':'jiē kōng','三界':'sān jiè','大悲心':'dà bēi xīn','藏识':'zàng shí','十方':'shí fāng','精舍':'jīng shè','弥勒':'mí lè','方便':'fāng biàn','龙华':'lóng huā','伽陵':'qié líng','法华经':'fǎ huā jīng','法藏':'fǎ zàng','诸佛':'zhū fó','分段':'fēn duàn','妄想':'wàng xiǎng','无量寿':'wú liàng shòu','衣裓':'yī gé','迦牟尼':'jiā móu ní','弘誓':'hóng shì','地狱':'dì yù','一切':'yī qiè','道场':'dào chǎng','大行普贤':'dà hèng pǔ xián','数珠':'shù zhū','般涅槃':'bān niè pán','色即是空':'sè jí shì kōng','娑婆诃':'suō pó hē','奉为':'fèng wèi','发愿':'fā yuàn','咒愿':'zhòu yuàn','观世音':'guān shì yīn','娑婆':'suō pó','咒语':'zhòu yǔ','阿㝹楼驮':'ā nóu lóu tuó','菩萨摩诃萨':'pú sà mó hē sà','如是我闻':'rú shì wǒ wén','阿毗达磨':'ā pí dá mó','经藏':'jīng zàng','涅盘':'niè pán','宝忏':'bǎo chàn','方便品':'fāng biàn pǐn','楞严经':'léng yán jīng','圆通章':'yuán tōng zhāng','无间地狱':'wú jiàn dì yù','比丘僧':'bǐ qiū sēng','空中':'kōng zhōng','十恶':'shí è','恶道':'è dào','恶业':'è yè','恶趣':'è qù','长老':'zhǎng lǎo','波罗蜜多':'bō luó mì duō','怛他':'dá tā','南牟':'ná móu','僧伽蓝':'sēng qié lán','阿僧祇':'ā sēng qí','无上道':'wú shàng dào','若人':'ruò rén','善男子':'shàn nán zǐ','清净':'qīng jìng','顶礼':'dǐng lǐ','无明':'wú míng'};
const basic={...singles,佛:'fó',法:'fǎ',偈:'jì',阿:'ā',伽:'qié',祇:'qí',阇:'shé',楞:'léng',陀:'tuó',卍:'wàn',癵:'luán',吽:'hōng',诃:'hē',㝹:'nóu',吒:'zhà',〇:'líng',咒:'zhòu',嗡:'wēng',摩:'mó',㘄:'lēng',㘕:'hǎn',刹:'chà',㳷:'hū',瞋:'chēn',嗔:'chēn',恶:'è',行:'xíng',幢:'chuáng',僧:'sēng',般:'bān',颇:'pō',牟:'móu',波:'bō',藐:'miǎo'};
for(const k of ['横','为','舍','姊','恶','行','般','颇'])delete basic[k];
const trie=new Map();
for(const [word,tones] of Object.entries(rules)){
 const a=Array.from(word),row=trie.get(a[0])||[],v=tones.split(' ');
 assert.equal(a.length,v.length,word);row.push([a,v]);trie.set(a[0],row);
}
for(const row of trie.values())row.sort((a,b)=>b[0].length-a[0].length);
const han=/\p{Script=Han}/u;
const good=/^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜńḿêế]+$/u;
const opt={type:'array',toneSandhi:false,nonZh:'spaced',surname:'off'};
function phon(text,code){
 const chars=Array.from(text);
 let result=pinyin(text,opt);
 if(result.length!==chars.length)result=chars.map(c=>pinyin(c,opt)[0]);
 for(let i=0;i<chars.length;i++){
   const ch=chars[i];if(!han.test(ch)){result[i]='';continue}
   let match=false;
   for(const [a,v] of trie.get(ch)||[]){
     if(a.every((x,j)=>x===chars[i+j])){
       for(let j=0;j<v.length;j++)result[i+j]=v[j];
       i+=a.length-1;match=true;break;
     }
   }
   if(match)continue;
   if(basic[ch])result[i]=basic[ch];
   if(ch==='不'&&chars[i+1]==='？') result[i]='fǒu';
   if(!good.test(result[i])||(!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/u.test(result[i])&&alt[ch])){
     if(alt[ch])result[i]=used[ch]=alt[ch];
     else{result[i]='';(missing[code]??={})[ch]=1}
   }
 }
 return result;
}
const disp=['1909','0945','0262','0360','0251','0235','1524','0293','1060','0779','0450','0310','0279','1521'];
const files=fs.readFileSync(path.join(here,'books.txt'),'utf8').split('\n').filter(x=>x&&!x.startsWith('#')).map(x=>x.split(' ')[0].split(':')[0]);
function chunk(s,t){
 if(t==='v'||s.length<=118)return [s];
 const bits=s.match(/[^。；！？　\n]+[。；！？　\n]*[」』）”】]*|[。；！？　\n]+/gu)||[s];
 let temp='',out=[];
 for(const part of bits){
  if(temp.length>=48&&temp.length+part.length>117){out.push(temp);temp=''}
  temp+=part;
 }
 if(temp)out.push(temp);
 assert.equal(out.join(''),s);
 return out;
}
for (const code of new Set([...disp,...files])){
 const doc=JSON.parse(fs.readFileSync(path.join(src,code+'.json'),'utf8'));
 let chars=0;
 const base={},chaps=doc.chapters.map((ch,j)=>{
  let section='',arr=[];
  for(const [i,[t,s]] of ch.entries()){
   const content=simple(s);
   if(t==='h'){
     section=content.split('（')[0].replace(/^妙法莲华经/,'').trim()||content;
     arr.push({h:section,full:content,sounds:phon(content,code),i});continue;
   }
   for(const part of chunk(content,t)){
    if(!part.trim())continue;
    const sounds=phon(part,code),changes=[];
    Array.from(part).forEach((c,k)=>{
     if(!han.test(c))return;
     chars++;
     if(!(c in base))base[c]=sounds[k];
     if(sounds[k]!==base[c])changes.push(k,sounds[k]);
    });
    arr.push({s:part,t,i,changes});
   }
  }
  return arr;
 });
 assert(chaps.every(c=>c.some(r=>r.s)), code);
 let data={...doc,chapters:chaps,by:simple(doc.by),name:simple(doc.name),base,chars};
 fs.writeFileSync(path.join(dest,code+'.json'),JSON.stringify(data));
 all.set(code,chars);
}
fs.writeFileSync(path.join(dest,'missing.json'),JSON.stringify(missing));
if(fallback)fs.writeFileSync(path.join(here,'unihan.json'),JSON.stringify(used,null,1)+'\n');
console.log('Compiled',all.size,'texts',Array.from(all.values()).reduce((a,b)=>a+b),'Han characters');
