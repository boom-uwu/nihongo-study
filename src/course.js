import { kana } from './kana.js';
import { createQuiz, shuffle } from './core.js';
import {eligibleVocabulary,vocabulary} from './vocabulary.js';
const basic = kana.filter(k=>k.script==='hiragana'&&k.group==='basic');
export function rowComplete(progress,index){return hiraganaRows[index].cards.every(k=>progress[k.id]?.attempts>0&&progress[k.id]?.correct>0&&progress[k.id]?.lastCorrect===true);}
export function currentRow(progress){const index=hiraganaRows.findIndex(r=>!rowComplete(progress,r.index));return index<0?9:index;}
export const hiraganaRows=Array.from({length:10},(_,index)=>({index,cards:basic.filter(k=>k.row===index)}));
export function createRowQuiz(index,random=Math.random,previous=[]){
 const cards=hiraganaRows[index].cards;
 const candidates=eligibleVocabulary(hiraganaRows.slice(0,index+1).flatMap(r=>r.cards));
 const count=10-cards.length;
 if(candidates.length<count+1)throw Error('入門單字不足');
 const chosen=shuffle(candidates,random).slice(0,count);
 // Avoid an identical consecutive SET even with deterministic RNG; not forever-unique.
 if(chosen.every(w=>previous.includes(w.id)))chosen[count-1]=candidates.find(w=>!chosen.some(c=>c.id===w.id));
 const meaningFamily=m=>['聲音','聲響'].includes(m)?'sound':['閱讀','看書','看'].includes(m)?'reading-viewing':['去','我要去','我會去','回家'].includes(m)?'going':m.replace(/的$/,'');
 const questions=chosen.map(w=>({...w,options:shuffle([w.meaning,...shuffle([...new Set(vocabulary.map(c=>c.meaning))].filter(m=>meaningFamily(m)!==meaningFamily(w.meaning)),random).slice(0,3)],random)}));
 const quiz=createQuiz(cards,cards.length,random,cards);
 return {...quiz,questions:[...quiz.questions.map(k=>({...k,kind:'kana'})),...questions],courseRow:index};
}
