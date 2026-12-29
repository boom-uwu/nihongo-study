import test from 'node:test';
import assert from 'node:assert/strict';
import * as sound from '../src/interaction-sound.js';
// Frozen baseline207de78 correct renderer: the user requested this EXACT signal
// as the new wrong feedback, not a similar substitute or the old falling thud.
function previousCorrect(rate){
 const data=new Float32Array(Math.ceil(rate*.38));
 for(let i=0;i<data.length;i++){
  const t=i/rate;let v=0;
  for(const [start,length,hz] of [[0,.10,740],[.15,.23,550]]){const u=t-start;if(u>=0&&u<length){const env=(1-Math.exp(-u/.004))*Math.exp(-u/.065)*(1-u/length)**2;v+=.18*env*(Math.sin(2*Math.PI*hz*u)+.12*Math.sin(2*Math.PI*hz*2.7*u));}}
  data[i]=v;
 }
 return data;
}
test('wrong feedback is sample-for-sample the previous correct sound at every supported rate',()=>{
 for(const rate of [8000,22050,44100,48000,96000,192000])assert.deepEqual(sound.feedbackSamples(rate,false),previousCorrect(rate));
});
test('wrong stays finite, deterministic and unclipped at every supported rate',()=>{
 for(const rate of [8000,22050,44100,48000,96000,192000]){
  const samples=sound.feedbackSamples(rate,false);assert.equal(samples.length,Math.ceil(rate*.38));assert.ok(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<.25));assert.deepEqual(samples,sound.feedbackSamples(rate,false));
 }
 for(const rate of [NaN,Infinity,0,7999,192001])assert.throws(()=>sound.feedbackSamples(rate,false),RangeError);
});
test('feedback mute creates no AudioContext; same engine cancels tactile pulse and prevents overlap',async()=>{
 let creates=0,starts=0,stops=0;const context={state:'running',currentTime:0,sampleRate:48000,destination:{},createBuffer(n,length,sampleRate){return {length,sampleRate,copyToChannel(){}};},createBufferSource(){return {connect(){},disconnect(){},start(){starts++;},stop(){stops++;}};}};
 const click=sound.createClickSound(()=>{creates++;return context;},Promise.resolve({rate:44100,channels:[new Float32Array(77175),new Float32Array(77175)]}));assert.equal(typeof click.feedback,'function');
 await click.feedback(false,true);assert.equal(creates,0);
 await click(true);await click(true);assert.equal(starts,2);await click.feedback(true,true);assert.equal(stops,2,'stop every overlapping pup, not only the newest one');assert.equal(starts,3);
 await click(true);assert.equal(starts,3,'pup must not overlap feedback');context.currentTime=2;await click(true);assert.equal(starts,4);
});
