import test from 'node:test';
import assert from 'node:assert/strict';
import { placementQuestions, placementResult } from '../src/placement.js';

test('placement supplies ten original recognition prompts with unique valid options',()=>{
 assert.equal(placementQuestions.length,10);
 assert.equal(new Set(placementQuestions.map(q=>q.id)).size,10);
 assert.ok(placementQuestions.some(q=>q.kind==='phrase'));
 assert.ok(placementQuestions.some(q=>q.kind==='kana'));
 for(const q of placementQuestions){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.romaji));}
});

test('only ten completed answers can produce a starter recommendation',()=>{
 for(const count of [0,9,11]) assert.throws(()=>placementResult(Array.from({length:count},()=>({correct:true}))),/10/);
 for(const [score,recommendation] of [[0,'kana-start'],[3,'kana-start'],[4,'kana-strengthen'],[7,'kana-strengthen'],[8,'travel-start'],[10,'travel-start']]) {
  assert.deepEqual(placementResult(Array.from({length:10},(_,i)=>({correct:i<score}))),{version:1,score,total:10,recommendation});
 }
});
