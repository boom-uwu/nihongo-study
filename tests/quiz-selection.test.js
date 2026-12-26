import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/core.js';

for (const context of ['general','placement','course','daily','makeup','review']) {
 for (const kind of ['kana','vocabulary','phrase']) {
  test(`${context}/${kind}: selection is reversible, check is once, next is explicit including final`, () => {
   assert.equal(typeof core.selectQuiz, 'function', 'selection must not grade');
   const question={id:'test',kind,romaji:'a',meaning:'甲',options:kind==='vocabulary'?['甲','乙']:['a','b']};
   let quiz={context,questions:[question,question],index:0,answers:[]};
   assert.equal(core.checkQuiz(quiz),quiz);
   assert.equal(core.selectQuiz(quiz,'invalid'),quiz);
   for(let i=0;i<2;i++) {
    const untouched=quiz;
    quiz=core.selectQuiz(quiz,question.options[1]);
    assert.equal(quiz.answers.length,i);
    assert.equal(core.nextQuestion(quiz),quiz);
    quiz=core.selectQuiz(quiz,question.options[0]);
    assert.deepEqual(untouched.answers,quiz.answers);
    assert.equal(quiz.selected,question.options[0]);
    const selected=quiz;
    quiz=core.checkQuiz(quiz);
    assert.equal(selected.answers.length,i,'immutable selection');
    assert.equal(quiz.index,i,'check never advances');
    assert.equal(quiz.answers.length,i+1);
    assert.equal(quiz.answers[i].correct,true);
    assert.equal(core.checkQuiz(quiz),quiz,'duplicate check is no-op');
    assert.equal(core.selectQuiz(quiz,question.options[1]),quiz,'graded selection locked');
    quiz=core.nextQuestion(quiz);
    assert.equal(quiz.index,i+1);
    assert.equal(quiz.selected,undefined,'next clears selection');
   }
   assert.equal(core.checkQuiz(quiz),quiz);
   assert.equal(core.selectQuiz(quiz,question.options[0]),quiz);
   assert.equal(core.nextQuestion(quiz),quiz);
  });
 }
}
