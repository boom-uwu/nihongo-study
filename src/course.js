import { kana } from './kana.js';
import { createQuiz, shuffle } from './core.js';
// Familiar example words are memory aids, not historical derivations or vocabulary tests.
const examples = [
 ['あめ','雨'],['いぬ','狗'],['うみ','海'],['えき','車站'],['おに','鬼'],
 ['かさ','傘'],['き','樹'],['くつ','鞋子'],['け','毛'],['こま','陀螺'],
 ['さかな','魚'],['しお','鹽'],['すし','壽司'],['せみ','蟬'],['そら','天空'],
 ['たこ','章魚'],['ちず','地圖'],['つき','月亮'],['て','手'],['とり','鳥'],
 ['なす','茄子'],['にく','肉'],['ぬの','布'],['ねこ','貓'],['のり','海苔'],
 ['はな','花'],['ひ','火'],['ふね','船'],['へや','房間'],['ほし','星星'],
 ['まめ','豆子'],['みみ','耳朵'],['むし','昆蟲'],['め','眼睛'],['もも','桃子'],
 ['やま','山'],['ゆき','雪'],['よる','夜晚'],
 ['らくだ','駱駝'],['りす','松鼠'],['るす','不在家'],['れい','零'],['ろく','六'],
 ['わに','鱷魚'],['みずを のむ','喝水'],['ほん','書'],
];
const exampleReadings = 'ame,inu,umi,eki,oni,kasa,ki,kutsu,ke,koma,sakana,shio,sushi,semi,sora,tako,chizu,tsuki,te,tori,nasu,niku,nuno,neko,nori,hana,hi,fune,heya,hoshi,mame,mimi,mushi,me,momo,yama,yuki,yoru,rakuda,risu,rusu,rei,roku,wani,mizu o nomu,hon'.split(',');
const basic = kana.filter(k=>k.script==='hiragana'&&k.group==='basic').map((k,i)=>({
 ...k,word:examples[i][0],meaning:examples[i][1],wordRomaji:exampleReadings[i],
 note:k.symbol==='を'?'「を」是助詞，通常讀 o（表記 wo）；例句不是以 を 開頭，先認字即可。':k.symbol==='ん'?'「ん」是鼻音，通常不放在單字開頭；在「ほん」的結尾認識它。':`用「${examples[i][0]}」的第一個假名記住「${k.symbol}」；這是例字聯想，不是字源。`,
}));
export function rowComplete(progress,index){return hiraganaRows[index].cards.every(k=>progress[k.id]?.attempts>0&&progress[k.id]?.correct>0&&progress[k.id]?.lastCorrect===true);}
export function currentRow(progress){const index=hiraganaRows.findIndex(r=>!rowComplete(progress,r.index));return index<0?9:index;}
export const hiraganaRows=Array.from({length:10},(_,index)=>({index,cards:basic.filter(k=>k.row===index)}));

export function createRowQuiz(index,random=Math.random){
 const cards=hiraganaRows[index].cards,slots=[];
 while(slots.length<10)slots.push(...shuffle(cards,random));
 return {...createQuiz(slots.slice(0,10),10,random,cards),courseRow:index};
}
