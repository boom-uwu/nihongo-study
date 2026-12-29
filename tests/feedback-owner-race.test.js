import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createClickSound} from '../src/interaction-sound.js';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const pcm={rate:44100,channels:[new Float32Array(77175),new Float32Array(77175)]};
function deferred(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};}
function audio(heldResume=false,heldClip=false){
 const resume=deferred(),clip=deferred(),starts=[];
 const ctx={state:heldResume?'suspended':'running',sampleRate:48000,currentTime:0,destination:{},resume(){return resume.promise.then(()=>{ctx.state='running';});},createBuffer(n,length,sampleRate){return {length,sampleRate,copyToChannel(){}};},createBufferSource(){return {connect(){},disconnect(){},stop(){},start(){starts.push(this.buffer.length);}};}};
 let enabled=true;const sound=createClickSound(()=>ctx,heldClip?clip.promise:Promise.resolve(pcm),()=>enabled);
 return {sound,starts,mute(){enabled=false;},async release(){resume.resolve();clip.resolve(pcm);await new Promise(r=>setImmediate(r));}};
}
// Execute the application's actual Auth callback and navigation/replacement branch,
// plus its actual synchronous render lifecycle prefix (DOM rendering is irrelevant).
function app(sound){
 const state={quiz:{questions:[{}],context:'teaching'},user:null,preferences:{soundEffects:true}};
 const sandbox={state,interactionSound:sound,avatarEditor:{update(){}},readGuestLessonProgress:()=>({}),readGuestVocabulary:()=>({}),guestPreferences:()=>({soundEffects:true}),defaultPreferences:()=>({soundEffects:true}),readCache:()=>({}),localStorage:{},loadNavigation(){},persist(){},dismissIntro(){},pendingNavigation:null,confirm:()=>true,button:{dataset:{tab:'kana'}},window:{scrollTo(){}},createTeachingRun:()=>({questions:[{}],context:'teaching'})};
 vm.createContext(sandbox);
 const declaration=main.slice(main.indexOf('let renderedResultQuestions='),main.indexOf('function render(){'));
 const prefix=main.slice(main.indexOf('function render(){')+'function render(){'.length,main.indexOf(' const retainedResultScene='));
 vm.runInContext(`${declaration}\nfunction render(){${prefix}};render();`,sandbox);
 const callback=main.slice(main.indexOf('const cloud=createCloud(change=>{')+'const cloud=createCloud('.length,main.indexOf('\nconst icon='));
 sandbox.reset=change=>vm.runInContext(`(${callback.slice(0,callback.lastIndexOf(');'))})`,sandbox)(change);
 sandbox.transition=kind=>{
  if(kind==='auth-reset')sandbox.reset({reset:true,user:{uid:'next-owner'}});
  else {const line=main.split('\n').find(l=>l.includes(kind==='confirmed-leave'?'if(button.dataset.tab){':'if(button.hasAttribute(\'data-teaching-start\'))'));
   sandbox.button=kind==='confirmed-leave'?{dataset:{tab:'kana'}}:{dataset:{teachingStart:'0'},hasAttribute:n=>n==='data-teaching-start'};
   vm.runInContext(`(()=>{${line}})()`,sandbox);
  }
 };
 return sandbox;
}
test('generic pup cannot preempt first correct during held resume and clip',async()=>{
 const a=audio(true,true),pending=a.sound.feedback(true,true);
 const pup=a.sound(true);await a.release();await Promise.all([pending,pup]);
 assert.deepEqual(a.starts,[77175],'only the owned approved correct may start');
});

test('mute during suspended resume blocks correct, wrong and generic branches',async()=>{
 for(const correct of [false,true,undefined]){
  const a=audio(true,false);const pending=correct===undefined?a.sound(true):a.sound.feedback(true,correct);
  a.mute();await a.release();await pending;
  assert.equal(a.starts.length,0,`${String(correct)} may not play after resume when muted`);
 }
});

test('actual Auth reset, confirmed leave and run replacement fence held resume/clip',async()=>{
 for(const kind of ['auth-reset','confirmed-leave','replacement'])for(const heldResume of [false,true]){
  const a=audio(heldResume,true),appHarness=app(a.sound),first=a.sound.feedback(true,true);
  await Promise.resolve();appHarness.transition(kind);await a.release();await first;
  assert.equal(a.starts.length,0,`${kind} held ${heldResume?'resume + clip':'clip'} must not play former run`);
 }
});
