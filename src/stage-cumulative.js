// Closed, deterministic content schedule. No persistence, rewards or random fallback.
export const LESSON_VARIANTS=Object.freeze([0,1,2,3]);
export function cumulativeRound(l,round,key,lessons,base){
 const words=lessons.flatMap(x=>x.words),word=jp=>words.find(w=>w.jp===jp);
 const phrase=(jp,romaji,meaning,ws,extra={})=>({jp,romaji,meaning,wordIds:[...new Set(ws.map(w=>w.id))],...extra});
 const bounded=p=>/[。！？]$/.test(p.jp.trim())?p.jp:p.jp+'。';
 const pair=(a,b)=>phrase(bounded(a)+bounded(b),a.romaji+' / '+b.romaji,`1. ${a.meaning}；2. ${b.meaning}`,a.wordIds.concat(b.wordIds).map(id=>words.find(w=>w.id===id)),{contextLabels:[a.meaning,b.meaning]});
 const request=(a,b)=>phrase(`${a.jp}と ${b.jp}を ください。`,`${a.romaji} to ${b.romaji} o kudasai`,`請給我${a.meaning}和${b.meaning}（依此順序）。`,[a,b],{ordered:true});
 const norm=s=>s.replace(/[\s\p{P}]/gu,'');
 // Each earlier unit has its own meaningful retrieval pool, not a concatenation
 // with the current theme. Greetings alone need two labelled, independent slots.
 const pool=unit=>lessons.filter(x=>x.unitIndex===unit).flatMap(x=>unit===2?[pair(x.examples[0],x.examples[1])]:x.examples);
 const review=(unit,offset,used=[])=>{
  const candidates=pool(unit),taken=new Set(used.map(p=>norm(p.jp)));
  for(let n=0;n<candidates.length;n++){const p=candidates[(offset+n)%candidates.length];if(!taken.has(norm(p.jp)))return p;}
  throw Error('複習題庫不足');
 };
 if(l.unitIndex===0){
  if(round!==2)return base;
  if(!l.index){const w=l.words[key%2];return [phrase(`これは ${w.jp}です。`,`kore wa ${w.romaji} desu`,`這是${w.meaning}。`,[w]),request(l.words[key%2],l.words[1-key%2])];}
  const prior=lessons[key%l.index].words;
  return l.words.map((w,i)=>request(prior[(i+key)%2],w));
 }
 // Last two questions ALWAYS retrieve an actually earlier UNIT. The coprime
 // lesson/key strides revisit every eligible unit over five lessons/four keys.
 if(round===2){
  const used=[...cumulativeRound(l,0,key,lessons,l.examples),...cumulativeRound(l,1,key,lessons,l.examples)];
  const result=[];
  for(let i=0;i<2;i++){const unit=(l.lessonIndex*2+key*3+i)%l.unitIndex,p=review(unit,l.lessonIndex*2+key+i,used.concat(result));result.push(p);}
  return result;
 }
 if(l.unitIndex===2){
  // Only two new indivisible greetings: one honest two-context task, not the
 // same two sentences reversed three times. Remaining banks retrieve old skills.
  if(round===0)return [pair(l.examples[0],l.examples[1]),review(0,l.lessonIndex+key)];
  return [review(1,l.lessonIndex*2+key),review(0,l.lessonIndex+key+3)];
 }
 if(round===0){if(l.unitIndex===5){const w=l.words[1],person=l.lessonIndex===1;return [base[0],phrase(`${person?'':'これは '}${w.jp}ですか。`,`${person?'':'kore wa '}${w.romaji} desu ka`,`${person?'您':'這'}是${w.meaning}嗎？`,[w])];}return base;}
 if(l.unitIndex===1){
  const nouns=[['カップ','おさら','りんご'],['カップ','おさら'],['スープ','おちゃ','コーヒー'],['パン','りんご','スープ'],['カップ','おさら']][l.lessonIndex];
  return l.words.map((w,i)=>{if(l.lessonIndex===3&&i===1)return phrase('スープは からいですか。','suupu wa karai desu ka','湯是辣的嗎？',[word('スープ'),w]);let choices=nouns;if(l.lessonIndex===3)choices=['パン','りんご'];const candidates=choices.map(word).filter(n=>!l.examples[i].wordIds.includes(n.id));const n=candidates[key%candidates.length],na=w.jp==='きれい';return phrase(`${w.jp}${na?'な':''} ${n.jp}`,`${w.romaji}${na?' na':''} ${n.romaji}`,`${w.meaning}${na?'的':''}${n.meaning}`,[w,n]);});
 }
 if(l.unitIndex===3){
  const foods=['ごはん','パン','さかな','にく','やさい','くだもの','チーズ','カレー','アイス','おにぎり'].map(word).filter(w=>Number(w.id.slice(-3))<=(l.index+1)*2),liked=word('すき');
  return l.words.map((w,i)=>{let a=w,b=foods[(key+i)%foods.length];if(w.jp==='すき')a=b;if(a.id===b.id)b=foods[(foods.indexOf(b)+1)%foods.length];if(i===1&&a.id===foods[key%foods.length].id)b=foods[(foods.indexOf(b)+1)%foods.length];if(a.id===b.id)b=foods[(foods.indexOf(b)+1)%foods.length];if(w.jp==='おいしい')return phrase(`${b.jp}は おいしいですか。`,`${b.romaji} wa oishii desu ka`,`${b.meaning}好吃嗎？`,[b,w]);return phrase(`${a.jp}と ${b.jp}が すきです。`,`${a.romaji} to ${b.romaji} ga suki desu`,`我喜歡${a.meaning}和${b.meaning}（依此順序）。`,[a,b,liked],{ordered:true});});
 }
 if(l.unitIndex===4)return l.words.map((w,i)=>phrase(`${i?'':'ここは '}${w.jp}ですか。`,`${i?'':'koko wa '}${w.romaji} desu ka`,`${i?'您是':'這裡是'}${w.meaning}嗎？`,[w]));
 if(l.unitIndex===5)return l.words.map((w,i)=>phrase(`${i?'いいえ、':'はい、'}${w.jp}${i?'では ありません':'です'}。`,`${i?'iie,':'hai,'} ${w.romaji} ${i?'dewa arimasen':'desu'}`,`${i?'不，不是':'是的，是'}${w.meaning}。`,[w]));
 if(l.unitIndex===6)return l.words.map(w=>phrase(`これは わたしの ${w.jp}ですか。`,`kore wa watashi no ${w.romaji} desu ka`,`這是我的${w.meaning}嗎？`,[w]));
 if(l.unitIndex===7){
  const friend=word('ともだち'),describe=(w,na)=>phrase(`${w.jp}${na?'な':''} ともだち`,`${w.romaji}${na?' na':''} tomodachi`,`${w.meaning.replace(/的$/,'')}的朋友`,[w,friend]);
  if(l.lessonIndex===0)return [describe(l.words[1],true),phrase('ともだちは しんせつですか。','tomodachi wa shinsetsu desu ka','朋友親切嗎？',l.words)];
  if(l.lessonIndex===1)return [describe(l.words[0],true),describe(l.words[1],false)];
  const p=l.examples[1],question={...p,jp:p.jp.replace(/です。$/,'ですか。'),romaji:p.romaji+' ka',meaning:p.meaning.replace(/。$/,'嗎？')};
  return [question,lessons[35+(l.lessonIndex-2)].examples[1]];
 }
 if(l.unitIndex===8)return l.examples.map(p=>({...p,jp:p.jp.replace(/です。$/,'ですか。'),romaji:p.romaji+' ka',meaning:p.meaning.replace(/。$/,'嗎？')}));
 return l.words.map(w=>phrase(`${w.jp}は ここです。`,`${w.romaji} wa koko desu`,`${w.meaning}在這裡。`,[w]));
}
