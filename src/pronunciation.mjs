// Mark the dictionary tone of 一 and 不. Interrogative 不 is handled separately.
// Corrections affect phonetics only. No replacement characters are written into the base.
import {pureChars,pureTerms} from './pure-tones.mjs';
import {pinyin} from 'pinyin-pro';
export const fixed = {
  地藏:'dì zàng',虚空藏:'xū kōng zàng',菩萨:'pú sà',实叉难陀:'shí chā nán tuó',释迦牟尼:'shì jiā móu ní',忉利:'dāo lì',摩诃:'mó hē',
  兜率:'dōu shuài',调伏:'tiáo fú',知苦乐法:'zhī kǔ yào fǎ',愿乐欲闻:'yuàn yào yù wén',伎乐:'jì yuè',歌乐:'gē yuè',般若:'bō rě',羼提:'chàn tí',摩醯:'mó xī',阿弥陀佛:'ā mí tuó fó',阿僧祇:'ā sēng qí',阿耨多罗:'ā nòu duō luó',伽蓝:'qié lán',
  大乘:'dà shèng',无间:'wú jiàn',间绝:'jiàn jué',无量:'wú liàng',不可量:'bù kě liàng',校量:'jiào liàng',嘱累:'zhǔ lèi',万行:'wàn hèng',本行:'běn hèng',行愿:'hèng yuàn',行业:'xíng yè',同行:'tóng xíng',行住坐卧:'xíng zhù zuò wò',
  觉华:'jué huā',香华:'xiāng huā',莲华:'lián huā',佛相:'fó xiàng',相好:'xiàng hǎo',此相:'cǐ xiàng',诸相:'zhū xiàng',无相:'wú xiàng',宝相:'bǎo xiàng',毫相:'háo xiàng',衰相:'shuāi xiàng',现相:'xiàn xiàng',相貌:'xiàng mào',相连:'xiāng lián',
  重白:'chóng bái',重海:'chóng hǎi',渐重:'jiàn zhòng',重愿:'zhòng yuàn',长者:'zhǎng zhě',若长若幼:'ruò zhǎng ruò yòu',增长:'zēng zhǎng',稽首:'qǐ shǒu',唯然:'wěi rán',向者:'xiàng zhě',了不:'liǎo bù',测度:'cè duó',轮转:'lún zhuǎn',优婆塞:'yōu pó sè',毫发:'háo fà',哽咽:'gěng yè',咽病:'yān bìng',号泣:'háo qì',铜爪:'tóng zhǎo',碓磨:'duì mò',唯好:'wéi hào',晃耀:'huǎng yào',更落:'gèng luò',倒刺:'dào cì',须省:'xū xǐng',供给:'gōng jǐ',荷护:'hè hù',辟除:'bì chú',少失:'shào shī',少善:'shǎo shàn',称遂:'chèn suì',天雨无量:'tiān yù wú liàng',
  知识:'zhī shí',休息:'xiū xī',衣服:'yī fú',畜生:'chù shēng',丈夫:'zhàng fū',夫妻:'fū qī',聪明:'cōng míng',罪过:'zuì guò',种少善:'zhòng shǎo shàn',种善根:'zhòng shàn gēn',中罪人:'zhòng zuì rén',中口鼻:'zhòng kǒu bí',中腹背:'zhòng fù bèi',
  障难:'zhàng nàn',吾难:'wú nàn',产难:'chǎn nàn',诸难:'zhū nàn',久处:'jiǔ chǔ',永处:'yǒng chǔ',狱处:'yù chù',住处:'zhù chù',应是:'yīng shì',应供:'yīng gòng',应有:'yīng yǒu',报应:'bào yìng',当成就:'dāng chéng jiù',语之言:'yù zhī yán',
  舍宅:'shè zhái',返舍:'fǎn shè',其舍:'qí shè',房舍:'fáng shè',此舍:'cǐ shè',还复:'huán fù',还以:'huán yǐ',分身:'fēn shēn',之分:'zhī fèn',圣分:'shèng fèn',七分:'qī fèn',六分:'liù fèn',分分:'fèn fèn',常分:'cháng fèn',累劫:'lěi jié',来累:'lái lěi',殃累:'yāng lěi',
  为母:'wèi mǔ',为汝:'wèi rǔ',为我:'wèi wǒ',为是罪:'wèi shì zuì',为是病:'wèi shì bìng',为天龙:'wèi tiān lóng',为未来:'wèi wèi lái',为现在:'wèi xiàn zài',为作:'wèi zuò',为念:'wèi niàn',为其:'wèi qí',为设福:'wèi shè fú',为临终:'wèi lín zhōng',为身死:'wèi shēn sǐ',为增业:'wèi zēng yè',为修:'wèi xiū',为造福:'wèi zào fú',为说法:'wèi shuō fǎ',为何:'wèi hé',为入定:'wèi rù dìng',
  汝知数不:'rǔ zhī shù fǒu',是事实不:'shì shì shí fǒu',及解脱不:'jí jiě tuō fǒu',蒺藜:'jí lí',幢幡:'chuáng fān',魍魉:'wǎng liǎng',璎珞:'yīng luò',须臾:'xū yú',
};
export const singles = {一:'yī',不:'bù',为:'wéi',阿:'ā',白:'bái',舍:'shě',幢:'chuáng',横:'hèng',华:'huā',行:'xíng',诤:'zhēng',渧:'dī',噉:'dàn',愍:'mǐn',攫:'jué',斫:'zhuó',畋:'tián',瞋:'chēn',缯:'zēng',尪:'wāng',瘵:'zhài',魇:'yǎn',蝮:'fù',癃:'lóng',瘖:'yīn',痖:'yǎ',恣:'zì',辄:'zhé',偈:'jì',娑:'suō',恚:'huì',悭:'qiān',蚖:'wán',咄:'duō',忤:'wǔ',傥:'tǎng',戟:'jǐ',碓:'duì',剉:'cuò',镬:'huò',醯:'xī',稼:'jià',槃:'pán',梵:'fàn',谛:'dì',婢:'bì',迦:'jiā',姊:'zǐ',镂:'lòu',诳:'kuáng',邃:'suì',阙:'quē',魅:'mèi',泔:'gān',咤:'zhà',龛:'kān',毗:'pí'};
const rules=Object.entries(fixed).sort(([a],[b])=>a.length-b.length);
const pureRules=Object.entries({...fixed,...pureTerms}).sort(([a],[b])=>a.length-b.length);
const pureDefault={...singles,...pureChars};
export function pronounce(text,book='0412'){
  const charsDict=book==='0412'?singles:pureDefault;
  const wordRules=book==='0412'?rules:pureRules;
  const chars=Array.from(text);
  const tones=pinyin(text,{type:'array',toneSandhi:false,nonZh:'spaced',surname:'off'});
  if(tones.length!==chars.length)throw Error('字音错位 '+text.slice(0,12));
  chars.forEach((c,i)=>{if(charsDict[c])tones[i]=charsDict[c]});
  for(const [word,value] of wordRules){
    const syl=value.split(' ');
    if(word.length!==syl.length)throw Error(word);
    for(let i=text.indexOf(word);i!==-1;i=text.indexOf(word,i+1))tones.splice([...text.slice(0,i)].length,syl.length,...syl);
  }
  return chars.map((c,i)=>{
    if(!/\p{Script=Han}/u.test(c))return '';
    const s=tones[i];
    if(!/^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+$/u.test(s)||!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(s))throw Error('请复核 '+c+' '+s+' '+text.slice(i-4,i+6));
    return s;
  });
}
