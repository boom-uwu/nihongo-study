import './style.css';
import { kana } from './kana.js';
import { createQuiz, answerQuiz, nextQuestion, quizSummary, recordAttempt, mistakes, progressSummary } from './core.js';
import { readCache, writeCache } from './progress.js';
import { createCloud } from './cloud.js';
import { japaneseVoice } from './speech.js';

const $ = s => document.querySelector(s);
const escape = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={tab:'basic',script:'hiragana',group:'basic',romaji:true,review:false,quiz:null,user:null,progress:readCache(localStorage,null),status:'loading',message:'正在檢查雲端設定',ready:false,pending:0};
let toastTimer;
function notify(text) {$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),5000);}
function persist() {try{writeCache(localStorage,state.user?.uid,state.progress);}catch{notify('瀏覽器無法儲存本機快取，關閉前請匯出進度。');}}
const cloud=createCloud(change=>{
  const reset=change.reset;
  if(reset){state.quiz=null;state.review=false;state.progress=readCache(localStorage,change.user?.uid);}
  state={...state,...change};
  if(change.progress)persist();
  render();
});
const icon={leaf:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M26 5C11 2 3 10 8 20c9 7 19-1 18-15Z"/><path d="M6 27 22 10"/></svg>',speaker:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m11 5-6 5H2v4h3l6 5V5Zm5 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>'};
const phrases=[
  {title:'第一站・打招呼',tag:'禮貌表達',jp:'すみません。',reading:'sumimasen',meaning:'不好意思／打擾一下。',note:'問路或請店員幫忙之前，可以先說這句。',example:'すみません。えきは どこですか。',translation:'不好意思，車站在哪裡？'},
  {title:'第二站・點一杯茶',tag:'餐廳點餐',jp:'おちゃを ひとつ ください。',reading:'ocha o hitotsu kudasai',meaning:'請給我一杯茶。',note:'「を」在這裡讀作 o；「ください」表示「請給我」。',example:'これを ひとつ ください。',translation:'請給我這個一份。'},
  {title:'第三站・找到車站',tag:'交通問路',jp:'えきは どこですか。',reading:'eki wa doko desu ka',meaning:'車站在哪裡？',note:'助詞「は」在句中讀作 wa；「どこ」詢問位置。',example:'トイレは どこですか。',translation:'洗手間在哪裡？'},
  {title:'第四站・好好道謝',tag:'旅行日常',jp:'ありがとうございます。',reading:'arigatou gozaimasu',meaning:'謝謝您。',note:'向店員、帶路的人或幫助你的人表達感謝。',example:'ありがとうございます。たすかりました。',translation:'謝謝您，幫了大忙。'},
];
function pool() {return kana.filter(k=>k.script===state.script && k.group===state.group && (!state.review || state.progress[k.id]?.lastCorrect===false));}
function header() {
  return `<aside class="sidebar"><a class="brand" href="./" aria-label="日和首頁"><span class="brand-symbol">${icon.leaf}</span><span>日和<small>NIHONGO STUDY</small></span></a><p class="sidebar-caption">自己的步調，也能走得很遠。</p><nav aria-label="學習區域">${[['basic','基礎','01'],['advanced','進階','02'],['exam','模擬測驗','03']].map(([id,label,num])=>`<button data-tab="${id}" class="nav-item ${state.tab===id?'active':''}" ${state.tab===id?'aria-current="page"':''}><span>${num}</span>${label}<b aria-hidden="true">↗</b></button>`).join('')}</nav><div class="sidebar-bottom"><span class="tiny-seal">日々</span><p>不用一次學會全部。<br>今天，認識一個新的字。</p><button class="text-button" data-action="export">匯出學習進度 ↗</button></div></aside>`;
}
function statusView(){
  const offline=!navigator.onLine;
  const label=offline?'離線模式':({saved:'已同步',saving:'儲存中',offline:'離線模式',local:'本機練習',loading:'連線中',unavailable:'雲端未設定',error:'需要留意'}[state.status] || '本機練習');
  return `<div class="cloud-state ${offline?'offline':state.status}"><span class="status-dot"></span><span>${label}</span></div>`;
}
function stats(){
  const s=progressSummary(state.progress);
  return `<section id="stats" class="stats" aria-label="實際學習進度"><div><small>已練習假名</small><strong>${s.practiced}<span> / ${kana.length}</span></strong></div><div><small>累積作答</small><strong>${s.attempts}<span> 題</span></strong></div><div><small>整體正確率</small><strong>${s.attempts?s.accuracy+'%':'—'}<span>${s.attempts?'':'尚未作答'}</span></strong></div><button data-action="review" class="review-stat"><span>待複習</span><strong>${mistakes(state.progress).length}</strong><span>個假名 →</span></button></section>`;
}
function basic(){
 const cards=pool();
 const practiced=cards.filter(k=>state.progress[k.id]?.attempts>0).length;
 return `<section class="intro"><div><span class="eyebrow">はじめまして / 從這裡開始</span><h1>每天一點，<br class="mobile-break">日文更近一點。</h1><p>從五十音開始，聽一聽、認一認，再試著記住。</p></div><div class="intro-stamp" aria-hidden="true"><span>あ</span><small>一字，一步。</small></div></section>${stats()}
 <div class="study-layout"><section class="study-panel"><div class="section-heading"><div><span class="eyebrow">KANA LIBRARY</span><h2>${state.review?'錯題複習':'我的五十音'}</h2></div><span class="count-label">${cards.length} 個假名</span></div>
 <div class="segmented" aria-label="假名種類">${[['hiragana','平假名'],['katakana','片假名']].map(([id,label])=>`<button data-script="${id}" class="${state.script===id?'selected':''}" aria-pressed="${state.script===id}">${label}<span>${id==='hiragana'?'あ':'ア'}</span></button>`).join('')}</div>
 <div class="lesson-tabs" aria-label="課程範圍">${[['basic','清音'],['voiced','濁音・半濁音'],['contracted','拗音']].map(([id,label])=>`<button data-group="${id}" class="${state.group===id?'selected':''}" aria-pressed="${state.group===id}">${label}</button>`).join('')}</div>
 <div class="library-tools"><span>${state.review?'只顯示最近一次答錯的假名':'點選卡片，查看讀音與練習紀錄'}</span><button class="text-button" data-action="romaji">${state.romaji?'隱藏':'顯示'}羅馬拼音</button></div>
 ${state.review?'<button class="back-link" data-action="all">← 回到全部假名</button>':''}
 <div class="kana-grid ${state.group==='contracted'?'contracted':''}">${cards.map(k=>{const p=state.progress[k.id];return `<button class="kana-card ${p?.lastCorrect===true?'learned':p?.lastCorrect===false?'needs-review':''}" data-kana="${k.id}" aria-label="${k.symbol}，查看卡片"><span class="kana-character" lang="ja">${k.symbol}</span>${state.romaji?`<span class="kana-romaji">${k.romaji}</span>`:''}<span class="card-dot" aria-label="${p ? (p.lastCorrect?'上次答對':'上次答錯'):'尚未作答'}"></span></button>`;}).join('')}</div>
 ${!cards.length?'<div class="empty"><span>よし！</span><h3>這個範圍沒有待複習的假名</h3><p>做一次練習，最近答錯的字會出現在這裡。</p><button class="secondary" data-action="all">瀏覽全部假名</button></div>':''}
 <div class="legend"><span><i class="dot learned"></i>上次答對</span><span><i class="dot wrong"></i>上次答錯</span><span><i class="dot"></i>尚未作答</span></div>
 <p class="lesson-note">${state.group==='basic'?'清音表包含 46 字。「を」羅馬字慣用 wo，作助詞時讀作 o；「ん」為鼻音。':state.group==='voiced'?'ぢ／ヂ 與 じ／ジ 在現代標準日語通常同讀 ji；づ／ヅ 與 ず／ズ 通常同讀 zu。測驗會接受它們相同的羅馬字讀音。':'拗音由「い段假名」與小寫 ゃ・ゅ・ょ 組合，例如 きゃ = kya。此處收錄常用的 33 組。'}</p>
 </section><aside class="practice-rail"><section class="practice-card"><span class="eyebrow">A LITTLE PRACTICE</span><h2>記住的最好方式，<br>是試著想起來。</h2><p>看假名，選出羅馬字讀音。<br>每次作答都會留下真實紀錄。</p><div class="mini-progress"><span>目前範圍已練習</span><b>${practiced} / ${cards.length}</b></div><div class="progress-track"><div style="width:${cards.length?practiced/cards.length*100:0}%"></div></div><button class="primary" data-action="practice" ${!cards.length?'disabled':''}>開始 10 題練習 <span>→</span></button><small>題目隨機排列・不計時・最多 10 題</small></section>
 <section class="note-card"><span class="note-title">小小學習筆記</span><h3>先認形，再聽音。</h3><p>試著遮住羅馬字，用眼睛認字，再點開卡片聽發音。一次一行就很好。</p><div class="note-kana" lang="ja">あ → a → あ</div></section><section class="privacy-note"><strong>${state.user?'個人進度，跨裝置接續。':'先練習，隨時都能開始。'}</strong><p>${state.user?'登入後只讀寫你的個人紀錄。雲端狀態以伺服器確認為準。':'未登入的進度只存在這個瀏覽器，不會自動合併到登入帳號。可匯出 JSON 備份。'}</p></section></aside></div>`;
}
function advanced(){return `<section class="intro"><div><span class="eyebrow">ことばを使おう / 旅行小練習</span><h1>把假名，放進生活裡。</h1><p>四段簡短的旅行表達。從讀懂一句，到試著說一句。</p></div><span class="intro-stamp phrase-stamp" aria-hidden="true">話</span></section><div class="advanced-intro"><b>旅途中的第一句日文</b><span>原創入門教材・不是完整文法課程</span></div><section class="phrase-list">${phrases.map((p,i)=>`<article class="phrase-card"><div class="phrase-index">0${i+1}</div><div class="phrase-content"><span class="eyebrow">${p.tag}</span><h2>${p.title}</h2><p class="phrase-jp" lang="ja">${p.jp}</p>${state.romaji?`<p class="phrase-reading">${p.reading}</p>`:''}<p class="phrase-meaning">${p.meaning}</p><p>${p.note}</p><div class="phrase-example"><span lang="ja">${p.example}</span><small>${p.translation}</small></div></div><button class="sound-button" data-phrase="${i}" aria-label="朗讀${p.title}">${icon.speaker}</button></article>`).join('')}</section><p class="scope-note">發音使用裝置的 ja-JP 語音，聲音品質與可用性依瀏覽器而異。進階課程目前不記錄完成度，亦未提供間隔複習排程。</p>`;}
function exam(){return `<section class="intro"><div><span class="eyebrow">ためしてみよう / 檢查自己的記憶</span><h1>不求滿分，<br>只求比昨天更熟悉。</h1><p>讓平假名與片假名交錯出現，練習真正認出每個字。</p></div><div class="intro-stamp" aria-hidden="true"><span>試</span><small>慢慢來就好。</small></div></section><section class="exam-panel"><div class="exam-art" aria-hidden="true"><span>あ</span><span>ア</span></div><div><span class="eyebrow">KANA CHECK / 20 QUESTIONS</span><h2>五十音綜合測驗</h2><p>隨機 20 題，從清音、濁音、半濁音與拗音中抽選。<br>不限時間，答完立即看結果；答錯的字會加入複習。</p><dl class="exam-facts"><div><dt>題型</dt><dd>四選一・認字讀音</dd></div><div><dt>範圍</dt><dd>平假名＋片假名</dd></div></dl><button class="primary" data-action="exam">開始 20 題測驗 <span>→</span></button></div></section><section class="scope-card"><span class="scope-tag">內容範圍說明</span><h2>日檢題庫尚未提供</h2><p>這是五十音記憶練習，不是 JLPT 模擬考，也不代表任何日檢程度。完整文法、單字、閱讀與聽解題庫目前不在本版範圍內。</p></section>`;}
function quizView(){
 const qz=state.quiz,s=quizSummary(qz);
 if(qz.index>=qz.questions.length){
 const wrong=qz.answers.filter(a=>!a.correct);
 return `<section class="result-panel"><span class="eyebrow">おつかれさま / 這次練習完成了</span><h1>${s.correct===s.total?'每一題，都認出來了。':'每一次想起來，都是進步。'}</h1><div class="result-score"><strong>${s.correct} / ${s.total}</strong><span>答對題數</span></div><p>本次正確率 <b>${s.percent}%</b>，實際作答 ${s.answered} 題。</p><p class="result-storage">${state.user?'雲端儲存狀態請以上方提示為準；有待傳或錯誤不代表已儲存。':'本次作答已加入本機進度，尚未同步雲端。'}</p>${wrong.length?`<div class="result-mistakes"><h2>下次再認識這些字</h2><div>${wrong.map(a=>{const k=kana.find(k=>k.id===a.id);return `<button data-kana="${k.id}"><span lang="ja">${k.symbol}</span><small>${k.romaji}</small></button>`;}).join('')}</div></div>`:'<p class="success-note">這次沒有錯題。換個範圍，再挑戰一次吧。</p>'}<div class="result-actions">${wrong.length?'<button class="primary" data-action="retry">只練這次錯題 →</button>':''}<button class="secondary" data-action="finish">回到學習</button><button class="text-button" data-action="export">匯出進度 ↗</button></div></section>`;
 }
 const q=qz.questions[qz.index],a=qz.answers[qz.index];
 return `<section class="quiz-panel"><div class="quiz-top"><button class="text-button" data-action="quit">← 結束練習</button><span>第 ${qz.index+1} / ${s.total} 題</span><span>已答對 ${s.correct} 題</span></div><div class="progress-track quiz-track"><div style="width:${s.answered/s.total*100}%"></div></div><span class="eyebrow">${q.script==='hiragana'?'HIRAGANA / 平假名':'KATAKANA / 片假名'}</span><h1>這個假名，怎麼讀？</h1><div class="quiz-symbol" lang="ja">${q.symbol}</div><div class="quiz-options">${q.options.map(option=>`<button data-answer="${option}" ${a?'disabled':''} class="${a?(option===q.romaji?'answer-correct':option===a.selected?'answer-wrong':''):''}">${option}</button>`).join('')}</div><div class="quiz-feedback" aria-live="polite">${a?`<strong class="${a.correct?'correct-text':'wrong-text'}">${a.correct?'答對了！':'再記住一次：'} ${q.symbol} → ${q.romaji}</strong><button class="text-button" data-speak="${q.id}" aria-label="聆聽這題發音">${icon.speaker} 聽發音</button><button class="primary" data-action="next">${qz.index===s.total-1?'查看結果':'下一題'} <span>→</span></button>`:'<p>選出正確讀音。先想一想，再作答。</p>'}</div></section>`;
}
function render(){
 const active=document.activeElement;
 const focusKey=active?.dataset.tab?`[data-tab="${active.dataset.tab}"]`:null;
 $('#app').innerHTML=`<a class="skip-link" href="#main">跳到主要內容</a>${header()}<div class="workspace"><header class="topbar"><span class="breadcrumb">日語自習室 <span>/</span> ${state.tab==='basic'?'基礎學習':state.tab==='advanced'?'旅行表達':'自我測驗'}</span><div class="account-area">${statusView()}<button class="account-button" data-action="${state.user?'logout':'login'}">${state.user?'登出':'Google 登入'} <span aria-hidden="true">↗</span></button></div></header><div class="status-message ${state.status==='error'?'error-message':''}" role="status">${escape(!navigator.onLine?'離線模式・未完成同步的作答請保持此頁開啟，並匯出備份。':state.message)}${state.user?'<span class="account-label">個人帳號</span>':''}</div><main id="main" tabindex="-1">${state.quiz?quizView():state.tab==='basic'?basic():state.tab==='advanced'?advanced():exam()}</main><footer><span>日和・日語自習室</span><span>小小練習，慢慢累積。<span class="footer-jp" lang="ja">また明日。</span></span></footer></div><dialog id="kana-dialog" aria-labelledby="dialog-title"></dialog><div id="toast" class="toast" role="status"></div>`;
 if(focusKey)$(focusKey)?.focus({preventScroll:true});
}
function startQuiz(selected,count=10){
 if(state.user && !state.ready){notify('還在讀取雲端進度，或目前沒有存取權限。請等待連線或登出使用訪客模式。');return;}
 state.quiz=createQuiz(selected,count,Math.random,kana);render();$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function card(id){
 const k=kana.find(k=>k.id===id);if(!k)return;
 const p=state.progress[id];
 const special=k.romaji==='wo'?'「を／ヲ」作助詞時讀作 o，羅馬字表記慣用 wo。':id.endsWith('-d')?'現代標準日語通常與 じ／ず（ジ／ズ）同音。':'';
 const dialog=$('#kana-dialog');
 dialog.innerHTML=`<button class="dialog-close" data-action="close" aria-label="關閉卡片" autofocus>×</button><span class="eyebrow">${k.script==='hiragana'?'HIRAGANA / 平假名':'KATAKANA / 片假名'}</span><h2 id="dialog-title" lang="ja">${k.symbol}</h2>${state.romaji?`<p class="dialog-reading">${k.romaji}</p>`:''}<button class="secondary listen" data-speak="${id}">${icon.speaker} 聽聽發音</button>${special?`<p class="special-note">${special}</p>`:''}<div class="card-history"><div><span>累積作答</span><b>${p?.attempts||0}</b></div><div><span>答對次數</span><b>${p?.correct||0}</b></div><div><span>最近一次</span><b>${p?(p.lastCorrect?'答對':'待複習'):'尚未作答'}</b></div></div><p class="dialog-hint">讀音由裝置的日語語音提供。</p>`;
 dialog.showModal();
}
async function speak(text){
 if(!('speechSynthesis' in window)){notify('這個瀏覽器不支援語音朗讀。');return;}
 const voice=await japaneseVoice(speechSynthesis);
 if(!voice){notify('裝置尚無日語語音。請在系統語音設定安裝日本語（ja-JP），再重試。');return;}
 speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='ja-JP';utterance.rate=0.8;utterance.voice=voice;
 utterance.onerror=()=>notify('無法播放日語發音，請確認裝置有日語語音或稍後重試。');speechSynthesis.speak(utterance);
}
function exportProgress(){
 const data={format:'nihongo-study',version:1,exportedAt:new Date().toISOString(),scope:state.user?'account-cache':'guest-local',cloudStatus:state.status,progress:state.progress};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`nihongo-progress-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('已匯出 JSON 備份。這不代表資料已同步雲端。');
}
document.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button || button.disabled)return;
 if(button.dataset.tab){if(state.quiz && !confirm('離開會結束本次練習；已作答紀錄會保留。'))return;state.tab=button.dataset.tab;state.quiz=null;render();return;}
 if(button.dataset.script){state.script=button.dataset.script;render();return;}
 if(button.dataset.group){state.group=button.dataset.group;render();return;}
 if(button.dataset.kana){card(button.dataset.kana);return;}
 if(button.dataset.speak){speak(kana.find(k=>k.id===button.dataset.speak).symbol);return;}
 if(button.dataset.phrase){speak(phrases[Number(button.dataset.phrase)].jp);return;}
 if(button.hasAttribute('data-answer')){
   const before=state.quiz;const after=answerQuiz(before,button.dataset.answer);if(after===before)return;
   const answer=after.answers.at(-1);state.quiz=after;state.progress=recordAttempt(state.progress,answer.id,answer.correct);persist();
   if(state.user)cloud.save(answer.id,answer.correct);
   render();return;
 }
 switch(button.dataset.action){
 case 'romaji':state.romaji=!state.romaji;render();break;
 case 'review':state.review=true;state.tab='basic';render();break;
 case 'all':state.review=false;render();break;
 case 'practice':startQuiz(pool());break;
 case 'exam':startQuiz(kana,20);break;
 case 'next':state.quiz=nextQuestion(state.quiz);render();break;
 case 'retry':{const ids=state.quiz.answers.filter(a=>!a.correct).map(a=>a.id);startQuiz(kana.filter(k=>ids.includes(k.id)),ids.length);break;}
 case 'finish':state.quiz=null;state.tab='basic';render();break;
 case 'quit':if(confirm('結束這次練習？已作答的紀錄會保留。')){state.quiz=null;render();}break;
 case 'close':$('#kana-dialog').close();break;
 case 'login':cloud.login();break;
 case 'logout':cloud.logout();break;
 case 'export':exportProgress();break;
 }
});
document.addEventListener('click',e=>{if(e.target===$('#kana-dialog')){const rect=e.target.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)e.target.close();}});
window.addEventListener('online',()=>{cloud.networkChanged();render();});window.addEventListener('offline',()=>{cloud.networkChanged();render();});
window.addEventListener('beforeunload',e=>{if(state.pending){e.preventDefault();e.returnValue='';}});
render();cloud.init();
