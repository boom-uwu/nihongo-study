import test from 'node:test';import assert from 'node:assert/strict';import {createClickSound} from '../src/interaction-sound.js';
test('pagehide cancellation fences pending prepared audio without disposal/replay',async()=>{
 let resolve,starts=0;const ctx={state:'running',currentTime:0,destination:{},createBuffer(){return {copyToChannel(){}};},createBufferSource(){return {connect(){},start(){starts++;}};}};
 const click=createClickSound(()=>ctx,new Promise(r=>resolve=r));const first=click.feedback(true,true);await Promise.resolve();click.cancel();resolve({rate:44100,channels:[new Float32Array(77175)]});await first;assert.equal(starts,0);
});
test('preference changed while approved asset is pending blocks late correct',async()=>{
 let enabled=true,resolve,starts=0;const ready=new Promise(r=>resolve=r);const ctx={state:'running',sampleRate:48000,currentTime:0,destination:{},createBuffer(n,length,sampleRate){return {length,sampleRate,copyToChannel(){}};},createBufferSource(){return {connect(){},start(){starts++;}};}};
 const click=createClickSound(()=>ctx,ready,()=>enabled);const first=click.feedback(true,true);await Promise.resolve();enabled=false;resolve({rate:44100,channels:[new Float32Array(77175),new Float32Array(77175)]});await first;assert.equal(starts,0);
});
