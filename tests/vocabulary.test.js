import test from 'node:test';
import assert from 'node:assert/strict';
import {vocabulary,eligibleVocabulary,encounterVocabulary,readGuestVocabulary,GUEST_VOCABULARY,validVocabulary} from '../src/vocabulary.js';
import {createRowQuiz,hiraganaRows} from '../src/course.js';

test('curated lexicon has real unique kana entries, consistent Hepburn, cumulative eligibility and surplus',()=>{
 assert.ok(vocabulary.length>=100);
 for(const key of ['id','symbol','meaning'])assert.equal(new Set(vocabulary.map(w=>w[key])).size,vocabulary.length,key);
 const reading=Object.fromEntries(hiraganaRows.flatMap(r=>r.cards.map(k=>[k.symbol,k.romaji])));
 const exceptions={'こんにちは':'konnichiwa','こんばんは':'konbanwa','ほん を よむ':'hon o yomu','いえ へ かえる':'ie e kaeru','わたし は いく':'watashi wa iku'};
 for(const w of vocabulary){
  assert.match(w.symbol,/^[ぁ-ん ]+$/);assert.match(w.romaji,/^[a-z]+(?: [a-z]+)*$/);
  assert.equal(w.romaji,exceptions[w.symbol]||[...w.symbol].map(k=>k===' '?' ':reading[k]).join(''),w.symbol);
  assert.ok(w.meaning.length>0&&!w.meaning.includes('PLACEHOLDER'));
 }
 for(const row of hiraganaRows){const pool=eligibleVocabulary(hiraganaRows.slice(0,row.index+1).flatMap(r=>r.cards));assert.ok(pool.length>=11-row.cards.length);}
 assert.ok(eligibleVocabulary(hiraganaRows[0].cards).length>=8);
 assert.equal(eligibleVocabulary(hiraganaRows.flatMap(r=>r.cards)).length,vocabulary.length);
 assert.ok(vocabulary.some(w=>w.symbol==='ほん を よむ'));
});
test('consecutive restarts draw different sets even with fixed RNG; broad sampling varies',()=>{
 for(const row of hiraganaRows){
  const first=createRowQuiz(row.index,()=>.42).questions.filter(q=>q.kind==='vocabulary').map(q=>q.id);
  const next=createRowQuiz(row.index,()=>.42,first).questions.filter(q=>q.kind==='vocabulary').map(q=>q.id);
  assert.notDeepEqual([...first].sort(),[...next].sort());
  const sets=new Set(Array.from({length:30},()=>createRowQuiz(row.index).questions.filter(q=>q.kind==='vocabulary').map(q=>q.id).sort().join()));assert.ok(sets.size>1);
 }
});
test('meaning choices never confuse noun/adjective color variants or near-synonymous sound glosses',()=>{
 const normalized=m=>['聲音','聲響'].includes(m)?'sound':m.replace(/的$/,'');
 for(let run=0;run<50;run++)for(const row of hiraganaRows)for(const q of createRowQuiz(row.index).questions.filter(q=>q.kind==='vocabulary')){
  assert.equal(q.options.filter(o=>normalized(o)===normalized(q.meaning)).length,1,q.symbol+' '+q.options.join('/'));
 }
});
test('meaning distractors never mark reading/viewing or going paraphrases as wrong',()=>{
 const groups=[['閱讀','看書','看'],['去','我要去','我會去','回家']];
 let checked=0;
 for(let seed=1;seed<=600;seed++){
  let s=seed;const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  for(const q of createRowQuiz(9,random).questions.filter(q=>q.kind==='vocabulary')){
   const group=groups.find(g=>g.includes(q.meaning));if(!group)continue;checked++;
   assert.equal(q.options.filter(o=>group.includes(o)).length,1,q.id+' '+q.options.join('/'));
  }
 }
 assert.ok(checked>50);
});
test('encounter ledger is answer-driven, idempotent and reloads only its explicit guest key',()=>{
 const id=vocabulary[0].id;let ledger={};
 createRowQuiz(0);assert.deepEqual(ledger,{});
 ledger=encounterVocabulary(ledger,id);assert.deepEqual(ledger,{[id]:true});assert.equal(encounterVocabulary(ledger,id),ledger);
 const storage=new Map([[GUEST_VOCABULARY,JSON.stringify(ledger)],['account',JSON.stringify({[vocabulary[1].id]:true})]]);
 assert.deepEqual(readGuestVocabulary({getItem:k=>storage.get(k)}),ledger);
 assert.deepEqual(validVocabulary({'hiragana-a':true,[id]:false,'vocab-fake':true}),{});
 assert.throws(()=>encounterVocabulary({},'hiragana-a'));
});
