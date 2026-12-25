import test from 'node:test';
import assert from 'node:assert/strict';
import { japaneseVoice } from '../src/speech.js';
test('Japanese pronunciation never falls back to non-Japanese voice', async () => {
  const voices=[{lang:'en-US',name:'English'}];
  const synth={getVoices:()=>voices,addEventListener:()=>{},removeEventListener:()=>{}};
  assert.equal(await japaneseVoice(synth,1),null);
  const jp={lang:'ja-JP',name:'Japanese'};voices.push(jp);
  assert.equal(await japaneseVoice(synth,1),jp);
});
test('late-loaded Japanese system voice is picked up via voiceschanged', async () => {
  let listener;let voices=[];
  const jp={lang:'ja-JP'};
  const synth={getVoices:()=>voices,addEventListener:(_event,fn)=>{listener=fn;},removeEventListener:()=>{}};
  const pending=japaneseVoice(synth,100);
  voices=[jp];listener();
  assert.equal(await pending,jp);
});
