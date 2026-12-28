// Closed content catalog. Keys are in-memory only; no persistence or reward data.
// Content selection never consumes the choice/bank shuffle stream.
export const LESSON_VARIANTS=Object.freeze([0,1,2,3]);
export function cumulativeRound(l,round,key,lessons,base){
 const words=lessons.flatMap(l=>l.words),word=jp=>words.find(w=>w.jp===jp);
 const phrase=(jp,romaji,meaning,ws,extra={})=>({jp,romaji,meaning,wordIds:[...new Set(ws.map(w=>w.id))],...extra});
 const bounded=p=>/[。！？]$/.test(p.jp.trim())?p.jp:p.jp+'。';
 const pair=(a,b)=>phrase(bounded(a)+bounded(b),a.romaji+' / '+b.romaji,`1. ${a.meaning}；2. ${b.meaning}`,a.wordIds.concat(b.wordIds).map(id=>words.find(w=>w.id===id)),{contextLabels:[a.meaning,b.meaning]});
 const request=(a,b)=>phrase(`${a.jp}と ${b.jp}を ください。`,`${a.romaji} to ${b.romaji} o kudasai`,`請給我${a.meaning}和${b.meaning}（依此順序）。`,[a,b],{ordered:true});
 if(l.unitIndex===0){
  if(round!==2)return base;
  // Food/utensil requests only. Earlier lesson rows are explicit compatible sets.
  const prior=l.index?lessons[(key%l.index)].words:l.words;
  return l.words.map((w,i)=>{const a=prior[l.index?(i+key+1)%2:1-i];return (key%2)?request(w,a):request(a,w);});
 }
 if(l.unitIndex===1&&round>0){
  // Deliberately curated semantic compatibility, never a Cartesian noun product.
  const nouns=[['カップ','おさら','りんご'],['カップ','おさら'],['スープ','おちゃ','コーヒー'],['パン','りんご','スープ'],['カップ','おさら']][l.lessonIndex];
  return l.words.map((w,i)=>{let choices=nouns;if(l.lessonIndex===3)choices=i?['スープ']:['パン','りんご'];const n=word(choices[(key+round-1)%choices.length]),na=w.jp==='きれい';return phrase(`${w.jp}${na?'な':''} ${n.jp}`,`${w.romaji}${na?' na':''} ${n.romaji}`,`${w.meaning}${na?'的':''}${n.meaning}`,[w,n]);});
 }
 if(l.unitIndex===2&&l.lessonIndex===0&&key===0)return base;
 if(l.unitIndex===2){
  const current=l.words[(round+key)%2],old=l.lessonIndex?lessons[l.index-1].words[(round+key+1)%2]:l.words[1-(round+key)%2];
  const toPhrase=w=>phrase(w.jp+'。',w.romaji,w.meaning,[w]);
  return [pair(toPhrase(current),toPhrase(old)),pair(toPhrase(old),toPhrase(current))];
 }
 if(l.unitIndex===3){
  const foods=['ごはん','パン','さかな','にく','やさい','くだもの','チーズ','カレー','アイス','おにぎり'].map(word).filter(w=>Number(w.id.slice(-3))<=(l.index+1)*2);
  const liked=word('すき');return l.words.map((w,i)=>{let a=w,b=foods[(key+round+i)%foods.length];if(w.jp==='すき')a=b;if(a.id===b.id)b=foods[(foods.indexOf(b)+1)%foods.length];if(w.jp==='おいしい')return phrase(`${b.jp}は おいしいです。`,`${b.romaji} wa oishii desu`,`${b.meaning}很好吃。`,[b,w]);return phrase(`${a.jp}と ${b.jp}が すきです。`,`${a.romaji} to ${b.romaji} ga suki desu`,`我喜歡${a.meaning}和${b.meaning}（依此順序）。`,[a,b,liked],{ordered:true});});
 }
 if(l.unitIndex===6){
  const previous=l.lessonIndex?lessons[l.index-1].words:lessons[25].words;
  return l.words.map((w,i)=>{const old=previous[(key+i+round)%2];return phrase(`これは わたしの ${old.jp}と ${w.jp}です。`,`kore wa watashi no ${old.romaji} to ${w.romaji} desu`,`這是我的${old.meaning}和${w.meaning}（依此順序）。`,[old,w],{ordered:true});});
 }
 // Independent labelled contexts explicitly fix order, without asserting that
 // one person/place has two incompatible identities or two simultaneous times.
 // Same-topic earlier lessons are used only after their actual introduction.
 if(round===0)return base;
 const previous=l.lessonIndex?lessons[l.index-1].examples:l.examples;
 return base.map((p,i)=>{let old=previous[(i+key+round)%2];if(old.jp===p.jp)old=previous[1-(i+key+round)%2];return key%2||key===0?pair(p,old):pair(old,p);});
}
