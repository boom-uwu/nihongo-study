import { kana } from './kana.js';

// These are pronunciation illustrations, not new kana IDs or a vocabulary course.
const illustrations={
 hiragana:{
  sokuon:[['っ+k','kk','がっこう'],['っ+s','ss','まっすぐ'],['っ+t','tt','きって'],['っ+p','pp','きっぷ']],
  long:[['ああ','aa','おばあさん'],['いい','ii','おじいさん'],['うう','uu','くうき'],['ええ','ee','ねえさん'],['おお','oo','おおきい'],null,null,null,['えい','ei','せんせい'],['おう','ou','こうこう']]},
 katakana:{
  sokuon:[['ッ+k','kk','クッキー'],['ッ+s','ss','エッセイ'],['ッ+t','tt','セット'],['ッ+p','pp','カップ']],
  long:[['アア','aa','カー'],['イイ','ii','キー'],['ウウ','uu','クール'],['エエ','ee','ケーキ'],['オオ','oo','コート'],null,null,null,['エイ','ei','エイ'],['オウ','ou','オウム']]}
};
const esc=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function basicChartSlots(script){
 const basic=kana.filter(k=>k.script===script&&k.group==='basic');
 const byReading=Object.fromEntries(basic.map(k=>[k.romaji,k]));
 return [...basic.filter(k=>k.row<7),byReading.ya,null,byReading.yu,null,byReading.yo,
 ...basic.filter(k=>k.row===8),byReading.wa,null,null,null,byReading.wo,byReading.n,null,null,null,null];
}
export function kanaPronunciation(k){return k.romaji==='wo'?(k.script==='hiragana'?'お':'オ'):k.symbol;}
export function kanaChart({script,showReading,reading}){
 const label=script==='hiragana'?'平假名':'片假名',small=script==='hiragana'?'っ':'ッ';
 const tile=k=>k?`<button class="chart-kana" data-chart-kana="${k.id}" data-pronounce="${kanaPronunciation(k)}" aria-label="聆聽 ${k.symbol} 發音"><span class="kana-character" lang="ja">${k.symbol}</span>${showReading?`<span class="kana-romaji">${esc(reading(k.romaji==='wo'?{...k,romaji:'o'}:k))}</span>`:''}</button>`:'<span class="chart-gap" aria-hidden="true"></span>';
 const samples=(items,kind)=>`<div class="pronunciation-patterns ${kind}">${items.map(item=>{if(!item)return '<span class="chart-gap" aria-hidden="true"></span>';const [symbol,romaji,text]=item;return `<button class="pattern-tile" data-pronounce="${esc(text)}" aria-label="${esc(symbol)}，${esc(romaji)}；聆聽完整發音示例 ${esc(text)}"><span class="pattern-symbol" lang="ja">${esc(symbol)}</span><span class="pattern-reading">${esc(romaji)}</span><small>聽例：<span lang="ja">${esc(text)}</span></small></button>`;}).join('')}</div>`;
 const group=(id,title,note)=>`<section class="chart-section" data-section="${id}"><h2>${title}</h2><p>${note}</p><div class="chart-grid ${id==='contracted'?'chart-contracted':''}">${kana.filter(k=>k.script===script&&k.group===id).map(tile).join('')}</div><button class="text-button" data-chart-practice="${id}">練習${title}・10 題 →</button></section>`;
 return `<div id="kana-chart" data-script="${script}"><nav class="chart-script-tabs" aria-label="假名種類">${[['hiragana','平假名'],['katakana','片假名']].map(([id,name])=>`<button data-script="${id}" aria-pressed="${script===id}" class="${script===id?'selected':''}">${name}</button>`).join('')}</nav>
 <header class="chart-heading"><h1>認識${label}</h1><p>點選假名，直接聽日語發音。先認形，再慢慢記住讀音。</p><button class="primary" data-action="practice">開始練習・${label}清音 →</button><small>從目前文字的 46 個清音抽選 10 題；不會切換循序課程。</small><button class="text-button" data-action="romaji">${showReading?'隱藏':'顯示'}讀音</button></header>
 <section class="chart-section" data-section="basic"><h2>清音</h2><p>46 個假名。「を／ヲ」作助詞時通常讀 o，羅馬字也常表記 wo；測驗保留 wo。「ん／ン」是鼻音，通常不在單字開頭。</p><div class="chart-grid">${basicChartSlots(script).map(tile).join('')}</div></section>
 ${group('voiced','濁音和半濁音','25 個假名。ぢ／ヂ 與 じ／ジ 通常同讀 ji；づ／ヅ 與 ず／ズ 通常同讀 zu。')}
 ${group('contracted','拗音','33 組。い段假名與小寫 ゃ・ゅ・ょ／ャ・ュ・ョ 組合，各組讀成一拍，例如 きゃ／キャ。')}
 <section class="chart-section" data-section="sokuon"><h2>小寫${small}</h2><p>促音「${small}」佔一拍：k、t、p 前保持阻塞，s 前延長摩擦音，再接後面的音；不是把整個音節念兩次。一般大小的 つ／ツ 讀 tsu，與促音不同。</p><p>發音示例：請聽完整組合比較節奏，不單獨播放「${small}」或羅馬字；按鈕會朗讀標示的完整示例。這些是發音示例，不是單字課程，也不列入作答進度。</p>${samples(illustrations[script].sokuon,'sokuon-patterns')}</section>
 <section class="chart-section" data-section="long-vowels"><h2>長元音</h2>${script==='hiragana'?'<p>長元音比短元音多一拍。平假名常見寫法：あ段＋あ、い段＋い、う段＋う；え段＋い、 お段＋う 常讀成長音，也有 ええ、 おお 等寫法（如 おおきい）。</p><p>えい／おう 並非在所有詞語、語境都固定合成長音；仔細發音或跨語素等情形可能分開讀，要隨詞語與實際語音學習。</p>':'<p>片假名通常用長音符號「ー」，將前一個元音延長一拍。下表 アア～オオ 是元音配對示意，實際常寫作 アー～オー；按鈕播放標示的完整示例。</p><p>エイ／オウ 並非一律合成長音，應依詞語讀音；例如 エイ、オウム。不要把所有配對當作固定拼寫規則。</p>'}<p>發音示例：聽完整詞語／組合中的長短差異，不是單字課程，不增加假名數量、練習進度或寶石。裝置合成語音僅供參考，未提供錄音或語音評分。</p>${samples(illustrations[script].long,'long-patterns')}</section>
 <p class="scope-note">使用裝置已安裝的 ja-JP 日語語音。點選聆聽不計作答；若無日語語音會提示安裝，不以其他語言代替。</p></div>`;
}
