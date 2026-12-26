import test from 'node:test';
import assert from 'node:assert/strict';
import * as stages from '../src/stages.js';
import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
test('eight stages but exactly ten original stage1 units / 100 well-formed MC items',()=>{
 assert.equal(stages.stageCatalog.length,8);assert.deepEqual(stages.stageCatalog.map(x=>x.available),[true,false,false,false,false,false,false,false]);
 assert.deepEqual(stages.stageUnits.map(x=>x.title),['點食物和飲料','用形容詞描述名詞','打招呼和說再見','談論食物','談論國家和國籍','造否定句並回答問題','談論你的物品','描述你的朋友','說出時間','找旅行物品和地方']);
 const ids=new Set(),phrases=new Set();for(const u of stages.stageUnits){assert.ok(u.guide.length>60);assert.equal(u.items.length,10);for(const p of u.items){assert.ok(p.jp&&p.romaji&&p.meaning);assert.ok(!phrases.has(p.jp));phrases.add(p.jp);}const q=stages.createStageQuiz(u.index);assert.equal(q.questions.length,10);for(const p of q.questions){assert.equal(p.kind,'stage');assert.ok(!ids.has(p.id));ids.add(p.id);assert.ok(p.options.length>=3&&p.options.length<=4);assert.equal(new Set(p.options).size,p.options.length);assert.equal(p.options.filter(x=>x===p.answer).length,1);assert.ok(['ja','zh'].includes(p.optionLanguage));assert.equal(p.romaji,undefined);}}
 assert.equal(ids.size,100);assert.throws(()=>stages.createStageQuiz(10));
});
test('curated distractors never contrast equivalent food servings, farewell variants or kindness synonyms',()=>{
 for(let seed=1;seed<=100;seed++){let n=seed;const random=()=>((n=(n*1664525+1013904223)>>>0)/4294967296);for(const u of stages.stageUnits){const quiz=stages.createStageQuiz(u.index,random);for(let i=0;i<10;i++){const q=quiz.questions[i],key=q.optionLanguage==='ja'?'jp':'meaning';assert.ok(u.items[i].concept);for(const option of q.options.filter(x=>x!==q.answer)){assert.notEqual(u.items.find(x=>x[key]===option).concept,u.items[i].concept);}}}}
});
test('completion requires ten checked answers and final continue; replay and linear unlock',()=>{
 let q=stages.createStageQuiz(0,()=>0.3);assert.throws(()=>stages.completeStageUnit(0,q));
 for(let i=0;i<10;i++){q=selectQuiz(q,q.questions[i].options.find(x=>x!==q.questions[i].answer));const before=q;q=checkQuiz(q);assert.notEqual(q,before);assert.equal(q.answers[i].correct,false);assert.equal(checkQuiz(q),q);assert.throws(()=>stages.completeStageUnit(0,q));q=nextQuestion(q);}
 assert.equal(stages.completeStageUnit(0,q),1);assert.equal(stages.completeStageUnit(1,q),1);assert.throws(()=>stages.completeStageUnit(0,{...q,unitIndex:1}));
 assert.equal(stages.validStageProgress({version:1,completed:3}).completed,3);for(const bad of [null,{version:1,completed:11},{version:1,completed:1.2},{version:1,completed:3,extra:true}])assert.throws(()=>stages.validStageProgress(bad));
 const draft=stages.createStageQuiz(0);assert.equal(checkQuiz(selectQuiz(draft,draft.questions[0].answer)).answers[0].correct,true);
});
