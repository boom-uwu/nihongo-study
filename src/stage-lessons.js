import {shuffle} from './core.js';
import {cumulativeRound,LESSON_VARIANTS} from './stage-cumulative.js';
export {LESSON_VARIANTS};
// 100 original lexical entries; 50 lessons. Closed cumulative templates and four
// bounded run keys, not 500 independently authored sentences. Scaffold is closed.
export const lessonScaffold=[
 ['を ください。','o kudasai','請給我……。'],['です。','desu','是……。'],
 ['は','wa','主題助詞'],['が','ga','主語／喜好對象助詞'],['の','no','所屬'],['な','na','な形容詞接名詞'],
 ['わたし','watashi','我'],['これ','kore','這個（物品）'],['それ','sore','那個（靠近對方的物品）'],['ここ','koko','這裡'],
 ['では ありません。','dewa arimasen','不是……（名詞句）'],['ですか。','desu ka','是……嗎？'],
 ['はい','hai','是的'],['いいえ','iie','不／不是'],['どこですか。','doko desu ka','在哪裡？'],['と','to','和（列舉）']
].map(([jp,romaji,meaning],i)=>({id:`scaffold-${i+1}`,jp,romaji,meaning}));
// Each row: two new entries in this lesson. All exercise surfaces use these
// entries, confirmed earlier entries, or the above starter grammar only.
const groups=[
 [
  ['みず|mizu|水|水','ごはん|gohan|白飯|ご飯'],
  ['スープ|suupu|湯','コーヒー|koohii|咖啡'],
  ['おちゃ|ocha|茶|お茶','パン|pan|麵包'],
  ['りんご|ringo|蘋果','たまご|tamago|雞蛋|卵'],
  ['カップ|kappu|杯子','おさら|osara|盤子|お皿']
 ],[
  ['おおきい|ookii|大的|大きい','ちいさい|chiisai|小的|小さい'],
  ['あかい|akai|紅色的|赤い','しろい|shiroi|白色的|白い'],
  ['あつい|atsui|燙的|熱い','つめたい|tsumetai|冰涼的|冷たい'],
  ['あまい|amai|甜的|甘い','からい|karai|辣的|辛い'],
  ['きれい|kirei|乾淨／漂亮|綺麗','きたない|kitanai|髒的|汚い']
 ],[
  ['おはようございます|ohayou gozaimasu|早安（禮貌）','こんにちは|konnichiwa|你好（白天見面）'],
  ['こんばんは|konbanwa|晚上好（見面時）','おやすみなさい|oyasuminasai|晚安（睡前）'],
  ['さようなら|sayounara|再見','ありがとうございます|arigatou gozaimasu|謝謝您'],
  ['はじめまして|hajimemashite|初次見面，您好','どういたしまして|dou itashimashite|不客氣'],
  ['また あした|mata ashita|明天見','すみません|sumimasen|不好意思／對不起']
 ],[
  ['すき|suki|喜歡|好き','さかな|sakana|魚|魚'],
  ['にく|niku|肉|肉','やさい|yasai|蔬菜|野菜'],
  ['くだもの|kudamono|水果|果物','チーズ|chiizu|起司'],
  ['カレー|karee|咖哩','アイス|aisu|冰淇淋'],
  ['おいしい|oishii|好吃的|美味しい','おにぎり|onigiri|飯糰']
 ],[
  ['にほん|nihon|日本|日本','にほんじん|nihonjin|日本人|日本人'],
  ['たいわん|taiwan|台灣|台湾','たいわんじん|taiwanjin|台灣人|台湾人'],
  ['かんこく|kankoku|韓國|韓国','かんこくじん|kankokujin|韓國人|韓国人'],
  ['ちゅうごく|chuugoku|中國|中国','ちゅうごくじん|chuugokujin|中國人|中国人'],
  ['アメリカ|amerika|美國','アメリカじん|amerikajin|美國人|アメリカ人']
 ],[
  ['ほん|hon|書|本','かさ|kasa|傘|傘'],
  ['がくせい|gakusei|學生|学生','せんせい|sensei|老師|先生'],
  ['いぬ|inu|狗|犬','ねこ|neko|貓|猫'],
  ['くつ|kutsu|鞋子|靴','ぼうし|boushi|帽子|帽子'],
  ['つくえ|tsukue|桌子|机','いす|isu|椅子|椅子']
 ],[
  ['かばん|kaban|包包|鞄','かぎ|kagi|鑰匙|鍵'],
  ['とけい|tokei|時鐘／手錶|時計','ペン|pen|筆'],
  ['えんぴつ|enpitsu|鉛筆|鉛筆','ノート|nooto|筆記本'],
  ['でんわ|denwa|電話|電話','さいふ|saifu|錢包|財布'],
  ['めがね|megane|眼鏡|眼鏡','しゃしん|shashin|照片|写真']
 ],[
  ['ともだち|tomodachi|朋友|友達','しんせつ|shinsetsu|親切|親切'],
  ['げんき|genki|有精神|元気','おもしろい|omoshiroi|有趣的|面白い'],
  ['せ|se|身高|背','たかい|takai|高的|高い'],
  ['かみ|kami|頭髮|髪','ながい|nagai|長的|長い'],
  ['うた|uta|歌曲|歌','じょうず|jouzu|擅長|上手']
 ],[
  ['いちじ|ichiji|一點|一時','にじ|niji|兩點|二時'],
  ['さんじ|sanji|三點|三時','よじ|yoji|四點|四時'],
  ['しちじ|shichiji|七點|七時','くじ|kuji|九點|九時'],
  ['さんじはん|sanjihan|三點半|三時半','ろくじ|rokuji|六點|六時'],
  ['ごぜん|gozen|上午|午前','ごご|gogo|下午|午後']
 ],[
  ['えき|eki|車站|駅','ホテル|hoteru|飯店'],
  ['トイレ|toire|洗手間','でぐち|deguchi|出口|出口'],
  ['いりぐち|iriguchi|入口|入口','ちず|chizu|地圖|地図'],
  ['きっぷ|kippu|車票|切符','パスポート|pasupooto|護照'],
  ['くうこう|kuukou|機場|空港','バスてい|basutei|公車站|バス停']
 ]
];
const guides=[
 '用「名詞＋を ください」禮貌點餐。を 作助詞讀 o。本關只加兩個詞，其他食物稍後才學。',
 '部分形容詞直接接名詞，另一類接名詞時加 な。本關例句會示範；只描述先前學過的物品。',
 '依情境選本關兩種招呼語；先認識獨立詞語，再練習組成完整表達。',
 '說喜好用「名詞＋が すきです」。形容食物可用「名詞＋は＋形容詞＋です」。',
 '國名不是國籍：這裡是某國，用「ここは＋國名＋です」；我是某國人，用「わたしは＋國籍＋です」。',
 '名詞句否定用「では ありません」（dewa arimasen）。問句加 か。はい／いいえ 要配合整句，不把名詞否定套在い形容詞後。',
 '「わたしの＋物品」表示我的物品。「これは…です」指靠近說話者的東西。',
 '描述朋友可以用「ともだちは…です」；身高、頭髮等用 が 標示特徵。な形容詞在 です 前不加 な。',
 '時間依本關實際讀音練習。先學整點，後續關卡再學半點及上午、下午。',
 '「名詞＋は どこですか」詢問位置。先找本關的兩種旅行物品／地方，再複習已學詞。'
];
export const stageLessons=groups.flatMap((rows,u)=>rows.map((row,l)=>{
 const index=u*5+l;
 const words=row.map((s,w)=>{const [jp,romaji,meaning,written]=s.split('|');return {id:`s1-word-${String(index*2+w+1).padStart(3,'0')}`,jp,kana:jp,romaji,meaning,written:written||jp};});
 return {index,unitIndex:u,lessonIndex:l,words,guide:guides[u]};
}));
const allWords=stageLessons.flatMap(l=>l.words);
// Explicit word IDs accompany every sentence; validator checks the actual surface
// too, so an omitted ID cannot hide an unintroduced Japanese distractor.
function phrase(jp,romaji,meaning,ids){return {jp,romaji,meaning,wordIds:ids};}
function examples(l){
 const [a,b]=l.words,u=l.unitIndex,n=l.lessonIndex;
 const ids=(...jp)=>jp.map(s=>allWords.find(w=>w.jp===s)?.id).filter(Boolean);
 return l.words.map((w,i)=>{
  const own=[w.id];
  if(u===0)return phrase(`${w.jp}を ください。`,`${w.romaji} o kudasai`,`請給我${w.meaning}。`,own);
  if(u===1){const noun=['カップ','おさら','スープ','スープ','カップ'][n],nr=['kappu','osara','suupu','suupu','kappu'][n],nm=['杯子','盤子','湯','湯','杯子'][n],na=w.jp==='きれい'?'な':'';return phrase(`${w.jp}${na} ${noun}`,`${w.romaji}${na?' na':''} ${nr}`,`${w.meaning}${w.jp==='きれい'?'的':''}${nm}`,own.concat(ids(noun)));}
  if(u===2)return phrase(`${w.jp}。`,w.romaji,`${w.meaning}。`,own);
  if(u===3){if(w.jp==='すき')return phrase('パンが すきです。','pan ga suki desu','我喜歡麵包。',own.concat(ids('パン')));if(w.jp==='おいしい')return phrase('ごはんは おいしいです。','gohan wa oishii desu','白飯很好吃。',own.concat(ids('ごはん')));return phrase(`${w.jp}が すきです。`,`${w.romaji} ga suki desu`,`我喜歡${w.meaning}。`,own.concat(ids('すき')));}
  if(u===4)return phrase(`${i?'わたし':'ここ'}は ${w.jp}です。`,`${i?'watashi':'koko'} wa ${w.romaji} desu`,`${i?'我是':'這裡是'}${w.meaning}。`,own);
  if(u===5){const person=n===1;return phrase(`${person?'わたし':'これ'}は ${w.jp}では ありません。`,`${person?'watashi':'kore'} wa ${w.romaji} dewa arimasen`,`${person?'我':'這'}不是${w.meaning}。`,own);}
  if(u===6)return phrase(`これは わたしの ${w.jp}です。`,`kore wa watashi no ${w.romaji} desu`,`這是我的${w.meaning}。`,own);
  if(u===7){
   if(w.jp==='ともだち')return phrase('ともだちです。','tomodachi desu','是朋友。',own);
   if(['しんせつ','げんき','おもしろい'].includes(w.jp))return phrase(`ともだちは ${w.jp}です。`,`tomodachi wa ${w.romaji} desu`,`朋友很${w.meaning.replace(/的$/,'')}。`,own.concat(ids('ともだち')));
   if(w.jp==='せ')return phrase('ともだちの せ','tomodachi no se','朋友的身高',own.concat(ids('ともだち')));
   if(w.jp==='たかい')return phrase('ともだちは せが たかいです。','tomodachi wa se ga takai desu','朋友個子高。',own.concat(ids('ともだち','せ')));
   if(w.jp==='かみ')return phrase('ともだちの かみ','tomodachi no kami','朋友的頭髮',own.concat(ids('ともだち')));
   if(w.jp==='ながい')return phrase('ともだちは かみが ながいです。','tomodachi wa kami ga nagai desu','朋友頭髮長。',own.concat(ids('ともだち','かみ')));
   if(w.jp==='うた')return phrase('ともだちの うた','tomodachi no uta','朋友的歌曲',own.concat(ids('ともだち')));
   return phrase('ともだちは うたが じょうずです。','tomodachi wa uta ga jouzu desu','朋友擅長唱歌。',own.concat(ids('ともだち','うた')));
  }
  if(u===8){if(n===4)return phrase(`${w.jp} さんじです。`,`${w.romaji} sanji desu`,`${w.meaning}三點。`,own.concat(ids('さんじ')));return phrase(`${w.jp}です。`,`${w.romaji} desu`,`${w.meaning}。`,own);}
  return phrase(`${w.jp}は どこですか。`,`${w.romaji} wa doko desu ka`,`${w.meaning}在哪裡？`,own);
 });
}
for(const l of stageLessons)l.examples=examples(l);
const grammarTokens=[
 ['と','to','和（列舉）','と'],
 ['です','desu','是／禮貌句尾','です'],['を','o','受詞助詞（讀 o）','お'],['ください','kudasai','請給我','ください'],
 ['は','wa','主題助詞（讀 wa）','わ'],['が','ga','主語／喜好對象助詞','が'],['の','no','的／所屬','の'],['な','na','形容詞接名詞','な'],
 ['では','dewa','名詞否定的連接','でわ'],['ありません','arimasen','不是（與 では 連用）','ありません'],
 ['はい','hai','是的','はい'],['いいえ','iie','不／不是','いいえ'],
 ['わたし','watashi','我','わたし'],['これ','kore','這個（物品）','これ'],['ここ','koko','這裡','ここ'],['どこ','doko','哪裡','どこ'],['か','ka','問句','か']
].map(([jp,romaji,meaning,speech])=>({jp,romaji,meaning,speech,grammar:true}));
export function sentenceTokens(l,p){
 const eligible=allWords.slice(0,(l.index+1)*2).map(w=>({...w,speech:w.jp}));
 const tokens=[...eligible,...grammarTokens].sort((a,b)=>b.jp.length-a.jp.length),result=[];
 const text=p.jp.replace(/[。？！、]/g,' ').trim();let pos=0;
 while(pos<text.length){if(/\s/.test(text[pos])){pos++;continue;}const t=tokens.find(t=>text.startsWith(t.jp,pos));if(!t)throw Error(`Undeclared token: ${text.slice(pos)}`);result.push(t);pos+=t.jp.length;}
 return result;
}
function bankQuestion(l,p,i,random,teaching){
 const bank=sentenceTokens(l,p).map((t,n)=>({...t,...(!t.grammar?{wordId:t.id}:{}),id:`s1-l${l.index+1}-q${i+1}-token${n+1}`}));
 // Given openings make this an explicit sentence-pattern completion, not an
 // unrestricted translation. Natural topic-switch paraphrases cannot be marked
 // wrong merely for moving a topic: the topic is supplied, outside the blanks.
 let fixedPrefix='';const firstSentenceLength=sentenceTokens(l,{jp:p.jp.split('。')[0]}).length;const topic=bank.findIndex((t,n)=>n<firstSentenceLength&&t.grammar&&t.jp==='は');
 if(topic>0)fixedPrefix=bank.splice(0,topic+1).map(t=>t.jp).join(' ');
 else if(bank[0]?.grammar&&['はい','いいえ'].includes(bank[0].jp))fixedPrefix=bank.shift().jp+'、';
 const answerTokens=bank.map(t=>t.id);
 // A same-lesson, semantically distinct alternative; never unintroduced words.
 const other=l.words.find(w=>!p.wordIds.includes(w.id));if(other)bank.push({...other,wordId:other.id,speech:other.jp,id:`s1-l${l.index+1}-q${i+1}-distractor`});
 const shuffled=shuffle(bank,random);
 return {id:`stage1-lesson${l.index+1}-q${i+1}`,kind:'stage',type:'bank',fixedPrefix,contextLabels:p.contextLabels||null,prompt:p.contextLabels?'依標示情境的先後順序，填入兩個表達。':p.ordered?'依中文列出的項目順序，填出日語。':fixedPrefix?'依給定的開頭，依序填出日語。':'依序點選詞塊，填出日語。',symbol:p.meaning,reading:'',speech:'',answer:p.jp,optionLanguage:'ja',options:[],bank:shuffled,answerTokens,wordIds:[...new Set([...p.wordIds,...(other?[other.id]:[])])],solution:{jp:p.jp,romaji:p.romaji,meaning:p.meaning},explanation:`${p.jp} · ${p.romaji} → ${p.meaning}`,teaching};
}
function lessonRound(l,round){
 if(l.unitIndex===2){
  const contexts=[['一早向同事打招呼','白天見面時打招呼'],['晚上見面打招呼','睡前向家人道晚安'],['離開時向對方道別','向幫忙的人道謝'],['初次見面自我介紹前的招呼','回應對方的道謝'],['約好隔天再見時道別','向對方表示不好意思／對不起']][l.lessonIndex];
  return [0,1].map(i=>{const order=(round+i)%2?[1,0]:[0,1],pair=order.map(n=>l.words[n]);return {...phrase(pair.map(w=>w.jp+'。').join(''),pair.map(w=>w.romaji).join(' / '),pair.map((w,n)=>`${n+1}. ${w.meaning}`).join('；'),pair.map(w=>w.id)),contextLabels:order.map(n=>contexts[n])};});
 }
 if(l.unitIndex===0)return l.words.map(w=>round===0?phrase(`${w.jp}です。`,`${w.romaji} desu`,`是${w.meaning}。`,[w.id]):round===1?phrase(`${w.jp}を ください。`,`${w.romaji} o kudasai`,`請給我${w.meaning}。`,[w.id]):phrase(`これは ${w.jp}です。`,`kore wa ${w.romaji} desu`,`這是${w.meaning}。`,[w.id]));
 if(l.unitIndex===5&&round>0)return l.words.map((w,i)=>{
  if(round===1){const person=l.lessonIndex===1;return phrase(`${person?'':'これは '}${w.jp}ですか。`,`${person?'':'kore wa '}${w.romaji} desu ka`,`${person?'':'這'}是${w.meaning}嗎？`,[w.id]);}
  return i===0?phrase(`はい、${w.jp}です。`,`hai, ${w.romaji} desu`,`是的，是${w.meaning}。`,[w.id]):phrase(`いいえ、${w.jp}では ありません。`,`iie, ${w.romaji} dewa arimasen`,`不，不是${w.meaning}。`,[w.id]);
 });
 return l.examples;
}
export function createLessonQuiz(index,random=Math.random,variantKey=0){
 if(!LESSON_VARIANTS.includes(variantKey))throw Error('關卡變式無效');
 // The legacy second argument is retained for callers, never used for content.
 // A separate local shuffle stream makes the entire bounded key reproducible.
 let shuffleState=((index+1)*2654435761+variantKey)>>>0;
 random=()=>{shuffleState=(Math.imul(shuffleState,1664525)+1013904223)>>>0;return shuffleState/4294967296;};
 const l=stageLessons[index];if(!l)throw Error('關卡尚未開放');const questions=[];
 for(let mode=0;mode<2;mode++)for(let i=0;i<2;i++){
  const p=l.words[i],other=l.words[1-i],reverse=mode===1,key=reverse?'jp':'meaning';
  questions.push({id:`stage1-lesson${index+1}-q${questions.length+1}`,kind:'stage',type:'choice',prompt:reverse?'選出符合中文的單詞。':'這個日語詞的中文意思是？',symbol:reverse?p.meaning:p.jp,reading:reverse?'':p.romaji,answer:p[key],optionLanguage:reverse?'ja':'zh',speech:reverse?'':p.jp,solution:{jp:p.jp,romaji:p.romaji,meaning:p.meaning},explanation:`${p.jp} · ${p.romaji} → ${p.meaning}`,wordIds:l.words.map(w=>w.id),options:shuffle([p[key],other[key]],random)});
 }
 for(let round=0;round<3;round++){
  const phrases=cumulativeRound(l,round,variantKey,stageLessons,lessonRound(l,round));
  const explanation=l.unitIndex===0?[ '名詞＋です：禮貌地說「是……」。先看例句，再填詞塊。','名詞＋を＋ください：請給我……。を 是受詞助詞，讀 o；ください 是禮貌請求。','名詞＋と＋名詞＋を＋ください：請給我兩個項目。と 表示和；請依中文列出的順序填詞。'][round]:l.unitIndex===2?'固定招呼語依情境選用，不拆成假詞、也不硬加 です。依第1、第2情境先後，將兩句已學招呼放入對應空格。':l.unitIndex===5?[l.guide,'名詞＋ですか：禮貌詢問「是……嗎？」；先看例句，再依中文填詞。','練習名詞問句的回答：はい 表示肯定，いいえ 表示否定；再把名詞與肯定／否定句尾填完整。'][round]:l.guide;
  const usedGrammar=new Set(phrases.flatMap(p=>sentenceTokens(l,p).filter(t=>t.grammar).map(t=>t.jp)));
  const teach={explanation,examples:l.unitIndex===2?l.examples:phrases,tokens:grammarTokens.filter(t=>usedGrammar.has(t.jp))};
  for(let i=0;i<2;i++)questions.push(bankQuestion(l,phrases[i],questions.length,random,i===0?teach:null));
 }
 return {context:'stage',variantKey,unitIndex:l.unitIndex,lessonIndex:l.lessonIndex,lessonId:index,index:0,answers:[],selectedTokens:[],questions,newWordIds:l.words.map(w=>w.id)};
}
export function validateLessonContent(factory=createLessonQuiz){
 const errors=[],seen=new Set(),surfaces=new Set();
 const punctuation=/[\s。、？！?！,・「」]/g;
 for(const l of stageLessons){
  if(l.words.length<1||l.words.length>2)errors.push(`lesson ${l.index}: introduction count`);
  for(const w of l.words){if(seen.has(w.id)||surfaces.has(w.jp))errors.push(`duplicate ${w.id}`);seen.add(w.id);surfaces.add(w.jp);}
  const eligible=allWords.filter(w=>seen.has(w.id));
  const tokens=[...eligible.map(w=>w.jp),...lessonScaffold.map(s=>s.jp),...grammarTokens.map(t=>t.jp),'です','。','な','か','を','ください','では','ありません','は','が','の'].sort((a,b)=>b.length-a.length);
  const check=text=>{const s=text.replace(punctuation,''),parts=tokens.map(t=>t.replace(punctuation,'')),memo=new Map();const valid=pos=>{if(pos===s.length)return true;if(memo.has(pos))return memo.get(pos);const ok=parts.some(t=>t&&s.startsWith(t,pos)&&valid(pos+t.length));memo.set(pos,ok);return ok;};if(!valid(0))errors.push(`lesson ${l.index}: undeclared Japanese ${s}`);};
  for(const p of l.examples){check(p.jp);for(const id of p.wordIds)if(!seen.has(id))errors.push(`future word ${id}`);}
  const lexical=text=>{
   try{const ts=sentenceTokens(stageLessons[49],{jp:text});for(const t of ts)if(!t.grammar&&!seen.has(t.id))errors.push(`future surface ${t.id}`);return ts;}
   catch{errors.push(`lesson ${l.index}: undeclared Japanese ${text}`);return [];}
  };
  const exactIds=(text,ids)=>{const actual=[...new Set(lexical(text).filter(t=>!t.grammar).map(t=>t.id))].sort();if(JSON.stringify(actual)!==JSON.stringify([...new Set(ids)].sort()))errors.push(`lexical IDs ${text}`);};
  const checkPhrase=p=>{check(p.jp);exactIds(p.jp,p.wordIds);const ts=lexical(p.jp),norm=s=>s.replace(/[\s/,.、。]/g,'');if(norm(ts.map(t=>t.romaji).join(' '))!==norm(p.romaji))errors.push(`romaji ${p.jp}`);};
  l.examples.forEach(checkPhrase);
  for(const key of LESSON_VARIANTS){
   let run;try{run=factory(l.index,()=>.5,key);}catch(e){errors.push(`lesson ${l.index}: undeclared Japanese / invalid factory ${e.message}`);continue;}
   const banks=run.questions.filter(q=>q.type==='bank'),normAnswer=s=>s.replace(/[\s\p{P}]/gu,'');
   if(new Set(banks.map(q=>normAnswer(q.solution.jp))).size!==6)errors.push(`lesson ${l.index}/${key}: duplicate bank answers`);
   if(l.unitIndex>0){
    const retrieval=banks.filter(q=>lexical(q.answerTokens.map(id=>q.bank.find(t=>t.id===id)?.jp||'').join(' ')).some(t=>!t.grammar&&stageLessons.find(x=>x.words.some(w=>w.id===t.id))?.unitIndex<l.unitIndex));
    if(retrieval.length<2)errors.push(`lesson ${l.index}/${key}: prior unit retrieval missing`);
   }
   for(const q of run.questions){
   const solutionTokens=lexical(q.solution.jp);checkPhrase({...q.solution,wordIds:solutionTokens.filter(t=>!t.grammar).map(t=>t.id)});
   if(q.contextLabels){const expressions=q.solution.jp.split(/[。！？]/).filter(s=>s.trim()),norm=s=>s.replace(/\s/g,'');if(expressions.length!==2||!norm(expressions[0]||'').startsWith(norm(q.fixedPrefix)))errors.push(`expression boundary ${q.id}`);}
   if(q.type==='bank'){
    exactIds(q.fixedPrefix+' '+q.bank.map(t=>t.jp).join(' '),q.wordIds);
    for(const t of q.bank){const ts=lexical(t.jp);if(ts.length!==1||(!t.grammar&&(ts[0]?.id!==t.wordId||!seen.has(t.wordId)))||(t.grammar&&!ts[0]?.grammar)||ts[0]?.romaji!==t.romaji||ts[0]?.speech!==t.speech)errors.push(`lexical token ${q.id} ${t.id}`);}
    const rebuilt=q.fixedPrefix+q.answerTokens.map(id=>q.bank.find(t=>t.id===id)?.jp||'').join('');
    const norm=s=>s.replace(/[\s。、]/g,'');if(norm(rebuilt)!==norm(q.answer))errors.push(`bank answer ${q.id}`);
    q.teaching?.examples.forEach(checkPhrase);
   }

   if(q.type==='bank'){q.bank.forEach(t=>check(t.jp));if(new Set(q.bank.map(t=>t.id)).size!==q.bank.length)errors.push(`duplicate occurrence ${q.id}`);if(q.teaching)q.teaching.examples.forEach(p=>check(p.jp));}
   else {if(new Set(q.options).size!==q.options.length||q.options.filter(o=>o===q.answer).length!==1)errors.push(`ambiguous ${q.id}`);if(q.speech){check(q.symbol);lexical(q.symbol);}if(q.optionLanguage==='ja')q.options.forEach(o=>{check(o);lexical(o);});}
   q.wordIds.forEach(id=>{if(!seen.has(id))errors.push(`future distractor ${id}`);});
   }
  }
 }
 return errors;
}
