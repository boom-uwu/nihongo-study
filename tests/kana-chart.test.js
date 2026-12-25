import test from 'node:test';
import assert from 'node:assert/strict';
import { kana } from '../src/kana.js';
import { basicChartSlots, kanaPronunciation, kanaChart } from '../src/kana-chart.js';

test('chart slots preserve all original basic IDs with fixed vowel holes and a separate nasal row',()=>{
 for(const script of ['hiragana','katakana']){
  const slots=basicChartSlots(script),id=r=>`${script}-${r}`;
  assert.equal(slots.length,55);
  assert.equal(slots.filter(Boolean).length,46);
  assert.deepEqual(new Set(slots.filter(Boolean).map(k=>k.id)),new Set(kana.filter(k=>k.script===script&&k.group==='basic').map(k=>k.id)));
  assert.deepEqual(slots.slice(35,40).map(k=>k?.id||null),[id('ya'),null,id('yu'),null,id('yo')]);
  assert.deepEqual(slots.slice(45).map(k=>k?.id||null),[id('wa'),null,null,null,id('wo'),id('n'),null,null,null,null]);
 }
});

test('chart pronunciation maps wo to o speech text without mutating quiz readings',()=>{
 for(const k of kana){
  assert.equal(kanaPronunciation(k),k.romaji==='wo'?(k.script==='hiragana'?'お':'オ'):k.symbol);
  if(k.id.endsWith('-wo'))assert.equal(k.romaji,'wo');
 }
});

test('chart renders 104 original IDs per script and keeps pronunciation supplements out of quiz data',()=>{
 for(const script of ['hiragana','katakana']){
  const html=kanaChart({script,showReading:true,reading:k=>k.romaji});
  assert.deepEqual(new Set([...html.matchAll(/data-chart-kana="([^"]+)"/g)].map(m=>m[1])),new Set(kana.filter(k=>k.script===script).map(k=>k.id)));
  assert.equal([...html.matchAll(/class="kana-romaji"/g)].length,104);
  assert.equal(html.includes('data-kana='),false);
  assert.deepEqual([...html.matchAll(/data-section="([^"]+)"/g)].map(m=>m[1]),['basic','voiced','contracted','sokuon','long-vowels']);
  const supplemental=html.slice(html.indexOf('data-section="sokuon"'));
  assert.equal(supplemental.includes('data-chart-kana='),false);
  for(const [,text] of supplemental.matchAll(/data-pronounce="([^"]+)"/g))assert.ok(text.length>1,'no isolated small tsu or long-vowel mark');
  assert.equal(kanaChart({script,showReading:false,reading:k=>k.romaji}).includes('class="kana-romaji"'),false);
 }
 assert.equal(kana.length,208);
});
