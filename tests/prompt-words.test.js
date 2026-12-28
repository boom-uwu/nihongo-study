import test from 'node:test';
import assert from 'node:assert/strict';
const words=await import('../src/prompt-words.js').catch(()=>({}));
test('authored lexical longest matching includes old words/written variants independent of new marker',()=>{
 assert.equal(typeof words.promptWords,'function');
 const parts=words.promptWords('学生は ごはんと おおきい みずです。',26);
 assert.deepEqual(parts.filter(p=>p.speech).map(p=>p.text),['学生','は','ごはん','と','おおきい','みず','です']);
 assert.equal(parts.find(p=>p.text==='学生').speech,'がくせい');
 assert.equal(parts.map(p=>p.text).join(''),'学生は ごはんと おおきい みずです。');
 assert.equal(parts.some(p=>p.speech==='は'&&p.text!=='は'),false);
});
test('unknown/future words are not made into character-level speech buttons',()=>{
 assert.equal(typeof words.promptWords,'function');
 assert.equal(words.promptWords('がくせい',0).filter(p=>p.speech).length,0);
 assert.equal(words.promptWords('謎語',49).filter(p=>p.speech).length,0);
 assert.deepEqual(words.promptWords('こんにちは',10).filter(p=>p.speech).map(p=>p.text),['こんにちは']);
});

test('actual delegated speech survives suspension cycles without duplicate listeners or stale requests',async()=>{
 const listeners=new Map(),calls=[];let cancels=0;
 const root={addEventListener(n,f){assert.equal(listeners.has(n),false);listeners.set(n,f);},removeEventListener(n,f){assert.equal(listeners.get(n),f);listeners.delete(n);}};
 const el={isConnected:true,dataset:{promptSpeech:'がくせい'},closest(){return this;},contains(t){return t===this;}};
 const emit=(n,extra={})=>listeners.get(n)?.({target:el,preventDefault(){},...extra});
 const wait=()=>new Promise(r=>setTimeout(r,180));
 const c=words.installPromptSpeech(root,(...args)=>calls.push(args),()=>cancels++);
 assert.equal(listeners.size,6);
 emit('focusin');await wait();assert.equal(calls.length,1);
 const old=calls[0][1].valid;
 for(let i=0;i<3;i++){
  emit('focusout');emit('focusin');c.suspend();assert.equal(old(),false);
  emit('pointerup',{pointerType:'touch'});await wait();assert.equal(calls.length,1+i);
  c.resume();c.resume();assert.equal(listeners.size,6);await wait();assert.equal(calls.length,1+i);
  emit('pointerup',{pointerType:'touch'});assert.equal(calls.length,2+i);
 }
 emit('keydown',{key:'Enter'});const explicit=calls.at(-1)[1].valid;
 c.suspend();c.resume();assert.equal(explicit(),false,'queued explicit request cannot revive');
 emit('focusout');emit('focusin');await wait();assert.equal(calls.length,6);
 c.dispose();assert.equal(listeners.size,0);assert.ok(cancels>=5);
});
