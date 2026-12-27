// One text-only portal; lexical spans never become nested buttons.
const selector='[data-new-word-tooltip]';
const interactive='button,a,input,select,textarea,summary,[role=button]';
let anchor=null,owner=null,tip=null,touch=null;
const wordAt=target=>target instanceof Element?target.closest(selector):null;
export function closeNewWordTooltip(){
 if(owner){const ids=(owner.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!=='stage-new-word-tooltip');if(ids.length)owner.setAttribute('aria-describedby',ids.join(' '));else owner.removeAttribute('aria-describedby');}
 tip?.remove();anchor=owner=tip=null;
}
function show(word,focusOwner=word){
 if(!word?.isConnected)return;
 closeNewWordTooltip();anchor=word;owner=focusOwner;
 tip=document.createElement('div');tip.id='stage-new-word-tooltip';tip.className='stage-word-tooltip';tip.setAttribute('role','tooltip');
 // Meanings originate in controlled curriculum data; never parse HTML.
 tip.textContent=focusOwner===word?word.dataset.newWordTooltip:[...new Set([...focusOwner.querySelectorAll(selector)].map(w=>w.dataset.newWordTooltip))].join('；');
 document.body.append(tip);
 owner.setAttribute('aria-describedby',[owner.getAttribute('aria-describedby'),tip.id].filter(Boolean).join(' '));
 position();
}
function position(){
 if(!tip||!anchor?.isConnected)return closeNewWordTooltip();
 const r=anchor.getBoundingClientRect(),b=tip.getBoundingClientRect(),gap=8;
 if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return closeNewWordTooltip();
 tip.style.left=`${Math.max(gap,Math.min(r.left,innerWidth-b.width-gap))}px`;
 const y=r.bottom+gap+b.height<=innerHeight-gap?r.bottom+gap:r.top-b.height-gap;
 tip.style.top=`${Math.max(gap,Math.min(y,innerHeight-b.height-gap))}px`;
}
export function refreshNewWordTooltips(){
 closeNewWordTooltip();
 document.querySelectorAll(selector).forEach(word=>{if(!word.parentElement.closest(interactive))word.tabIndex=0;});
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const w=wordAt(e.target);if(w&&w!==anchor)show(w);});
document.addEventListener('pointerout',e=>{if(e.pointerType==='touch')return;if(tip?.contains(e.relatedTarget)||anchor?.contains(e.relatedTarget))return;if(anchor?.contains(e.target)||tip?.contains(e.target))closeNewWordTooltip();});
document.addEventListener('focusin',e=>{const w=wordAt(e.target)||(e.target.matches?.(interactive)?e.target.querySelector(selector):null);if(w)show(w,e.target);});
document.addEventListener('focusout',()=>closeNewWordTooltip());
document.addEventListener('pointerdown',e=>{const w=wordAt(e.target);touch=e.pointerType==='touch'&&w?{id:w.dataset.wordId,x:e.clientX,y:e.clientY}:null;if(!w&&!tip?.contains(e.target))closeNewWordTooltip();},true);
// Do not consume touch/click: existing single-tap selection and speech run first.
// Re-find the lexical anchor after the app's synchronous selection re-render.
document.addEventListener('click',()=>{const pending=touch;touch=null;if(!pending)return;requestAnimationFrame(()=>{const hit=wordAt(document.elementFromPoint(pending.x,pending.y));const w=hit?.dataset.wordId===pending.id?hit:[...document.querySelectorAll(selector)].find(w=>w.dataset.wordId===pending.id&&!w.closest('button:disabled'));if(w)show(w,w.closest(interactive)||w);});});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNewWordTooltip();});
window.addEventListener('scroll',position,true);
window.addEventListener('resize',closeNewWordTooltip);
