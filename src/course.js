import { kana } from './kana.js';
import { createQuiz, shuffle } from './core.js';
// Sequential kana recognition only; the former fixed mnemonic vocabulary is superseded.
const basic = kana.filter(k=>k.script==='hiragana'&&k.group==='basic');
export function rowComplete(progress,index){return hiraganaRows[index].cards.every(k=>progress[k.id]?.attempts>0&&progress[k.id]?.correct>0&&progress[k.id]?.lastCorrect===true);}
export function currentRow(progress){const index=hiraganaRows.findIndex(r=>!rowComplete(progress,r.index));return index<0?9:index;}
export const hiraganaRows=Array.from({length:10},(_,index)=>({index,cards:basic.filter(k=>k.row===index)}));

export function createRowQuiz(index,random=Math.random){
 const cards=hiraganaRows[index].cards,slots=[];
 while(slots.length<10)slots.push(...shuffle(cards,random));
 return {...createQuiz(slots.slice(0,10),10,random,cards),courseRow:index};
}
