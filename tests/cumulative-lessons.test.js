import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createLessonQuiz,stageLessons,validateLessonContent} from '../src/stage-lessons.js';
import {completeStageLesson} from '../src/stage-lesson-progress.js';
import {ackStageTeaching,pickStageToken} from '../src/stage-bank.js';
import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
import {stageQuizView} from '../src/stages-view.js';
const finish=(q,wrong=false)=>{for(let n=0;n<10;n++){const x=q.questions[n];if(x.type==='bank'){q=ackStageTeaching(q);for(const id of wrong?[...x.answerTokens].reverse():x.answerTokens)q=pickStageToken(q,id);}else q=selectQuiz(q,wrong?x.options.find(o=>o!==x.answer):x.answer);q=nextQuestion(checkQuiz(q));}return q;};
test('immutable 100 lexical entries and 50 lesson identities retain exact baseline bytes',()=>{
 const identity=JSON.stringify(stageLessons.map(l=>({index:l.index,unitIndex:l.unitIndex,lessonIndex:l.lessonIndex,words:l.words})));
 assert.equal(createHash('sha256').update(identity).digest('hex'),'64d9216fcc3963a3acdefa972331bc5050c8da5419330d306e0fdbb0b65bea17');
});
test('bounded content keys reconstruct strict completion and change authored combinations, not only shuffles',()=>{
 for(const l of stageLessons){const contents=new Set();for(let key=0;key<4;key++){const q=createLessonQuiz(l.index,()=>.2,key),other=createLessonQuiz(l.index,()=>.9,key);assert.equal(q.variantKey,key);assert.deepEqual(q,other,'same bounded key reconstructs complete run independently of ambient randomness');assert.deepEqual(q.questions.map(q=>q.answer),other.questions.map(q=>q.answer));contents.add(q.questions.map(q=>q.answer).join('|'));const done=finish(q),incorrect=finish(q,true);assert.ok(done.answers.every(a=>a.correct));assert.ok(incorrect.answers.every(a=>!a.correct));assert.equal(completeStageLesson(l.index,incorrect),l.index+1);assert.equal(completeStageLesson(l.index,done),l.index+1);for(const change of [x=>x.questions[4].answer+='みず',x=>x.questions[4].fixedPrefix+='は',x=>x.questions[4].answerTokens.reverse(),x=>x.questions[4].bank[0].jp+='みず',x=>x.taught=[],x=>x.questions[0].options=[x.questions[0].answer,x.questions[0].answer],x=>x.questions[4].solution.romaji='leak',x=>x.questions[0].symbol='ホテル',x=>x.variantKey=99]){const tamper=structuredClone(done);change(tamper);assert.throws(()=>completeStageLesson(l.index,tamper));}}
 assert.ok(contents.size>1,`lesson ${l.index} must change content`);}
 assert.throws(()=>createLessonQuiz(1,()=>.5,4));
 const q=createLessonQuiz(1,()=>.5,0);assert.ok(q.questions.some(x=>/みずと コーヒー|ごはんと スープ/.test(x.answer)));assert.ok(q.questions.filter(x=>x.answer.includes('と ')).every(x=>/順/.test(x.prompt)));
 assert.deepEqual(validateLessonContent(),[]);
});
test('validator enumerates every bounded variant and rejects token IDs and hidden future surfaces',()=>{
 const visited=[];
 const factory=(id,r,key)=>{visited.push([id,key]);const q=createLessonQuiz(id,r,key);if(id===1&&key===3){q.questions[4].bank[0].id='future-occurrence';q.questions[4].bank[0].jp='ホテル';q.questions[4].bank[0].id='s1-word-092';q.questions[4].solution.jp+='ホテル';}return q;};
 assert.ok(validateLessonContent(factory).some(e=>/future|undeclared/.test(e)));
 assert.equal(visited.length,200);
 const wrongId=(id,r,key)=>{const q=createLessonQuiz(id,r,key);if(id===1&&key===2){const t=q.questions[4].bank.find(t=>!t.grammar);t.id='changed-occurrence';t.wordId='s1-word-001';}return q;};
 assert.ok(validateLessonContent(wrongId).some(e=>/lexical/.test(e)));
});
test('paired independent expressions retain explicit boundaries and prefixes never cross contexts',()=>{
 for(const l of stageLessons)for(let key=0;key<4;key++)for(const q of createLessonQuiz(l.index,()=>.5,key).questions.filter(q=>q.contextLabels)){
  const expressions=q.solution.jp.split(/[。！？]/).filter(s=>s.trim());
  assert.equal(expressions.length,2,`${l.index}/${key}: ${q.solution.jp}`);
  const norm=s=>s.replace(/\s/g,'');assert.ok(norm(expressions[0]).startsWith(norm(q.fixedPrefix)),`prefix crossed contexts: ${q.fixedPrefix}`);
 }
 const corrupt=(id,r,key)=>{const q=createLessonQuiz(id,r,key);if(id===37&&key===0){const x=q.questions[6];x.solution.jp=x.solution.jp.replace('。','');x.answer=x.solution.jp;}return q;};
 assert.ok(validateLessonContent(corrupt).some(e=>/boundar/.test(e)));
});
test('validator checks every solution reading, including the second bank expression not on a teaching screen',()=>{
 const corrupt=(id,r,key)=>{const q=createLessonQuiz(id,r,key);if(id===1&&key===3)q.questions[9].solution.romaji='hoteru';return q;};
 assert.ok(validateLessonContent(corrupt).some(e=>/romaji/.test(e)));
});
test('first visible question only: two current words introduced separately, teaching and re-render never consume marks',()=>{
 const q=createLessonQuiz(1,()=>.5,0),ids=stageLessons[1].words.map(w=>w.id);
 for(let index=0;index<10;index++){const quiz={...q,index,taught:[index]},html=stageQuizView(quiz,'');const marked=[...html.matchAll(/data-word-id="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual([...new Set(marked)],index<2?[ids[index]]:[]);assert.equal(stageQuizView(quiz,''),html);assert.doesNotMatch(stageQuizView({...quiz,replay:true},''),/data-word-id/);if(index<2){const x=q.questions[index];const checked=stageQuizView({...quiz,answers:Array.from({length:index+1},()=>({correct:true,selected:x.answer}))},'');assert.ok(checked.match(new RegExp(`data-word-id="${ids[index]}"`,'g')).length>=2);}}
 const teach=stageQuizView({...q,index:4},'');assert.match(teach,/新字：/);assert.doesNotMatch(stageQuizView({...q,index:4,taught:[4]},''),/data-word-id/);
 // Hidden solution/wordIds must not consume either word; first visible bank marks every copy.
 const custom=structuredClone(q);custom.questions[0].symbol='中文';custom.questions[0].speech='';custom.questions[1].symbol='中文';custom.questions[1].speech='';custom.questions[2].options=['中文'];custom.questions[3].options=['中文'];custom.questions[4].bank.push({...custom.questions[4].bank[0],id:'duplicate-visible',jp:'スープ'});
 const view={...custom,index:4,taught:[4]},before=stageQuizView(view,'');assert.match(before,/data-word-id="s1-word-003"/);const picked=pickStageToken(view,custom.questions[4].bank.find(t=>t.jp==='スープ').id);assert.match(stageQuizView(picked,''),/data-word-id="s1-word-003"/);
});
