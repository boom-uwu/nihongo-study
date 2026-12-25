import { kana } from './kana.js';

// These are pronunciation illustrations, not new kana IDs or a vocabulary course.
const illustrations={
 hiragana:{
  sokuon:[['きて','きて（無促音）'],['きって','きって（有促音）'],['かこ','かこ（無促音）'],['かっこ','かっこ（有促音）']],
  long:[['おばさん','おばさん（短音 あ）'],['おばあさん','おばあさん（長音 あ）'],['おじさん','おじさん（短音 い）'],['おじいさん','おじいさん（長音 い）'],['くうき','くうき（うう）'],['せんせい','せんせい（えい）'],['とけい','とけい（えい）'],['こうこう','こうこう（おう）'],['おおきい','おおきい（おお）']]},
 katakana:{
  sokuon:[['ベッド','ベッド（小寫 ッ）'],['カップ','カップ（小寫 ッ）']],
  long:[['カー','カー（長音 ア）'],['キー','キー（長音 イ）'],['クール','クール（長音 ウ）'],['ケーキ','ケーキ（長音 エ）'],['コート','コート（長音 オ）']]}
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
 const samples=items=>`<div class="pronunciation-samples">${items.map(([text,label])=>`<button class="secondary" data-pronounce="${esc(text)}" aria-label="聆聽發音示例 ${esc(text)}"><span lang="ja">${esc(label)}</span><small>點選聆聽</small></button>`).join('')}</div>`;
 const group=(id,title,note)=>`<section class="chart-section" data-section="${id}"><h2>${title}</h2><p>${note}</p><div class="chart-grid ${id==='contracted'?'chart-contracted':''}">${kana.filter(k=>k.script===script&&k.group===id).map(tile).join('')}</div><button class="text-button" data-chart-practice="${id}">練習${title}・10 題 →</button></section>`;
 return `<div id="kana-chart" data-script="${script}"><nav class="chart-script-tabs" aria-label="假名種類">${[['hiragana','平假名'],['katakana','片假名']].map(([id,name])=>`<button data-script="${id}" aria-pressed="${script===id}" class="${script===id?'selected':''}">${name}</button>`).join('')}</nav>
 <header class="chart-heading"><h1>認識${label}</h1><p>點選假名，直接聽日語發音。先認形，再慢慢記住讀音。</p><button class="primary" data-action="practice">開始練習・${label}清音 →</button><small>從目前文字的 46 個清音抽選 10 題；不會切換循序課程。</small><button class="text-button" data-action="romaji">${showReading?'隱藏':'顯示'}讀音</button></header>
 <section class="chart-section" data-section="basic"><h2>清音</h2><p>46 個假名。「を／ヲ」作助詞時通常讀 o，羅馬字也常表記 wo；測驗保留 wo。「ん／ン」是鼻音，通常不在單字開頭。</p><div class="chart-grid">${basicChartSlots(script).map(tile).join('')}</div></section>
 ${group('voiced','濁音和半濁音','25 個假名。ぢ／ヂ 與 じ／ジ 通常同讀 ji；づ／ヅ 與 ず／ズ 通常同讀 zu。')}
 ${group('contracted','拗音','33 組。い段假名與小寫 ゃ・ゅ・ょ／ャ・ュ・ョ 組合，各組讀成一拍，例如 きゃ／キャ。')}
 <section class="chart-section" data-section="sokuon"><h2>小寫${small}</h2><p>促音「${small}」表示一拍的停頓：先短暫阻住氣流，再接下一個子音，不是一般可單獨朗讀的音節。大寫的 つ／ツ 是 tsu，與促音不同。</p><p>發音示例：請聽完整組合比較節奏，不單獨播放「${small}」。這些是發音示例，不是單字課程，也不列入作答進度。</p>${samples(illustrations[script].sokuon)}</section>
 <section class="chart-section" data-section="long-vowels"><h2>長元音</h2>${script==='hiragana'?'<p>長元音比短元音多一拍。平假名常見寫法：あ段＋あ、い段＋い、う段＋う；え段＋い、 お段＋う 常讀成長音，也有 ええ、 おお 等寫法（如 おおきい）。</p><p>えい／おう 並非在所有詞語、語境都固定合成長音；仔細發音或跨語素等情形可能分開讀，要隨詞語與實際語音學習。</p>':'<p>片假名通常用長音符號「ー」，將前一個元音延長一拍。例如 カー、キー、クー、ケー、コー；不是把「ー」當作獨立音節朗讀。</p>'}<p>發音示例：聽完整詞語／組合中的長短差異，不是單字課程，不增加假名數量、練習進度或寶石。裝置合成語音僅供參考，未提供錄音或語音評分。</p>${samples(illustrations[script].long)}</section>
 <p class="scope-note">使用裝置已安裝的 ja-JP 日語語音。點選聆聽不計作答；若無日語語音會提示安裝，不以其他語言代替。</p></div>`;
}
