// Pure ordered-bank state transitions. Tokens are occurrence IDs (not strings),
// so repeated particles/words can be selected and removed independently.
export function ackStageTeaching(q){if(!q||q.answers.length>q.index)return q;return {...q,taught:[...new Set([...(q.taught||[]),q.index])]};}
export function teachingRequired(q){const x=q?.questions[q.index];return x?.type==='bank'&&x.teaching&&!(q.taught||[]).includes(q.index);}
export function pickStageToken(q,id){const x=q?.questions[q.index];if(x?.type!=='bank'||q.answers.length>q.index||teachingRequired(q)||!x.bank.some(t=>t.id===id)||(q.selectedTokens||[]).includes(id)||(q.selectedTokens||[]).length>=x.answerTokens.length)return q;return {...q,selectedTokens:[...(q.selectedTokens||[]),id]};}
export function removeStageToken(q,id){if(!q||q.answers.length>q.index||!(q.selectedTokens||[]).includes(id))return q;return {...q,selectedTokens:q.selectedTokens.filter(t=>t!==id)};}
export function clearStageTokens(q){return q&&q.questions[q.index]?.type==='bank'&&q.answers.length<=q.index?{...q,selectedTokens:[]}:q;}
export function checkStageBank(q){
 const x=q?.questions[q.index],ids=q?.selectedTokens||[];
 if(x?.type!=='bank'||q.answers.length>q.index||teachingRequired(q)||ids.length!==x.answerTokens.length||new Set(ids).size!==ids.length||ids.some(id=>!x.bank.some(t=>t.id===id)))return q;
 const selected=ids.map(id=>x.bank.find(t=>t.id===id).jp),expected=x.answerTokens.map(id=>x.bank.find(t=>t.id===id).jp);
 return {...q,answers:[...q.answers,{id:x.id,kind:'stage',selectedTokens:[...ids],selected:selected.join(''),correct:JSON.stringify(selected)===JSON.stringify(expected)}]};
}
