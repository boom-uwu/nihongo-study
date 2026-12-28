import {stageLessons,lessonScaffold} from './stage-lessons.js';
import {escapeStage} from './stage-lesson-progress.js';
export function promptWords(text,lessonId){
 const lexical=stageLessons.slice(0,lessonId+1).flatMap(l=>l.words);
 const tokens=[...lexical.flatMap(w=>[...new Set([w.jp,w.written])].map(text=>({text,speech:w.jp}))),...lessonScaffold.map(w=>({text:w.jp.replace(/[。！？]+$/u,''),speech:w.jp.replace(/[。！？]+$/u,'')}))].sort((a,b)=>b.text.length-a.text.length);
 const parts=[];let pos=0,unknown=false;const s=String(text);
 while(pos<s.length){const token=tokens.find(t=>t.text&&s.startsWith(t.text,pos));if(token){parts.push({...token});pos+=token.text.length;}else{const text=s[pos++];if(/[\u3040-\u30ff\u3400-\u9fff]/u.test(text))unknown=true;parts.push({text});}}
 // Fail closed if the surface contains unauthored/unavailable Japanese. Never
 // expose a coincidental particle inside an unknown lexical word.
 return unknown?[{text:s}]:parts;
}
export function renderPromptWords(text,lessonId,render){
 return promptWords(text,lessonId).map(p=>{
  const html=render(p.text);if(!p.speech)return html;
  const attrs=`data-prompt-speech="${escapeStage(p.speech)}" tabindex="0" role="button" aria-description="按 Enter 朗讀日語"`;
  return html.startsWith('<span class="stage-new-word"')?html.replace('>',` ${attrs}>`):`<span class="prompt-word" ${attrs} aria-label="朗讀 ${escapeStage(p.text)}">${html}</span>`;
 }).join('');
}
// One delegated listener set, removed on disposal. A pointer MOVE, not over,
// is intentional: replacing the DOM under a stationary cursor must not speak.
export function installPromptSpeech(root,speak,cancel){
 let timer,active=null,x=-1,y=-1,epoch=0,suspended=false,disposed=false;
 const reset=()=>{clearTimeout(timer);active=null;epoch++;};
 const target=e=>!suspended&&!disposed?e.target.closest?.('.stage-question-prompt [data-prompt-speech]'):null;
 const schedule=(el,delay)=>{if(active===el)return;clearTimeout(timer);active=el;const current=++epoch;
  timer=setTimeout(()=>{if(el.isConnected&&current===epoch)speak(el.dataset.promptSpeech,{valid:()=>el.isConnected&&current===epoch});},delay);
 };
 const move=e=>{if(!e.isTrusted||e.pointerType==='touch'||(e.clientX===x&&e.clientY===y))return;x=e.clientX;y=e.clientY;const el=target(e);if(el)schedule(el,140);else reset();};
 const out=e=>{if(active&&!active.contains(e.relatedTarget))reset();};
 const focus=e=>{const el=target(e);if(el)schedule(el,140);};
 const explicit=el=>{reset();active=el;const current=epoch;speak(el.dataset.promptSpeech,{valid:()=>el.isConnected&&current===epoch});};
 const touch=e=>{const el=target(e);if(el&&e.pointerType==='touch')explicit(el);};
 const key=e=>{const el=target(e);if(el&&['Enter',' '].includes(e.key)){e.preventDefault();explicit(el);}};
 const events={pointermove:move,pointerout:out,focusin:focus,focusout:out,pointerup:touch,keydown:key};
 for(const [name,fn] of Object.entries(events))root.addEventListener(name,fn);
 return {refresh:reset,
  suspend(){suspended=true;reset();cancel();},
  resume(){if(disposed)return;suspended=false;x=-1;y=-1;},
  dispose(){if(disposed)return;disposed=true;reset();for(const [name,fn] of Object.entries(events))root.removeEventListener(name,fn);cancel();}};
}
