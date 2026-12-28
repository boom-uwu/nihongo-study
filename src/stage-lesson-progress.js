import {stageLessons,lessonScaffold,createLessonQuiz} from './stage-lessons.js';
export const LEGACY_STAGES='nihongo-guest-stages-v1';
export const GUEST_LESSONS='nihongo-guest-stage1-lessons-v2';
const exact=(d,keys)=>d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).sort().join(',')===keys;
export function legacyLessons(d){if(!exact(d,'completed,version')||d.version!==1||!Number.isInteger(d.completed)||d.completed<0||d.completed>10)throw Error('舊單元紀錄格式無效');return d.completed*5;}
export function validLessonProgress(d){if(!exact(d,'completedLessons,version')||d.version!==2||!Number.isInteger(d.completedLessons)||d.completedLessons<0||d.completedLessons>50)throw Error('關卡紀錄格式無效');return {version:2,completedLessons:d.completedLessons};}
export function readGuestLessonProgress(storage,strict=false){
 try{const old=storage.getItem(LEGACY_STAGES),raw=storage.getItem(GUEST_LESSONS),legacy=old===null?0:legacyLessons(JSON.parse(old)),current=raw===null?0:validLessonProgress(JSON.parse(raw)).completedLessons;
 return {version:2,completedLessons:Math.max(legacy,current),legacyCompletedUnits:legacy/5};
 }catch(e){if(strict)throw e;return {version:2,completedLessons:0,legacyCompletedUnits:0,invalid:true};}
}
export function mergeLessonProgress(a,b){
 for(const p of [a,b]){validLessonProgress({version:p.version,completedLessons:p.completedLessons});if(!Number.isInteger(p.legacyCompletedUnits)||p.legacyCompletedUnits<0||p.legacyCompletedUnits>10||p.completedLessons<p.legacyCompletedUnits*5)throw Error('舊版對應紀錄格式無效');}
 return {version:2,completedLessons:Math.max(a.completedLessons,b.completedLessons),legacyCompletedUnits:Math.max(a.legacyCompletedUnits,b.legacyCompletedUnits)};
}
export function completeStageLesson(completed,quiz){
 validLessonProgress({version:2,completedLessons:completed});
 const id=quiz?.lessonId,l=stageLessons[id];
 if(!l||quiz.context!=='stage'||quiz.unitIndex!==l.unitIndex||quiz.lessonIndex!==l.lessonIndex||id>completed||quiz.index!==10||quiz.questions?.length!==10||quiz.answers?.length!==10)throw Error('請依序完成本關十題並按最後的繼續。');
 const canonical=createLessonQuiz(id,()=>.5,quiz.variantKey).questions;
 if(!Number.isInteger(quiz.variantKey))throw Error('關卡變式無效');
 for(let i=0;i<10;i++){
  const q=quiz.questions[i],a=quiz.answers[i],c=canonical[i];
  // Bounded-key reconstruction validates every authored field, not caller data.
  if(JSON.stringify(q)!==JSON.stringify(c))throw Error('題目與本次變式不一致。');
  if(q.id!==c.id||q.kind!=='stage'||q.type!==c.type||q.answer!==c.answer||q.fixedPrefix!==c.fixedPrefix||a.id!==q.id||a.kind!=='stage')throw Error('作答尚未確認。');
  if(c.type==='bank'){
   const byId=bank=>[...bank].sort((a,b)=>a.id.localeCompare(b.id));
   if(JSON.stringify(q.answerTokens)!==JSON.stringify(c.answerTokens)||JSON.stringify(byId(q.bank))!==JSON.stringify(byId(c.bank))||JSON.stringify(q.teaching)!==JSON.stringify(c.teaching))throw Error('詞塊題目不一致。');
   if(c.teaching&&!quiz.taught?.includes(i))throw Error('請先學習句型。');
   const selected=a.selectedTokens;
   if(!Array.isArray(selected)||selected.length!==c.answerTokens.length||new Set(selected).size!==selected.length||selected.some(id=>!c.bank.some(t=>t.id===id)))throw Error('詞塊作答尚未確認。');
   const jp=selected.map(id=>c.bank.find(t=>t.id===id).jp),expected=c.answerTokens.map(id=>c.bank.find(t=>t.id===id).jp);
   if(a.selected!==jp.join('')||a.correct!==(JSON.stringify(jp)===JSON.stringify(expected)))throw Error('詞塊作答不一致。');
  }else if(q.options.length!==c.options.length||q.options.some(o=>!c.options.includes(o))||!q.options.includes(a.selected)||a.correct!==(a.selected===c.answer))throw Error('作答尚未確認。');
 }
 return Math.max(completed,id+1);
}
export const escapeStage=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Longest lexical match wins, including old/non-new entries. A new short token
// cannot decorate part of an already learned longer entry. All text is escaped.
// Pure run-derived encounter map: no hidden answer, metadata, study or mutable ledger.
export function questionNewWordIds(quiz){
 if(quiz.replay)return [];
 const first=new Map();
 quiz.questions.forEach((q,index)=>{
  const surfaces=q.type==='bank'?[q.fixedPrefix,...q.bank.map(t=>t.jp)]:[...(q.speech?[q.symbol]:[]),...(q.optionLanguage==='ja'?q.options:[])];
  for(const surface of surfaces)for(const m of renderLessonText(surface||'',quiz.lessonId,true,'quiz').matchAll(/data-word-id="([^"]+)"/g))if(!first.has(m[1]))first.set(m[1],index);
 });
 return [...first].filter(([,index])=>index===quiz.index).map(([id])=>id);
}
export function renderLessonText(text,lessonId,isNew,context='study'){
 const l=stageLessons[lessonId];if(!isNew||!l)return escapeStage(text);
 const current=new Set(Array.isArray(isNew)?isNew:l.words.map(w=>w.id));
 const words=stageLessons.flatMap(l=>l.words),tokens=[...words,...words.filter(w=>w.written!==w.jp).map(w=>({...w,jp:w.written})),...lessonScaffold].sort((a,b)=>b.jp.length-a.jp.length);
 let out='',pos=0;const s=String(text);
 while(pos<s.length){const w=tokens.find(w=>s.startsWith(w.jp,pos));if(w){const escaped=escapeStage(w.jp);out+=current.has(w.id)?`<span class="stage-new-word" data-word-id="${w.id}" data-new-word-tooltip="${context==='quiz'?'新字':`新字：${escapeStage(w.meaning)}`}" aria-label="${context==='quiz'?'新字':`${escaped}，新字`}">${escaped}</span>`:escaped;pos+=w.jp.length;}else{out+=escapeStage(s[pos]);pos++;}}
 return out;
}
