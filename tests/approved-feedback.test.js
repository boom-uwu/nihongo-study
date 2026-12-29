import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as sound from '../src/interaction-sound.js';
const path=new URL('../public/audio/correct-approved-v1.wav',import.meta.url);
test('approved asset is exact user preview, native stereo PCM unchanged and bounded',()=>{
 const bytes=readFileSync(path);assert.equal(createHash('sha256').update(bytes).digest('hex'),'7404c6ba5705d05b83ef62d53028c1c80bf8b68389230a64167d8a7ce9f75ce2');
 const pcm=sound.decodeApprovedWav(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 assert.equal(pcm.rate,44100);assert.equal(pcm.channels.length,2);assert.equal(pcm.channels[0].length,77175);
 const offset=bytes.indexOf(Buffer.from('data'))+8;
 for(let c=0;c<2;c++)for(let i=0;i<77175;i++){const v=pcm.channels[c][i];assert.equal(v,bytes.readInt16LE(offset+(i*2+c)*2)/32768);assert.ok(Number.isFinite(v)&&Math.abs(v)<=1);}
});
test('cold correct waits for approved PCM; later wrong cancels stale correct; mute cancels pending',async()=>{
 let resolve;const pending=new Promise(r=>resolve=r),starts=[];const ctx={state:'running',sampleRate:48000,currentTime:0,destination:{},createBuffer(n,length,rate){return {length,sampleRate:rate,duration:length/rate,copyToChannel(){}};},createBufferSource(){return {connect(){},disconnect(){},stop(){},start(){starts.push(this.buffer);}};}};
 const click=sound.createClickSound(()=>ctx,pending);const first=click.feedback(true,true);await Promise.resolve();assert.equal(starts.length,0);
 await click.feedback(true,false);assert.equal(starts.length,1);resolve({rate:44100,channels:[new Float32Array(77175),new Float32Array(77175)]});await first;assert.equal(starts.length,1,'old correct cannot play after newer wrong');
 await click.feedback(true,true);assert.equal(starts.at(-1).sampleRate,44100);assert.equal(starts.at(-1).duration,1.75);
 const before=starts.length;let warm;const cold=sound.createClickSound(()=>ctx,new Promise(r=>warm=r));const check=cold.feedback(true,true);await Promise.resolve();await cold(true);assert.equal(starts.length,before,'generic pup cannot replace cold pending CHECK');warm({rate:44100,channels:[new Float32Array(77175),new Float32Array(77175)]});await check;assert.equal(starts.length,before+1,'first cold correct is played exactly once');
 let ready;const slow=new Promise(r=>ready=r),muted=sound.createClickSound(()=>ctx,slow);const stale=muted.feedback(true,true);await muted(false);ready({rate:44100,channels:[new Float32Array(77175)]});await stale;assert.equal(starts.length,before+1);
});
