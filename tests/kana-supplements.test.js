import test from 'node:test';
import assert from 'node:assert/strict';
import { kanaChart } from '../src/kana-chart.js';
test('supplement tiles align consonant patterns and five vowels without speaking Latin patterns',()=>{
 for(const script of ['hiragana','katakana']){
  const html=kanaChart({script,showReading:true,reading:k=>k.romaji});
  const small=script==='hiragana'?'っ':'ッ';
  const sokuon=html.split('data-section="sokuon"')[1].split('</section>')[0];
  assert.deepEqual([...sokuon.matchAll(/class="pattern-symbol" lang="ja">([^<]+)/g)].map(m=>m[1]),['k','s','t','p'].map(c=>small+'+'+c));
  assert.deepEqual([...sokuon.matchAll(/class="pattern-reading">([^<]+)/g)].map(m=>m[1]),['kk','ss','tt','pp']);
  const long=html.split('data-section="long-vowels"')[1].split('</section>')[0];
  assert.deepEqual([...long.matchAll(/class="pattern-symbol" lang="ja">([^<]+)/g)].map(m=>m[1]),script==='hiragana'?['ああ','いい','うう','ええ','おお','えい','おう']:['アア','イイ','ウウ','エエ','オオ','エイ','オウ']);
  assert.deepEqual([...long.matchAll(/class="pattern-reading">([^<]+)/g)].map(m=>m[1]),['aa','ii','uu','ee','oo','ei','ou']);
  assert.equal([...long.matchAll(/class="chart-gap" aria-hidden="true"/g)].length,3);
  for(const [,text] of (sokuon+long).matchAll(/data-pronounce="([^"]+)"/g))assert.doesNotMatch(text,/[a-z+]/i);
  assert.match(sokuon,/一拍/);assert.match(sokuon,/摩擦/);assert.match(long,/並非/);
 }
});
