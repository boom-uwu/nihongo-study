import test from 'node:test';
import assert from 'node:assert/strict';
import {optionSpeech} from '../src/option-speech.js';
import {kana} from '../src/kana.js';
import {kanaPronunciation} from '../src/kana-chart.js';
import {placementQuestions} from '../src/placement.js';

test('all existing kana romanizations speak the clicked option in the question script, not its answer',()=>{
 for(const k of kana){
  const q={kind:'kana',script:k.script,symbol:k.script==='katakana'?'ア':'あ',options:[k.romaji]};
  // Homophones ji/zu have more than one spelling; romanization alone uses the first canonical entry.
  assert.equal(optionSpeech(q,k.romaji),kanaPronunciation(kana.find(c=>c.script===k.script&&c.romaji===k.romaji)));
 }
 assert.equal(optionSpeech({kind:'kana',symbol:'あ',options:['shi']},'shi'),'し');
 assert.equal(optionSpeech({kind:'kana',symbol:'シ',options:['kyo']},'kyo'),'キョ');
});
test('actual Japanese options speak literally; Chinese meanings remain silent including mixed Han text',()=>{
 assert.equal(optionSpeech({kind:'kana',options:['ありがとう']},'ありがとう'),'ありがとう');
 assert.equal(optionSpeech({kind:'kana',options:['カタカナ']},'カタカナ'),'カタカナ');
 for(const q of placementQuestions)for(const option of q.options){
  if(q.kind==='phrase')assert.equal(optionSpeech(q,option),'');
  else assert.ok(optionSpeech(q,option));
 }
 assert.equal(optionSpeech({kind:'vocabulary',options:['車站','閱讀','假名「あ」']},'假名「あ」'),'');
 assert.equal(optionSpeech({kind:'kana',options:['選擇']},'選擇'),'');
 assert.equal(optionSpeech({kind:'kana',options:['a']},'u'),'');
 assert.equal(optionSpeech(null,'a'),'');
});
