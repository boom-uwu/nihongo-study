import {createLessonQuiz} from '../src/stages.js';
export async function runtimeLessonQuiz(p,id){const key=Number(await p.locator('[data-stage-variant]').getAttribute('data-stage-variant'));return createLessonQuiz(id,()=>.5,key);}
export async function openPrimer(p,id){await p.locator(`[data-stage-guide="${id}"]`).click();await p.locator(`[data-stage-practice="${id}"]`).click();}
export async function answerLessonQuestion(p,id,index,{wrong=false,verify=false}={}){
 const q=(await runtimeLessonQuiz(p,id)).questions[index];
 if(await p.locator('[data-stage-teach],.stage-teaching').count())throw Error('mandatory teaching gate returned');
 if(q.type==='bank'){
  let tokens=[...q.answerTokens];if(wrong&&tokens.length>1)tokens.reverse();else if(wrong){const other=q.bank.find(t=>!tokens.includes(t.id));if(other)tokens=[other.id];}
  for(const token of tokens)await p.locator(`[data-bank-pick="${token}"]`).click();
 }else {const answer=wrong?q.options.find(o=>o!==q.answer):q.answer;await p.locator(`[data-answer=${JSON.stringify(answer)}]`).click();}
 if(verify){if(await p.locator('.quiz-feedback strong').count())throw Error('graded on selection');}
 await p.locator('[data-action=check]').click();return q;
}
export async function finishLesson(p,id,wrong=false){for(let n=0;n<10;n++){await answerLessonQuestion(p,id,n,{wrong});await p.locator('[data-action=next]').click();}}
