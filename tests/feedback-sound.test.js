import test from 'node:test';
import assert from 'node:assert/strict';
import * as sound from '../src/interaction-sound.js';
test('correct two pulses and gentle wrong effect are deterministic, bounded and distinct',()=>{
 assert.equal(typeof sound.feedbackSamples,'function');
 const good=sound.feedbackSamples(48000,true),bad=sound.feedbackSamples(48000,false);
 assert.ok(good.length>bad.length);for(const samples of [good,bad]){assert.ok(samples.length<48000*.5);assert.ok(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<.25));assert.equal(samples[0],0);assert.ok(Math.abs(samples.at(-1))<.001);}
 assert.deepEqual(good,sound.feedbackSamples(48000,true));
 assert.ok(good.slice(4800,7200).every(v=>v===0),'gap separates ding and dong');
});
test('feedback mute creates no AudioContext; same engine cancels tactile pulse and prevents overlap',async()=>{
 let creates=0,starts=0,stops=0;const context={state:'running',currentTime:0,sampleRate:48000,destination:{},createBuffer(){return {copyToChannel(){}};},createBufferSource(){return {connect(){},disconnect(){},start(){starts++;},stop(){stops++;}};}};
 const click=sound.createClickSound(()=>{creates++;return context;});assert.equal(typeof click.feedback,'function');
 await click.feedback(false,true);assert.equal(creates,0);
 await click(true);await click(true);assert.equal(starts,2);await click.feedback(true,true);assert.equal(stops,2,'stop every overlapping pup, not only the newest one');assert.equal(starts,3);
 await click(true);assert.equal(starts,3,'pup must not overlap feedback');context.currentTime=1;await click(true);assert.equal(starts,4);
});
