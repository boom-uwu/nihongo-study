import {readNavigation,writeNavigation,validateNavigation,stageNavigation} from './navigation.js';
import './style.css';
import './stages.css';
import './teaching.css';
import {createTeachingRun,teachingAction} from './teaching.js';
import {teachingView} from './teaching-view.js';
import {displayRomaji} from './romaji-display.js';
import {refreshNewWordTooltips} from './new-word-tooltip.js';
import {pickStageToken,removeStageToken,clearStageTokens} from './stage-bank.js';
import {createLessonQuiz} from './stages.js';
import {completeStageLesson,readGuestLessonProgress,GUEST_LESSONS,mergeLessonProgress} from './stage-lesson-progress.js';
import {stagesView,stageQuizView} from './stages-view.js';
import {perfectLesson} from './stage-perfect.js';
import {createResultCelebration,animateResult} from './result-celebration.js';
const resultCelebration=createResultCelebration(()=>animateResult(document.querySelector('.stage-result')));
import {railState} from './right-rail.js';
import {createClickSound} from './interaction-sound.js';
import {createQuestionAudio} from './question-audio.js';
import {installPromptSpeech} from './prompt-words.js';
import {vocabulary,encounterVocabulary,readGuestVocabulary,GUEST_VOCABULARY} from './vocabulary.js';
import {createAvatarEditor} from './avatar-editor.js';
import { kana } from './kana.js';
import { kanaChart, kanaPronunciation } from './kana-chart.js';
import { hiraganaRows, rowComplete, currentRow, createRowQuiz } from './course.js';
import { createQuiz, selectQuiz, checkQuiz, nextQuestion, quizSummary, recordAttempt, mistakes, progressSummary } from './core.js';
import { readCache, writeCache } from './progress.js';
import { createCloud } from './cloud.js';
import { japaneseVoice } from './speech.js';
import { optionSpeech } from './option-speech.js';
import { dayKey, gameView } from './game.js';
import { placementQuestions, placementResult, placementLabels } from './placement.js';
import { defaultPreferences, validatePreferences } from './preferences.js';
import {navigationIcon} from './nav-icons.js';

const GUEST_PREFERENCES='nihongo-guest-preferences-v1';
function guestPreferences(){try{return validatePreferences(JSON.parse(localStorage.getItem(GUEST_PREFERENCES)));}catch{return defaultPreferences();}}
function hiragana(text){return text.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));}
function reading(k){return state.preferences.annotation==='kana'?hiragana(k.symbol):k.romaji;}
function applyPreferences(){
 const prefs=state.preferences,root=document.documentElement;
 root.dataset.theme=prefs.theme==='system'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):prefs.theme;
 root.dataset.motion=prefs.animations?'on':'off';state.romaji=prefs.showReading;
}
const interactionSound=createClickSound(undefined,undefined,()=>state.preferences.soundEffects);
let speechGeneration=0,speechOwner='';
function cancelSpeech(owner){if(owner&&speechOwner!==owner)return;speechGeneration++;speechOwner='';window.speechSynthesis?.cancel();}
const questionAudio=createQuestionAudio((text,valid)=>speak(text,{valid,automatic:true}),cancelSpeech);
const promptSpeech=installPromptSpeech(document,speak,cancelSpeech);
async function updatePreferences(change){
 if(state.preferencesSaving)return;
 const prefs=validatePreferences({...state.preferences,...change});
 if(!state.user){state.preferences=prefs;localSet(GUEST_PREFERENCES,JSON.stringify(prefs));render();return;}
 if(!state.preferencesReady||!navigator.onLine){notify('雲端設定尚未確認或目前離線，暫時無法變更。');return;}
 const uid=state.user.uid;state.preferencesSaving=true;render();
 let message;try{const result=await cloud.savePreferences(prefs);if(state.user?.uid!==uid)return;if(result.ok)state.preferences=prefs;message=result.message;}catch{message='設定未確認儲存，請重試。';}
 state.preferencesSaving=false;render();notify(message);
}
function settingsView(){
 const prefs=state.preferences,disabled=state.preferencesSaving||(state.user&&!state.preferencesReady);
 const toggle=(key,label,note)=>`<div class="setting-row"><div><strong>${label}</strong><p>${note}</p></div><button class="toggle ${prefs[key]?'on':''}" role="switch" aria-label="${label}" aria-checked="${prefs[key]}" data-preference="${key}" ${disabled?'disabled':''}><span></span></button></div>`;
 return `<section class="intro"><div><h1>設置</h1><p>${state.user?'個人偏好儲存於帳號，等候雲端確認後生效。':'訪客偏好只在這個瀏覽器，不會自動複製到帳號。'}</p></div></section><section class="settings-panel"><h2>學習體驗</h2>${toggle('soundEffects','音效','點按時的短促原創輕響，不含音樂。'+(!(window.AudioContext||window.webkitAudioContext)?'此瀏覽器不支援互動音效。':''))}${toggle('animations','動畫','開場小動畫與操作動態；永遠尊重系統減少動態設定。')}${toggle('encouragement','鼓勵訊息','每日練習成功簽到後，顯示連續學習鼓勵。')}<div class="setting-row"><div><strong>聽力練習（尚未提供）</strong><p>目前是認字與短句辨識，未開放聽力題庫。</p></div><button class="toggle" disabled role="switch" aria-label="聽力練習（尚未提供）" aria-checked="false"><span></span></button></div><h2>外觀</h2><div class="setting-row"><label for="theme-select">主題</label><select id="theme-select" ${disabled?'disabled':''}>${[['dark','深色'],['light','淺色'],['system','系統']].map(([id,label])=>`<option value="${id}" ${prefs.theme===id?'selected':''}>${label}${id==='dark'?'（預設）':''}</option>`).join('')}</select></div><h2>日語讀音</h2>${toggle('showReading','標註讀音','在假名卡片與旅行短句顯示讀音提示。')}<div class="annotation-options">${[['romaji','羅馬拼音','ア → a'],['kana','日語假名','ア → あ']].map(([id,label,example])=>`<button class="${prefs.annotation===id?'selected':''}" data-annotation="${id}" aria-pressed="${prefs.annotation===id}" ${disabled?'disabled':''}><strong>${label}</strong><span>${example}</span></button>`).join('')}</div><p class="settings-note">${state.preferencesSaving?'正在儲存設定…':state.user?'雲端偏好不會從訪客資料自動複製。':'訪客設定儲存於本機；清除網站資料後會重設。'}</p></section>`;
}
function shopView(){const available=state.user&&state.gameReady&&state.game&&navigator.onLine;return `<section class="intro"><div><h1>寶石小店</h1><p>寶石來自每日完成 20 寶石與每連續 3 天另 100 寶石，不提供購買或其他商品。</p></div><span class="large-gem" aria-hidden="true">◆</span></section><section class="shop-card"><span class="gem">◆</span><div><h2>補簽一次</h2><p>選擇首次使用日至昨天的漏簽日期，再完成專屬 10 題練習。</p><p>完成並經雲端確認後才扣 50 寶石。不是預購券，不會提前扣款；每日最多補一次。</p><strong>50 寶石</strong><small>目前餘額：${available?state.game.gems:'—'} ◆</small><button class="primary" data-action="shop-makeup" ${!available||state.game.gems<50||state.game.lastMakeupDay===dayKey()?'disabled':''}>選日期並練習 →</button><p>${!available?'登入並等待雲端確認後使用。':state.game.lastMakeupDay===dayKey()?'今天已補簽過。':state.game.gems<50?'寶石不足 50。':'中途退出，不扣寶石、不補簽。'}</p></div></section>`;}
function helpView(){return `<section class="intro"><div><h1>幫助</h1></div></section><section class="profile-panel"><h2>每天怎麼簽到？</h2><p>登入後從「每日任務」完成 10 題，不要求全對。普通範圍練習與綜合測驗不算每日任務。日期依台灣時間。</p><h2>寶石與補簽</h2><p>每日任務完成獲得 20 寶石，每連續 3 天另獲得 100 寶石；漏一天會中斷。補簽需先有 50 寶石、選日期、再答完 10 題，雲端確認才扣款。每天最多一次。</p><h2>資料在哪裡？</h2><p>訪客只存在本機，不會自動合併進帳號。登入後以個人雲端紀錄為準，離線與未確認狀態不代表已成功儲存。可從更多匯出 JSON 備份。</p><h2>聽不到發音？</h2><p>朗讀需要裝置安裝 ja-JP 日語語音。互動音效可在設置關閉，不影響朗讀。沒有音樂，也沒有 JLPT 認證或完整聽力題庫。</p><button class="secondary" data-tab="settings">開啟設置</button></section>`;}


const DISMISSED='nihongo-onboarding-dismissed-v1';
const GUEST_PLACEMENT='nihongo-guest-placement-v1';
function localGet(key){try{return localStorage.getItem(key);}catch{return null;}}
function localSet(key,value){try{localStorage.setItem(key,value);}catch{/* Private browsing can disable storage. */}}
function guestPlacement(){try{return JSON.parse(localGet(GUEST_PLACEMENT));}catch{return null;}}
const mascot=`<span class="riceball" aria-hidden="true"><span class="rice-face"><i></i><i></i><b></b></span><span class="seaweed"></span></span>`;
function shiftedDay(day,offset){const date=new Date(`${day}T12:00:00Z`);date.setUTCDate(date.getUTCDate()+offset);return date.toISOString().slice(0,10);}
function dismissIntro(){localSet(DISMISSED,'1');state.onboarding=false;}
function currentPlacement(){return state.user?state.placement:guestPlacement();}
function onboardingView(){return `<div class="onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="onboarding-title"><section class="onboarding-card"><button class="text-button onboarding-skip" data-action="onboarding-skip">先跳過</button><div class="intro-animation">${mascot}<span class="floating-kana">あ</span><span class="floating-kana second">い</span></div><h1 id="onboarding-title">從平假名第一行開始</h1><p>先認識 あいうえお，點選假名聽讀音，再練習同一行。一步一步，不會混入片假名或旅行單字。</p><p class="muted">只是入門建議，不是 JLPT 程度認證。${state.user?'完成後存入此帳號。':'訪客結果只留在這個瀏覽器，不會自動轉入帳號。'}</p><button class="primary" data-action="beginner-start">從 あいうえお 開始 →</button><button class="text-button" data-action="placement-start">選用：10 題程度探索（含片假名與旅行短句）</button><button class="text-button" data-action="onboarding-skip">直接去學習</button></section></div>`;}
function dayStrip(days,today,start=today){return Array.from({length:7},(_,i)=>{const date=shiftedDay(start,i),done=days?.[date]===true;return `<div class="week-day ${done?'done':date===today||date===shiftedDay(today,1)?'upcoming':''}" aria-label="${date} ${done?'已完成':date>today?'尚未到來':'未完成'}"><small>${['日','一','二','三','四','五','六'][new Date(`${date}T12:00:00Z`).getUTCDay()]}</small><b>${done?'✓':date.slice(8)}</b><span>${date.slice(5)}</span></div>`;}).join('');}
function rightRail(){
 const today=dayKey(),info=railState(state,today,navigator.onLine),locked=Boolean(state.quiz);
 const row=hiraganaRows[state.quiz?.courseRow??selectedCourseRow()];
 const ready=info.available&&state.ready&&state.vocabularyReady;
 const note=!state.user?'訪客練習留在本機；登入後開啟簽到。':!info.available?'雲端未確認，暫不顯示數值。':info.completed?'今天已確認完成，明天見。':info.active?'目前每日任務的實際作答進度。':'答完 10 題並確認後簽到，不必全對。';
 return `<aside class="right-rail" aria-label="學習小幫手"><section class="rail-totals" aria-label="帳號學習狀態"><div class="rail-streak" role="img" aria-label="連續學習 ${info.streak} 天" title="連續學習 ${info.streak} 天"><svg viewBox="0 0 32 36" aria-hidden="true" focusable="false"><path d="M17 2c2 8 11 10 11 20a12 12 0 0 1-24 0c0-6 4-10 8-14 0 5 1 7 3 8 3-5 3-9 2-14Z" fill="#ff943d"/><path d="M17 17c0 5 6 7 6 11a7 7 0 0 1-14 0c0-3 2-6 5-8 0 3 1 4 2 5 2-3 2-5 1-8Z" fill="#ffe08a"/></svg><strong>${info.streak}</strong></div><div class="rail-gems" role="img" aria-label="寶石 ${info.gems}，${info.available?'雲端確認':'雲端尚未確認'}" title="寶石 ${info.gems}，${info.available?'雲端確認':'雲端尚未確認'}"><svg viewBox="0 0 36 36" aria-hidden="true" focusable="false"><path d="m9 5 18 0 7 10-16 18L2 15Z" fill="#38bbed"/><path d="m9 5 5 10h8l5-10M2 15h32M14 15l4 18 4-18" fill="none" stroke="#b5edff" stroke-width="2" stroke-linejoin="round"/><path d="m9 5 5 10H2Z" fill="#7cddff"/></svg><strong>${info.gems}</strong></div></section><section class="rail-profile">${avatarEditor.markup()}<div><strong>${escape(state.user?.displayName|| (state.user?'個人帳號':'訪客'))}</strong><small>${state.user?'個人學習檔案':'只儲存在此瀏覽器'}</small></div><button class="text-button" data-action="view-profile" ${locked?'disabled':''}>查看檔案 →</button></section><section class="rail-daily" aria-labelledby="rail-daily-title"><div class="rail-heading"><h2 id="rail-daily-title">每日 10 題</h2><button class="text-button" data-tab="daily" ${locked?'disabled':''} ${state.tab==='daily'?'aria-current="page"':''}>詳情／日曆</button></div><p class="rail-row" lang="ja">${row.cards.map(k=>k.symbol).join('')}</p><p class="rail-mix">${row.cards.length} 題假名 ＋ ${10-row.cards.length} 題單字</p><div class="daily-progress"><span>今日作答</span><strong class="daily-progress-label">${info.progress} / 10</strong></div><div class="progress-track" role="progressbar" aria-label="今日每日任務作答" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${info.progress}"><div style="width:${info.progress*10}%"></div></div><button class="primary" data-action="daily" ${!ready||info.completed||locked?'disabled':''}>${info.completed?'今天已完成 ✓':info.active?'每日任務作答中':locked?'請先結束目前練習':'開始今日 10 題 →'}</button><p class="rail-note" role="status">${note}</p><small class="rail-reward">每日完成20寶石・每連續3天另100寶石</small></section></aside>`;
}
function dailyView(){
 const today=dayKey(),game=state.game,available=Boolean(state.user&&state.gameReady&&game&&navigator.onLine);
 const yesterday=shiftedDay(today,-1),selected=state.makeupDate||'';
 const missed=Boolean(selected&&game&&selected>=game.startDay&&selected<=yesterday&&!game.days[selected]);
 const canMakeup=available&&missed&&game.gems>=50&&game.lastMakeupDay!==today;
 const assessment=currentPlacement();
 return `<section class="daily-board daily-calendar" aria-label="每日學習任務"><div class="daily-side"><h1>簽到日曆</h1><p>依台灣日期・每日完成20寶石・每連續3天另100寶石。</p><div class="week-strip">${dayStrip(available?game.days:{},today,shiftedDay(today,-6))}</div><details class="makeup"><summary>簽到日曆與補簽 <span>50 ◆ / 次</span></summary><p>可補首次使用日至昨天的漏簽。每天最多補一次；答完 10 題才扣 50 寶石並補簽，中途退出免費。補簽不發每日 20 寶石；每日練習與補簽分開計算。</p><label for="makeup-date">選擇漏簽日期</label><input id="makeup-date" type="date" min="${game?.startDay||today}" max="${yesterday}" value="${escape(selected)}" ${!available||game.startDay>yesterday?'disabled':''}><p class="makeup-hint">${!available?'登入並等候雲端確認後使用。':game.lastMakeupDay===today?'今天已使用過補簽。':game.gems<50?'寶石不足 50，暫時無法補簽。':selected?(game.days[selected]?'這天已完成，無須補簽。':missed?`${selected} 漏簽・完成 10 題扣 50 寶石。`:'請選擇可補簽的漏簽日期。'):'選好日期後，開始專屬補簽練習。'}</p><button class="secondary" data-action="makeup" ${canMakeup?'':'disabled'}>為 ${escape(selected||'所選日期')} 補簽・50 ◆</button>${available?`<div class="calendar-history"><strong>已完成日期</strong><p>${Object.keys(game.days).filter(date=>game.days[date]).sort().reverse().map(date=>`<span>${date} ✓</span>`).join('')||'還沒有完成日期，從今天開始。'}</p><small>累積補簽 ${game.makeupCount} 次。日曆僅呈現已完成日期，不推測個別日期的完成方式。</small></div>`:''}</details></div></section><section class="placement-banner"><div><strong>選用工具：程度探索</strong><span>含片假名與旅行短句；結果不影響平假名課程。${assessment?`上次 ${assessment.score} / 10・僅為入門建議`:''}</span></div><button class="secondary" data-action="placement">選用：10 題探索 →</button></section>`;
}
function streakView(){
 const info=state.celebration;if(!info)return '';
 const today=info.today,game=info.game,view=gameView(game,today),streak=view.streak??view.currentStreak??0,next=(Math.floor(streak/3)+1)*3;
 return `<div class="celebration-overlay" role="dialog" aria-modal="true" aria-labelledby="streak-title"><section class="streak-card"><span class="eyebrow">今天的練習，雲端已確認</span><h1 id="streak-title">連續 ${streak} 天！<br>一起走向第 ${next} 天。</h1><div class="warm-scene">${mascot}<span class="warm-flame" aria-hidden="true"></span></div>${info.reward>0?`<p class="earned">◆ 這次實際獲得 ${info.reward} 寶石</p>`:''}<div class="streak-calendar"><div class="week-strip">${dayStrip(game.days,today,shiftedDay(today,-3))}</div><p>明天再來，替小小的學習火苗添一點暖。<br>不求滿分，記得回來就很好。</p></div><button class="primary" data-action="celebration-close">收到，明天見！</button></section></div>`;
}
function checkButton(quiz){
 return `<button class="primary" data-action="check" ${quiz.selected===undefined?'disabled':''}>檢查</button>`;
}
function placementView(){
 const quiz=state.quiz,s=quizSummary(quiz);
 if(quiz.index>=10){const result=placementResult(quiz.answers);return `<section class="result-panel placement-result">${mascot}<span class="eyebrow">你的日文小探索完成了</span><h1>${placementLabels[result.recommendation]}</h1><div class="result-score"><strong>${result.score} / 10</strong><span>答對題數</span></div><p>${result.recommendation==='kana-start'?'先從平假名清音開始，每次學一小行。':result.recommendation==='kana-strengthen'?'多練片假名與拗音，把容易混淆的字變成朋友。':'可以試試旅行短句，同時繼續鞏固假名。'}</p><p>這是起點建議，不是 JLPT 程度認證。</p><p class="result-storage">${escape(quiz.storageMessage||'正在儲存結果…')}</p>${quiz.saveFailed?'<button class="secondary" data-action="placement-save">重試儲存結果</button>':''}<button class="primary" data-action="finish">開始我的學習 →</button><button class="text-button" data-action="placement">再探索一次</button></section>`;}
 const q=quiz.questions[quiz.index],a=quiz.answers[quiz.index];
 return `<section class="quiz-panel placement-quiz"><div class="quiz-top"><button class="text-button" data-action="quit">← 離開小探索</button><span>起點探索 ${quiz.index+1} / 10</span><span>不限時</span></div><div class="progress-track"><div style="width:${s.answered*10}%"></div></div><span class="eyebrow">${q.kind==='kana'?'認一認假名':'旅行表達'}</span><h1>${q.prompt}</h1><div class="quiz-symbol ${q.kind==='phrase'?'phrase-symbol':''}" lang="ja">${q.symbol}</div>${q.kind==='phrase'?`<button class="secondary listen" data-question-speak aria-label="聆聽題目日語">${icon.speaker} 聽日文</button>`:''}<div class="quiz-options">${q.options.map(option=>`<button data-answer="${escape(option)}" ${a?'disabled':''} aria-pressed="${option===quiz.selected}" class="${a?(option===q.romaji?'answer-correct':option===a.selected?'answer-wrong':''):option===quiz.selected?'answer-selected':''}">${escape(option)}</button>`).join('')}</div><div class="quiz-feedback" aria-live="polite">${a?`<strong class="${a.correct?'correct-text':'wrong-text'}">${a.correct?'認出來了！':'答錯了，正確答案：'} ${q.romaji}</strong><button class="primary" data-action="next">繼續</button>`:`<p>憑現在的印象選就好，不會影響假名練習紀錄。</p>${checkButton(quiz)}`}</div></section>`;
}
async function saveAssessment(){
 const quiz=state.quiz;if(quiz?.context!=='placement'||quiz.answers.length!==10||quiz.saving)return;
 const result=placementResult(quiz.answers);quiz.saving=true;quiz.saveFailed=false;
 if(!state.user){localSet(GUEST_PLACEMENT,JSON.stringify(result));quiz.storageMessage='結果僅存於這個瀏覽器；不會自動複製到登入帳號。';quiz.saving=false;render();return;}
 const uid=state.user.uid;
 try{const response=await cloud.savePlacement(result);if(state.quiz!==quiz||state.user?.uid!==uid)return;quiz.storageMessage=response.message;quiz.saveFailed=!response.ok;if(response.ok)state.placement=result;}catch{if(state.quiz!==quiz)return;quiz.storageMessage='雲端儲存未成功，請重試。';quiz.saveFailed=true;}
 quiz.saving=false;render();
}
function startDaily(context){
 const game=state.game,today=dayKey(),target=context==='daily'?today:state.makeupDate;
 if(!state.user||!state.gameReady||!game||!navigator.onLine){notify('請登入並等待雲端確認後再開始任務。');return;}
 if(game.days[target]){notify('這天已完成，不會重複簽到。');return;}
 if(context==='makeup'){
 if(!target||target<game.startDay||target>=today||game.gems<50||game.lastMakeupDay===today){notify('無法補簽：請確認日期、寶石餘額與今日補簽次數。');return;}
 if(!confirm(`補簽 ${target}：完成全部 10 題後扣除 50 寶石並簽到。中途離開不扣款。確定開始？`))return;
 }
 startCourse(context,target);
}
async function completeQuest(){
 const quiz=state.quiz;if(!quiz||!['daily','makeup'].includes(quiz.context)||quiz.answers.length!==10||quiz.completing||quiz.completion?.ok)return;
 if(quiz.context==='daily'&&quiz.targetDay!==dayKey()){quiz.completion={ok:false,message:'已跨過台灣午夜。這次不會轉為付費補簽；請重新開始今日任務。'};render();return;}
 const uid=state.user?.uid;if(!uid||!state.gameReady){quiz.completion={ok:false,message:'雲端尚未就緒，尚未簽到或扣款。'};render();return;}
 quiz.completing=true;render();
 try{const result=await cloud.completeDay(quiz.targetDay,quiz.answers.length,quiz.context==='makeup'?'makeup':'daily');if(state.quiz!==quiz||state.user?.uid!==uid)return;quiz.completion=result;if(result.ok&&result.game)state.game=result.game;
 if(result.ok&&result.changed===true&&state.preferences.encouragement&&quiz.context==='daily'&&quiz.targetDay===dayKey())state.celebration={today:quiz.targetDay,game:result.game||state.game,reward:result.reward||0};
 }catch{if(state.quiz!==quiz)return;quiz.completion={ok:false,message:'雲端未確認完成，請重試；此頁不會自行發放寶石。'};}
 quiz.completing=false;render();
}

const $ = s => document.querySelector(s);
const escape = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={stages:readGuestLessonProgress(localStorage),stagesReady:false,stagesError:'',stagePage:'overview',stageUnit:0,stageLesson:0,vocabularyGeneration:0,vocabulary:readGuestVocabulary(localStorage),vocabularyReady:false,vocabularyError:'',vocabularyUnsaved:{},courseRow:null,preferences:guestPreferences(),preferencesReady:false,preferencesSaving:false,moreOpen:false,mobileNavOpen:false,onboarding:!localGet(DISMISSED),placement:null,game:null,gameReady:false,makeupDate:'',celebration:null,tab:'basic',script:'hiragana',group:'basic',romaji:true,review:false,quiz:null,user:null,progress:readCache(localStorage,null),status:'loading',message:'正在檢查雲端設定',ready:false,pending:0};
// Keep route content neutral until actual Auth confirms its owner. An explicit
// guest choice remains usable during a stalled connection; first-null preserves it.
let navigationOwner=null,pendingNavigation=null,guestBootstrapReleased=false;
// Availability bound only: successful loads never wait for this timer.
let routeWaitTimer,routeWaitExpired=false;
function waitForRoute(waiting){
 if(!waiting){clearTimeout(routeWaitTimer);routeWaitTimer=null;routeWaitExpired=false;return;}
 if(!routeWaitTimer&&!routeWaitExpired)routeWaitTimer=setTimeout(()=>{routeWaitTimer=null;routeWaitExpired=true;render();},15000);
}
function blankRoute(){
 $('#app').innerHTML='<span class="route-status" role="status">正在載入頁面</span>';
 refreshNewWordTooltips();
}
function loadNavigation(uid){
 navigationOwner=uid??null;
 const route=readNavigation(localStorage,navigationOwner);
 // A remembered non-learning destination must not be covered by the default intro.
 // This is session presentation only; do not manufacture a dismissed preference.
 if(route.tab!=='basic')state.onboarding=false;
 pendingNavigation=route.tab==='stages'&&route.stagePage==='guide'?route:null;
 Object.assign(state,{tab:'basic',script:'hiragana',group:'basic',review:false,stagePage:'overview',stageLesson:0,stageUnit:0},stageNavigation(route,{ready:!uid&&!state.stages.invalid,completed:state.stages.completedLessons,invalid:state.stages.invalid}));
}
function rememberNavigation(){
 if(pendingNavigation){
  if(state.quiz||state.tab!=='stages'||!['path','guide'].includes(state.stagePage))pendingNavigation=null;
  else if(!state.user||state.stagesReady){Object.assign(state,stageNavigation(pendingNavigation,{ready:!state.stages.invalid,completed:state.stages.completedLessons,invalid:state.stages.invalid}));pendingNavigation=null;}
 }
 if((!state.authResolved&&!['unavailable','error'].includes(state.status))||pendingNavigation)return;
 let route=validateNavigation({version:1,...state});
 if(state.quiz?.context==='stage')route=validateNavigation({version:1,tab:'stages',stagePage:'guide',stageLesson:state.quiz.lessonId});
 writeNavigation(localStorage,navigationOwner,route);
}
loadNavigation(null);
let toastTimer;
function notify(text) {$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),5000);}
function persist() {try{writeCache(localStorage,state.user?.uid,state.progress);}catch{notify('瀏覽器無法儲存本機快取，關閉前請匯出進度。');}}
const cloud=createCloud(change=>{
  avatarEditor.update(change);
  const reset=change.reset;
  if(reset){state.stages=change.user?{version:2,completedLessons:0,legacyCompletedUnits:0}:readGuestLessonProgress(localStorage);state.stagesReady=false;state.stagesError='';state.stagePage='overview';state.stageUnit=0;state.stageLesson=0;state.vocabularyGeneration++;state.vocabulary=change.user?{}:readGuestVocabulary(localStorage);state.vocabularyReady=false;state.vocabularyError='';state.vocabularyUnsaved={};state.courseRow=null;state.quiz=null;state.celebration=null;state.makeupDate='';state.preferences=change.user?defaultPreferences():guestPreferences();state.preferencesReady=false;state.preferencesSaving=false;state.game=null;state.gameReady=false;state.placement=null;state.review=false;state.progress=readCache(localStorage,change.user?.uid);}
  if(!reset&&change.stages)change={...change,stages:mergeLessonProgress(state.stages,change.stages)};
  state={...state,...change,...(change.vocabulary?{vocabulary:{...change.vocabulary,...state.vocabularyUnsaved}}:{})};
  if(reset){state.moreOpen=false;loadNavigation(state.user?.uid);}
  if(!state.preferences)state.preferences=state.user?defaultPreferences():guestPreferences();
  if(change.placement){dismissIntro();}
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
const avatarEditor=createAvatarEditor({cloud,getUser:()=>state.user,render,mascot});
function header() {
  return `<aside class="sidebar" data-nav-expanded="${state.mobileNavOpen}"><div class="brand-row"><a class="brand" href="./" aria-label="日和首頁"><span class="brand-symbol">${mascot}</span><span>日和</span></a></div><button class="mobile-nav-toggle" data-action="toggle-navigation" aria-label="${state.mobileNavOpen?'收合導覽':'展開導覽'}" aria-expanded="${state.mobileNavOpen}" aria-controls="learning-navigation personal-navigation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><nav id="learning-navigation" aria-label="學習區域">${[['basic','學習','▰'],['kana','文字','あ'],['exam','模擬測驗','◇'],['stages','階段','▱'],['teaching','教學','▤'],['shop','寶石小店','◆'],['more','更多','•••']].map(([id,label,num])=>`<button data-tab="${id}" class="nav-item ${state.tab===id?'active':''}" ${state.tab===id?'aria-current="page"':''}><span class="nav-icon">${navigationIcon(id)}</span>${label}<b aria-hidden="true">↗</b></button>`).join('')}${state.moreOpen?'<div class="more-popover"><button data-tab="settings">設置</button><button data-tab="help">幫助</button><button data-action="export">匯出學習進度 JSON ↗</button><button data-action="'+(state.user?'logout':'login')+'">'+(state.user?'登出':'Google 登入')+'</button></div>':''}</nav><nav id="personal-navigation" class="sidebar-profile" aria-label="個人區域"><button data-tab="profile" class="nav-item ${state.tab==='profile'?'active':''}" ${state.tab==='profile'?'aria-current="page"':''}><span class="nav-icon">${avatarEditor.markup()}</span>個人檔案</button></nav></aside>`;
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
function selectedCourseRow(){return state.courseRow??currentRow(state.progress);}
function courseView(){
 const index=selectedCourseRow(),row=hiraganaRows[index],done=rowComplete(state.progress,index),unlocked=currentRow(state.progress);
 return `<section class="intro"><div><h1>先把平假名，慢慢記住。</h1><p>46 個清音・10 行。點選假名聽讀音，每行各字練一次，再用已學假名認識入門單字。</p></div></section><section id="hiragana-course" class="course-panel study-panel"><div class="section-heading"><div><span class="eyebrow">第 ${index+1} / 10 行</span><h2>${row.cards.map(k=>k.symbol).join('')}</h2></div><span class="count-label">${done?'這一行已完成 ✓':'先看卡片，再練習'}</span></div><nav class="course-rows" aria-label="平假名課程">${hiraganaRows.map(r=>`<button data-course-row="${r.index}" ${r.index>unlocked?'disabled':''} aria-pressed="${index===r.index}" class="${index===r.index?'selected':''}">${r.cards.map(k=>k.symbol).join('')} ${rowComplete(state.progress,r.index)?'✓':''}</button>`).join('')}</nav><div class="course-cards">${row.cards.map(k=>`<article class="course-kana"><button class="kana-card" data-pronounce="${k.romaji==='wo'?'お':k.symbol}" aria-label="聆聽 ${k.symbol} 發音"><span class="kana-character" lang="ja">${k.symbol}</span>${state.romaji?`<span class="kana-romaji">${reading(k)}</span>`:''}</button></article>`).join('')}</div><p class="lesson-note">「を」作助詞通常讀 o（表記 wo）；「ん」通常不在單字開頭。本次 ${row.cards.length} 題假名＋${10-row.cards.length} 題單字。每個字實際練習且最近一次答對後，才能前往下一行。不會自動跳到片假名。</p><button class="primary" data-action="course-practice" ${state.user&&(!state.ready||!state.vocabularyReady)?'disabled':''}>練習這一行・10 題 →</button>${done&&index<9?`<button class="secondary" data-course-row="${index+1}">前往下一行：${hiraganaRows[index+1].cards.map(k=>k.symbol).join('')} →</button>`:done?'<p class="success-note">46 個平假名清音都練習過了！可以回頭複習；其他工具由你自行選擇。</p>':''}<p><button class="text-button" data-tab="kana">選用工具：完整假名資料庫（含片假名）</button></p></section>${stats()}<p class="course-tools"><button class="text-button" data-action="placement">選用：10 題程度探索 →</button></p>`;
}
function startCourse(context='course',targetDay=null){
 if(state.user&&(!state.ready||!state.vocabularyReady)){notify('請等待假名與單字雲端紀錄載入後再開始。');return;}
 const index=selectedCourseRow();state.courseRow=index;
 const key=`nihongo-mixed-recent-v1:${state.user?.uid||'guest'}:${index}`;let recent=[];try{recent=JSON.parse(localGet(key))||[];}catch{/* no history */}
 const quiz=createRowQuiz(index,Math.random,Array.isArray(recent)?recent:[]);
 quiz.questions=quiz.questions.map(q=>({...q,isNew:q.kind==='vocabulary'&&!state.vocabulary[q.id]}));
 localSet(key,JSON.stringify(quiz.questions.filter(q=>q.kind==='vocabulary').map(q=>q.id)));
 state.quiz={...quiz,context,targetDay};render();$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function basic(){
 if(state.tab==='basic')return courseView();
 if(!state.review)return kanaChart({script:state.script,showReading:state.romaji,reading})+stats();
 const cards=pool();
 const practiced=cards.filter(k=>state.progress[k.id]?.attempts>0).length;
 return `${state.tab==='basic'?dailyView():'<section class="intro"><div><h1>我的五十音</h1></div></section>'}${stats()}
 <div class="study-layout"><section class="study-panel"><div class="section-heading"><div><h2>${state.review?'錯題複習':'我的五十音'}</h2></div><span class="count-label">${cards.length} 個假名</span></div>
 <div class="segmented" aria-label="假名種類">${[['hiragana','平假名'],['katakana','片假名']].map(([id,label])=>`<button data-script="${id}" class="${state.script===id?'selected':''}" aria-pressed="${state.script===id}">${label}<span>${id==='hiragana'?'あ':'ア'}</span></button>`).join('')}</div>
 <div class="lesson-tabs" aria-label="課程範圍">${[['basic','清音'],['voiced','濁音・半濁音'],['contracted','拗音']].map(([id,label])=>`<button data-group="${id}" class="${state.group===id?'selected':''}" aria-pressed="${state.group===id}">${label}</button>`).join('')}</div>
 <div class="library-tools"><span>${state.review?'只顯示最近一次答錯的假名':'點選假名，直接聽發音；聆聽不計作答'}</span><button class="text-button" data-action="romaji">${state.romaji?'隱藏':'顯示'}${state.preferences.annotation==='kana'?'假名讀音':'羅馬拼音'}</button></div>
 ${state.review?'<button class="back-link" data-action="all">← 回到全部假名</button>':''}
 <div class="kana-grid ${state.group==='contracted'?'contracted':''}">${cards.map(k=>{const p=state.progress[k.id];return `<button class="kana-card ${p?.lastCorrect===true?'learned':p?.lastCorrect===false?'needs-review':''}" data-kana="${k.id}" aria-label="${k.symbol}，點選聆聽發音"><span class="kana-character" lang="ja">${k.symbol}</span>${state.romaji?`<span class="kana-romaji">${reading(k)}</span>`:''}<span class="card-dot" aria-label="${p ? (p.lastCorrect?'上次答對':'上次答錯'):'尚未作答'}"></span></button>`;}).join('')}</div>
 ${!cards.length?'<div class="empty"><span>よし！</span><h3>這個範圍沒有待複習的假名</h3><p>做一次練習，最近答錯的字會出現在這裡。</p><button class="secondary" data-action="all">瀏覽全部假名</button></div>':''}
 <div class="legend"><span><i class="dot learned"></i>上次答對</span><span><i class="dot wrong"></i>上次答錯</span><span><i class="dot"></i>尚未作答</span></div>
 <p class="lesson-note">${state.group==='basic'?'清音表包含 46 字。「を」羅馬字慣用 wo，作助詞時讀作 o；「ん」為鼻音。':state.group==='voiced'?'ぢ／ヂ 與 じ／ジ 在現代標準日語通常同讀 ji；づ／ヅ 與 ず／ズ 通常同讀 zu。測驗會接受它們相同的羅馬字讀音。':'拗音由「い段假名」與小寫 ゃ・ゅ・ょ 組合，例如 きゃ = kya。此處收錄常用的 33 組。'}</p>
 </section><aside class="practice-rail"><section class="practice-card"><h2>目前範圍練習</h2><p>看假名，選出羅馬字讀音。<br>每次作答都會留下真實紀錄。</p><div class="mini-progress"><span>目前範圍已練習</span><b>${practiced} / ${cards.length}</b></div><div class="progress-track"><div style="width:${cards.length?practiced/cards.length*100:0}%"></div></div><button class="primary" data-action="practice" ${!cards.length?'disabled':''}>開始 10 題練習 <span>→</span></button><small>題目隨機排列・不計時・最多 10 題</small></section>
 <section class="privacy-note"><strong>${state.user?'個人進度，跨裝置接續。':'先練習，隨時都能開始。'}</strong><p>${state.user?'登入後只讀寫你的個人紀錄。雲端狀態以伺服器確認為準。':'未登入的進度只存在這個瀏覽器，不會自動合併到登入帳號。可匯出 JSON 備份。'}</p></section></aside></div>`;
}
function profileView(){const assessment=currentPlacement();return `<section class="intro"><div><h1>我的學習小檔案</h1><p>${state.user?'個人帳號・'+escape(state.user.displayName||state.user.email||'已登入'):'訪客模式・資料只在這個瀏覽器，不會自動複製到帳號。'}</p></div>${avatarEditor.markup()}</section>${avatarEditor.view()}${stats()}<section class="profile-panel"><h2>起點探索</h2><p>${assessment?`${placementLabels[assessment.recommendation]}・${assessment.score} / 10`:'尚未完成此身分的起點探索。'}</p><p>不是 JLPT 程度認證；重新探索不改變假名作答紀錄。</p><button class="secondary" data-action="placement">重新探索 10 題</button></section>`;}
function moreView(){return `<section class="intro"><div><h1>把學習好好收起來。</h1><p>備份、重新探索，或管理目前登入。</p></div></section><section class="more-panel"><button class="secondary" data-tab="settings">設置</button><button class="secondary" data-tab="help">幫助</button><button class="secondary" data-action="export">匯出學習進度 JSON ↗</button><button class="secondary" data-action="placement">重新進行 10 題起點探索</button><button class="secondary" data-action="${state.user?'logout':'login'}">${state.user?'登出目前帳號':'Google 登入'}</button><p>匯出包含實際假名紀錄；匯出不等於完成雲端同步。</p></section>`;}
function advanced(){return `<section class="intro"><div><h1>把假名，放進生活裡。</h1><p>四段入門旅行表達，不是完整文法課程；不記錄完成度。</p></div><span class="intro-stamp phrase-stamp" aria-hidden="true">話</span></section><section class="phrase-list">${phrases.map((p,i)=>`<article class="phrase-card"><div class="phrase-index">0${i+1}</div><div class="phrase-content"><span class="eyebrow">${p.tag}</span><h2>${p.title}</h2><p class="phrase-jp" lang="ja">${p.jp}</p>${state.romaji?`<p class="phrase-reading">${state.preferences.annotation==='kana'?hiragana(p.jp):escape(displayRomaji(p.reading))}</p>`:''}<p class="phrase-meaning">${p.meaning}</p><p>${p.note}</p><div class="phrase-example"><span lang="ja">${p.example}</span><small>${p.translation}</small></div></div><button class="sound-button" data-phrase="${i}" aria-label="朗讀${p.title}">${icon.speaker}</button></article>`).join('')}</section>`;}
function exam(){return `<section class="intro"><div><h1>不求滿分，<br>只求比昨天更熟悉。</h1><p>讓平假名與片假名交錯出現，練習真正認出每個字。</p></div><div class="intro-stamp" aria-hidden="true"><span>試</span><small>慢慢來就好。</small></div></section><section class="exam-panel"><div class="exam-art" aria-hidden="true"><span>あ</span><span>ア</span></div><div><h2>五十音綜合測驗</h2><p>隨機 20 題，從清音、濁音、半濁音與拗音中抽選。<br>不限時間，答完立即看結果；答錯的字會加入複習。</p><dl class="exam-facts"><div><dt>題型</dt><dd>四選一・認字讀音</dd></div><div><dt>範圍</dt><dd>平假名＋片假名</dd></div></dl><button class="primary" data-action="exam">開始 20 題測驗 <span>→</span></button></div></section><section class="scope-card"><span class="scope-tag">內容範圍說明</span><h2>日檢題庫尚未提供</h2><p>這是五十音記憶練習，不是 JLPT 模擬考，也不代表任何日檢程度。完整文法、單字、閱讀與聽解題庫目前不在本版範圍內。</p></section>`;}
async function saveWord(id){
 const uid=state.user?.uid,generation=state.vocabularyGeneration;if(!uid)return;
 let result;try{result=await cloud.saveVocabulary(id);}catch{result={ok:false,message:'單字紀錄未確認，請重試。'};}
 if(state.user?.uid!==uid||generation!==state.vocabularyGeneration)return;
 if(result.ok){delete state.vocabularyUnsaved[id];state.vocabularyError='';}else state.vocabularyError=result.message;
 render();
}
function vocabularyQuizView(quiz,q,a,s){
 return `<section class="quiz-panel vocabulary-quiz"><div class="quiz-top"><button class="text-button" data-action="quit">← 結束練習</button><span>${quiz.context==='daily'?'每日任務':quiz.context==='makeup'?'補簽 '+quiz.targetDay:'行練習'}・第 ${quiz.index+1} / ${s.total} 題</span><span>已答對 ${s.correct} 題</span></div><div class="progress-track quiz-track"><div style="width:${s.answered/s.total*100}%"></div></div>${q.isNew?'<span class="new-word count-label">新單字</span>':''}<h1>這個日語，中文是？</h1><div class="quiz-symbol phrase-symbol" lang="ja">${q.symbol}</div><p class="vocabulary-romaji">${escape(displayRomaji(q.romaji))}</p><button class="secondary listen" data-question-speak aria-label="聆聽題目日語">${icon.speaker} 聽日文</button><div class="quiz-options">${q.options.map(option=>`<button data-answer="${escape(option)}" ${a?'disabled':''} aria-pressed="${option===quiz.selected}" class="${a?(option===q.meaning?'answer-correct':option===a.selected?'answer-wrong':''):option===quiz.selected?'answer-selected':''}">${escape(option)}</button>`).join('')}</div><div class="quiz-feedback" aria-live="polite">${a?`<strong class="${a.correct?'correct-text':'wrong-text'}">${a.correct?'答對了！':'答錯了，正確答案：'} ${q.symbol}・${escape(displayRomaji(q.romaji))} → ${q.meaning}</strong><button class="primary" data-action="next">繼續</button>`:`<p>選出中文意思。</p>${checkButton(quiz)}`}</div></section>`;
}
async function saveStageCompletion(){
 const quiz=state.quiz;if(quiz?.context!=='stage'||quiz.saving||quiz.stageResult?.ok)return;
 const uid=state.user?.uid,generation=state.vocabularyGeneration;quiz.saving=true;render();
 try{
  const local=uid?state.stages:readGuestLessonProgress(localStorage,true);
  const completedLessons=completeStageLesson(Math.max(state.stages.completedLessons,local.completedLessons),quiz);
  let result;
  if(uid){result=await cloud.saveStage(quiz);}else{const stages={version:2,completedLessons,legacyCompletedUnits:local.legacyCompletedUnits};if(completedLessons>local.completedLessons)localStorage.setItem(GUEST_LESSONS,JSON.stringify({version:2,completedLessons}));result={ok:true,stages,message:completedLessons===local.completedLessons?'這一關已完成；重練不重複計數。':'關卡完成已確認，僅儲存於這個瀏覽器。'};}
  if(state.quiz!==quiz||state.user?.uid!==uid||state.vocabularyGeneration!==generation)return;
  quiz.stageResult=result;if(result.ok){state.stages=mergeLessonProgress(state.stages,result.stages);state.stagesError='';}else state.stagesError=result.message;
 }catch{if(state.quiz!==quiz||state.vocabularyGeneration!==generation)return;quiz.stageResult={ok:false,message:'完成紀錄未確認儲存，未解鎖下一關。請重試或匯出作答。'};state.stagesError=quiz.stageResult.message;}
 quiz.saving=false;render();
 if(quiz.stageResult?.ok)saveStageReward();
}
async function saveStageReward(){
 const quiz=state.quiz,uid=state.user?.uid,generation=state.vocabularyGeneration;
 if(!uid||quiz?.context!=='stage'||!quiz.stageResult?.ok||quiz.rewardPending||quiz.rewardResult?.ok)return;
 try{perfectLesson(quiz);}catch{return;}
 quiz.rewardAccount=true;quiz.rewardPending=true;render();
 let result;try{result=await cloud.claimStagePerfect(quiz);}catch{result={ok:false,message:'完美獎勵尚未確認，請連線後重試。'};}
 if(state.quiz!==quiz||state.user?.uid!==uid||state.vocabularyGeneration!==generation)return;
 quiz.rewardResult=result;quiz.rewardPending=false;render();
}
function quizView(){
 const qz=state.quiz,s=quizSummary(qz);
 if(qz.context==='teaching')return teachingView(qz,mascot);
 if(qz.context==='stage')return stageQuizView({...qz,rewardAccount:!!state.user},mascot);
 if(qz.context==='placement')return placementView();
 if(qz.index>=qz.questions.length){
 const wrong=qz.answers.filter(a=>!a.correct&&a.kind!=='vocabulary');
 const wrongWords=qz.answers.filter(a=>!a.correct&&a.kind==='vocabulary');
 return `<section class="result-panel"><span class="eyebrow">おつかれさま / 這次練習完成了</span><h1>${s.correct===s.total?'每一題，都認出來了。':'每一次想起來，都是進步。'}</h1><div class="result-score"><strong>${s.correct} / ${s.total}</strong><span>答對題數</span></div><p>本次正確率 <b>${s.percent}%</b>，實際作答 ${s.answered} 題。</p>${qz.courseRow!=null?`<p class="mixed-result">假名 ${s.kana.correct} / ${s.kana.total}・單字 ${s.vocabulary.correct} / ${s.vocabulary.total}</p><p class="vocabulary-status">${escape(state.vocabularyError||(!state.user?'單字已遇見紀錄只存在本機。':Object.keys(state.vocabularyUnsaved).length?'單字紀錄尚未確認。':state.vocabularyReady?'單字紀錄已確認。':'單字紀錄連線中。'))}</p>${state.user&&Object.keys(state.vocabularyUnsaved).length?'<button class="secondary" data-action="vocabulary-retry">重試單字紀錄</button>':''}${wrongWords.length?`<div class="result-word-mistakes"><h2>再看看這些單字</h2>${wrongWords.map(a=>{const w=vocabulary.find(w=>w.id===a.id);return `<p lang="ja">${w.symbol}・${w.romaji}・${w.meaning}</p>`;}).join('')}</div>`:''}`:''}${['daily','makeup'].includes(qz.context)?`<div class="quest-result" role="status"><strong>${qz.context==='daily'?'每日任務':'補簽 '+qz.targetDay}</strong><p>${escape(qz.completing?'等待雲端確認…':qz.completion?.message||'10 題已完成，等待簽到確認。')}</p>${qz.completion?.ok?`<p>${qz.context==='makeup'?`實際扣除 ${qz.completion.cost||0} 寶石。`:''}${qz.completion.reward>0?`獲得 ${qz.completion.reward} 寶石。`:''}</p>`:qz.completing?'':'<button class="secondary" data-action="quest-retry">重新確認簽到</button>'}</div>`:''}<p class="result-storage">${state.user?'雲端儲存狀態請以上方提示為準；有待傳或錯誤不代表已儲存。':'本次作答已加入本機進度，尚未同步雲端。'}</p>${wrong.length?`<div class="result-mistakes"><h2>下次再認識這些字</h2><div>${wrong.map(a=>{const k=kana.find(k=>k.id===a.id);return `<button data-kana="${k.id}"><span lang="ja">${k.symbol}</span><small>${k.romaji}</small></button>`;}).join('')}</div></div>`:'<p class="success-note">假名沒有錯題。可以複習，或明確選擇下一步。</p>'}<div class="result-actions">${qz.courseRow!=null&&s.kana.correct===s.kana.total&&rowComplete(state.progress,qz.courseRow)&&qz.courseRow<9?`<button class="primary" data-action="course-next">下一行：${hiraganaRows[qz.courseRow+1].cards.map(k=>k.symbol).join('')} →</button>`:''}${wrong.length||wrongWords.length?`<button class="primary" data-action="retry">${qz.courseRow!=null?'再練這一行・10 題 →':'只練這次錯題 →'}</button>`:''}<button class="secondary" data-action="finish">回到學習</button><button class="text-button" data-action="export">匯出進度 ↗</button></div></section>`;
 }
 const q=qz.questions[qz.index],a=qz.answers[qz.index];
 if(q.kind==='vocabulary')return vocabularyQuizView(qz,q,a,s);
 return `<section class="quiz-panel"><div class="quiz-top"><button class="text-button" data-action="quit">← 結束練習</button><span>${qz.context==='daily'?'每日任務':qz.context==='makeup'?'補簽 '+qz.targetDay:'自由練習'}・第 ${qz.index+1} / ${s.total} 題</span><span>已答對 ${s.correct} 題</span></div><div class="progress-track quiz-track"><div style="width:${s.answered/s.total*100}%"></div></div><span class="eyebrow">${q.script==='hiragana'?'平假名':'片假名'}</span><h1>這個假名，怎麼讀？</h1><div class="quiz-symbol" lang="ja">${q.symbol}</div><div class="quiz-options">${q.options.map(option=>`<button data-answer="${option}" ${a?'disabled':''} aria-pressed="${option===qz.selected}" class="${a?(option===q.romaji?'answer-correct':option===a.selected?'answer-wrong':''):option===qz.selected?'answer-selected':''}">${option}</button>`).join('')}</div><div class="quiz-feedback" aria-live="polite">${a?`<strong class="${a.correct?'correct-text':'wrong-text'}">${a.correct?'答對了！':'答錯了，正確答案：'} ${q.symbol} → ${q.romaji}</strong><button class="text-button" data-speak="${q.id}" aria-label="聆聽這題發音">${icon.speaker} 聽發音</button><button class="primary" data-action="next">繼續</button>`:`<p>選出正確讀音。先想一想，再作答。</p>${checkButton(qz)}`}</div></section>`;
}
function positionMore(){
 const menu=$('.more-popover'),anchor=$('.sidebar [data-tab="more"]');
 if(!menu||!anchor||innerWidth<1100)return;
 const rect=anchor.getBoundingClientRect();menu.style.left=`${rect.right+12}px`;menu.style.top='0px';
 const first=menu.querySelector('button').getBoundingClientRect(),box=menu.getBoundingClientRect();
 const desired=rect.top+rect.height/2-(first.top+first.height/2-box.top);
 menu.style.top=`${Math.max(12,Math.min(desired,innerHeight-box.height-12))}px`;
}
// Reparent the single account control group; never duplicate focusable Auth actions.
function positionAccount(){
 const account=$('.account-area');
 if(!account)return;
 (innerWidth<=760?$('.brand-row'):$('.topbar')).append(account);
}
function stagePreparationView(){
 return `<section class="stage-preparation" role="status"><p>${escape(state.stagesError||(!navigator.onLine?'目前離線，無法確認這個帳號的關卡。':'關卡進度尚未確認，請檢查連線或稍後重試。'))}</p><button class="secondary" data-action="stage-path">先查看階段路線</button><button class="text-button" data-tab="basic">前往學習</button><a href="./">重新載入</a></section>`;
}
let renderedResultQuestions=null,feedbackRun=null,feedbackOwner=null;
function render(){
 // Immutable quiz updates retain questions; only an actual run/owner transition
 // cancels pending/active feedback (not CHECK, next, settings or cloud rerenders).
 const run=state.quiz?.questions??null,owner=state.user?.uid??null;
 if(run!==feedbackRun||owner!==feedbackOwner){interactionSound.cancel();feedbackRun=run;feedbackOwner=owner;}
 const retainedResultScene=renderedResultQuestions===state.quiz?.questions?$('.stage-result-scene'):null;
 promptSpeech.refresh();
 questionAudio.update(state.quiz);
 $('#app').dataset.started='true';
 const startupError=$('#startup-error');if(startupError)startupError.hidden=true;
 // A visible guest fallback stays usable if the network returns before Auth.
 if(!state.authResolved&&(['unavailable','error'].includes(state.status)||!navigator.onLine))guestBootstrapReleased=true;
 const waitingForIdentity=!state.authResolved&&!guestBootstrapReleased;
 if(waitingForIdentity){
  waitForRoute(true);
  if(!routeWaitExpired){blankRoute();return;}
  $('#app').innerHTML=`<aside class="startup-error" role="status"><p>載入時間較長，請檢查連線。</p><button class="secondary" data-action="continue-guest">先使用訪客模式</button><a href="./">重新載入</a><small>訪客資料只存在此瀏覽器；登入確認後會切換至該帳號。</small></aside><div id="toast" class="toast" role="status"></div>`;
  refreshNewWordTooltips();return;
 }
 rememberNavigation();
 const waitingForStage=pendingNavigation&&state.user&&!state.stagesReady;
 waitForRoute(waitingForStage);
 if(waitingForStage&&!routeWaitExpired&&!state.stagesError&&navigator.onLine&&state.status!=='error'){blankRoute();return;}
 applyPreferences();
 const active=document.activeElement;
 const focusKey=active?.dataset.tab?`[data-tab="${active.dataset.tab}"]`:active?.dataset.avatarAction?`[data-avatar-action="${active.dataset.avatarAction}"]`:active?.dataset.avatarPreset?`[data-avatar-preset="${active.dataset.avatarPreset}"]`:active?.id==='avatar-upload'?'#avatar-upload':active?.dataset.action==='toggle-navigation'?'.mobile-nav-toggle':null;
 $('#app').innerHTML=`<a class="skip-link" href="#main">跳到主要內容</a>${header()}<div class="workspace"><header class="topbar"><span class="breadcrumb">日語自習室 <span>/</span> ${({teaching:'教學',stages:'階段',basic:'學習',kana:'文字',daily:'每日任務',advanced:'旅行表達',exam:'模擬測驗',shop:'寶石小店',profile:'個人檔案',more:'更多',settings:'設置',help:'幫助'})[state.tab]}</span><div class="account-area">${statusView()}${state.user?avatarEditor.markup():''}<button class="account-button" data-action="${state.user?'logout':'login'}">${state.user?'登出':'Google 登入'} <span aria-hidden="true">↗</span></button></div></header><div class="status-message ${state.status==='saved'&&state.ready&&!state.pending&&navigator.onLine&&!state.vocabularyError&&!Object.keys(state.vocabularyUnsaved).length&&state.message==='已同步・雲端已確認'?'mobile-confirmed':''} ${state.status==='error'?'error-message':''}" role="status">${escape(!navigator.onLine?'離線模式・未完成同步的作答請保持此頁開啟，並匯出備份。':state.message)}${state.user?'<span class="account-label">個人帳號</span>':''}</div><div class="learning-layout"><main id="main" tabindex="-1">${pendingNavigation&&state.user&&!state.stagesReady?stagePreparationView():state.quiz?quizView():state.tab==='teaching'?teachingView(null,mascot):state.tab==='stages'?stagesView(state,mascot):['basic','kana'].includes(state.tab)?basic():state.tab==='advanced'?advanced():state.tab==='daily'?dailyView():state.tab==='profile'?profileView():state.tab==='more'?moreView():state.tab==='settings'?settingsView():state.tab==='shop'?shopView():state.tab==='help'?helpView():exam()}</main>${rightRail()}</div><footer><span>日和・日語自習室</span></footer></div><div id="toast" class="toast" role="status"></div>${state.onboarding?onboardingView():''}${streakView()}`;
 if(retainedResultScene&&$('.stage-result-scene'))$('.stage-result-scene').replaceWith(retainedResultScene);
 renderedResultQuestions=$('.stage-result-scene')?state.quiz?.questions:null;
 resultCelebration.update(state.quiz,{enabled:document.documentElement.dataset.motion==='on',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches});
 const overlay=$('.onboarding-overlay')||$('.celebration-overlay');$('.workspace').inert=Boolean(overlay);$('.sidebar').inert=Boolean(overlay);if(overlay)overlay.querySelector('button')?.focus({preventScroll:true});
 refreshNewWordTooltips();
 positionAccount();
 positionMore();
 if(focusKey)$(focusKey)?.focus({preventScroll:true});
}
function startQuiz(selected,count=10,context='general',targetDay=null){
 if(state.user && !state.ready){notify('還在讀取雲端進度，或目前沒有存取權限。請等待連線或登出使用訪客模式。');return;}
 state.quiz={...createQuiz(selected,count,Math.random,kana),context,targetDay};render();$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
async function speak(text,{valid=()=>true,automatic=false}={}){
 const generation=++speechGeneration;speechOwner=automatic?'automatic':'user';
 const current=()=>generation===speechGeneration&&valid();
 if(!('speechSynthesis' in window)){if(!automatic)notify('這個瀏覽器不支援語音朗讀。');return;}
 try{
  const voice=await japaneseVoice(speechSynthesis);
  if(!current())return;
  if(!voice){if(!automatic)notify('裝置尚無日語語音。請在系統語音設定安裝日本語（ja-JP），再重試。');return;}
  speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang='ja-JP';utterance.rate=0.8;utterance.voice=voice;
  utterance.onerror=()=>{if(current()&&!automatic)notify('無法播放日語發音，請確認裝置有日語語音或稍後重試。');};
  speechSynthesis.speak(utterance);
 }catch{if(current()&&!automatic)notify('無法播放日語發音，請稍後重試。');}
}
function exportProgress(){
 const data={format:'nihongo-study',version:1,exportedAt:new Date().toISOString(),scope:state.user?'account-cache':'guest-local',cloudStatus:state.status,stages:{version:1,completed:state.stages.invalid||(state.user&&!state.stagesReady)?null:state.stages.legacyCompletedUnits,confirmed:state.user?state.stagesReady:!state.stages.invalid,mapping:'preserved-legacy-unit-record-only'},stageLessons:{...state.stages,meaning:'confirmed-lesson-prefix-including-grandfathered-units-not-word-mastery',completedUnits:Math.floor(state.stages.completedLessons/5),syncStatus:state.user?(!navigator.onLine?'offline-cache':state.quiz?.context==='stage'&&state.quiz.saving?'unconfirmed':state.stagesError?'error':state.stagesReady?'server-confirmed':'loading'):state.stages.invalid?'invalid':state.stagesError?'guest-memory-unsaved':'guest-local'},stagePractice:state.quiz?.context==='stage'?{lessonId:state.quiz.lessonId,lessonIndex:state.quiz.lessonIndex,unitIndex:state.quiz.unitIndex,index:state.quiz.index,selected:state.quiz.selected??null,selectedTokens:state.quiz.selectedTokens||[],taught:state.quiz.taught||[],answers:state.quiz.answers,confirmed:state.quiz.stageResult?.ok===true}:null,progress:state.progress,vocabulary:{version:1,encountered:state.vocabulary,meaning:'answered-at-least-once-not-mastery',syncStatus:state.user?(!navigator.onLine?'offline-cache':state.vocabularyError?'error':Object.keys(state.vocabularyUnsaved).length?'unconfirmed':state.vocabularyReady?'server-confirmed':'loading'):state.vocabularyError?'guest-memory-unsaved':'guest-local'}};
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`nihongo-progress-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('已匯出 JSON 備份。這不代表資料已同步雲端。');
}
document.addEventListener('click',event=>{
 if(state.moreOpen&&!event.target.closest('.more-popover,[data-tab=more]')){state.moreOpen=false;$('.more-popover')?.remove();}
 const button=event.target.closest('button');if(!button || button.disabled)return;
 if(event.isTrusted&&!button.matches('[data-answer],[data-bank-pick],[data-bank-remove],[data-bank-clear],[data-action=check],[data-teaching-select],[data-teaching-action=check]'))interactionSound(state.preferences.soundEffects&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
 if(button.closest('.right-rail')&&state.quiz){notify('請先完成或結束目前練習。');return;}
 if(button.dataset.avatarAction||button.dataset.avatarPreset){avatarEditor.click(button);return;}
 if(state.quiz?.completing||state.quiz?.saving||state.quiz?.rewardPending){notify('請等候雲端確認後再操作。');return;}
 if(button.dataset.preference){updatePreferences({[button.dataset.preference]:!state.preferences[button.dataset.preference]});return;}
 if(button.dataset.annotation){updatePreferences({annotation:button.dataset.annotation});return;}
 if(button.dataset.action==='toggle-navigation'){state.mobileNavOpen=!state.mobileNavOpen;if(!state.mobileNavOpen)state.moreOpen=false;render();return;}
 if(button.dataset.tab==='more'){state.moreOpen=!state.moreOpen;render();return;}
 if(button.dataset.tab){state.moreOpen=false;if(state.quiz && !confirm(state.quiz.context==='teaching'?'離開會結束這次教學練習，不保留作答。確定離開？':state.quiz.context==='stage'?'離開會結束本次階段練習，只保留已確認完成的關卡。確定離開？':'離開會結束本次練習；已作答紀錄會保留。'))return;pendingNavigation=null;state.tab=button.dataset.tab;if(state.tab==='kana')state.review=false;state.quiz=null;render();return;}
 if(button.hasAttribute('data-teaching-start')){const id=Number(button.dataset.teachingStart);if(Number.isInteger(id)&&id>=0&&id<3){pendingNavigation=null;state.tab='teaching';state.quiz=createTeachingRun(id);render();window.scrollTo({top:0,behavior:'instant'});}return;}
 if(button.hasAttribute('data-teaching-select')||button.dataset.teachingAction){
  const before=state.quiz;if(before?.context!=='teaching')return;
  const action=button.hasAttribute('data-teaching-select')?'select':button.dataset.teachingAction;
  if(action==='back'){if(before.index<before.questions.length&&!confirm('離開會結束這次教學練習，不保留作答。確定返回？'))return;state.quiz=null;render();return;}
  state.quiz=teachingAction(before,action,button.dataset.teachingSelect);
  if(state.quiz!==before){render();if(action==='check')interactionSound.feedback(state.preferences.soundEffects,state.quiz.answers.at(-1).correct);if(action==='select'){const q=before.questions[before.index];if(q.kind==='bank'){const t=q.options.find(o=>o.id===button.dataset.teachingSelect);if(t)speak(t.jp);}}}
  return;
 }
 if(button.hasAttribute('data-stage-open')){pendingNavigation=null;state.stagePage='path';state.tab='stages';render();return;}
 if(button.hasAttribute('data-stage-guide')||button.hasAttribute('data-stage-next')){const index=Number(button.dataset.stageGuide??button.dataset.stageNext);if(!state.stages.invalid&&(!state.user||state.stagesReady)&&Number.isInteger(index)&&index>=0&&index<=state.stages.completedLessons&&index<50){state.quiz=null;state.tab='stages';state.stagePage='guide';state.stageLesson=index;state.stageUnit=Math.floor(index/5);render();window.scrollTo({top:0,behavior:'instant'});}return;}
 if(button.hasAttribute('data-stage-practice')){const index=Number(button.dataset.stagePractice);if(state.quiz)return;if(state.stages.invalid||(state.user&&(!state.stagesReady||!navigator.onLine))||!Number.isInteger(index)||index>state.stages.completedLessons||index<0||index>49){notify('階段尚未確認或關卡未解鎖。');return;}state.quiz={...createLessonQuiz(index,Math.random,Math.floor(Math.random()*4)),replay:index<state.stages.completedLessons};state.stagePage='path';render();window.scrollTo({top:0,behavior:'instant'});return;}
 if(button.hasAttribute('data-course-row')){const row=Number(button.dataset.courseRow);if(row<=currentRow(state.progress)){state.courseRow=row;render();}return;}
 if(button.dataset.script){state.script=button.dataset.script;render();return;}
 if(button.dataset.chartPractice){startQuiz(kana.filter(k=>k.script===state.script&&k.group===button.dataset.chartPractice));return;}
 if(button.dataset.group){state.group=button.dataset.group;render();return;}
 if(button.dataset.kana){const k=kana.find(k=>k.id===button.dataset.kana);if(k)speak(kanaPronunciation(k));return;}
 if(button.hasAttribute('data-bank-pick')){const before=state.quiz,next=pickStageToken(before,button.dataset.bankPick);if(next!==before){const token=before.questions[before.index].bank.find(t=>t.id===button.dataset.bankPick);state.quiz=next;render();if(token)speak(token.speech);}return;}
 if(button.hasAttribute('data-bank-remove')){state.quiz=removeStageToken(state.quiz,button.dataset.bankRemove);render();return;}
 if(button.hasAttribute('data-bank-clear')){state.quiz=clearStageTokens(state.quiz);render();return;}
 if(button.hasAttribute('data-question-speak')){const q=state.quiz?.questions[state.quiz.index];if(q?.kind==='stage'){if(q.speech)speak(q.speech);}else if(q?.kind==='phrase'||q?.kind==='vocabulary')speak(q.symbol);return;}
 if(button.dataset.pronounce){speak(button.dataset.pronounce);return;}
 if(button.dataset.speak){speak(kana.find(k=>k.id===button.dataset.speak).symbol);return;}
 if(button.dataset.phrase){speak(phrases[Number(button.dataset.phrase)].jp);return;}
 if(button.hasAttribute('data-answer')){
   const before=state.quiz;state.quiz=selectQuiz(before,button.dataset.answer);if(state.quiz!==before){const q=before.questions[before.index],text=q.kind==='stage'?(q.optionLanguage==='ja'?button.dataset.answer:null):optionSpeech(q,button.dataset.answer);render();if(text)speak(text);}return;
 }
 if(button.dataset.action==='check'){
   const before=state.quiz;const after=checkQuiz(before);if(after===before)return;
   const answer=after.answers.at(-1);state.quiz=after;
   interactionSound.feedback(state.preferences.soundEffects,answer.correct);
   if(answer.kind==='vocabulary'){
    state.vocabulary=encounterVocabulary(state.vocabulary,answer.id);
    if(state.user){state.vocabularyUnsaved={...state.vocabularyUnsaved,[answer.id]:true};saveWord(answer.id);}else{try{localStorage.setItem(GUEST_VOCABULARY,JSON.stringify(state.vocabulary));}catch{state.vocabularyError='單字紀錄無法儲存本機，請先匯出備份。';notify(state.vocabularyError);}}
   }else if(after.context!=='placement'&&after.context!=='stage'){state.progress=recordAttempt(state.progress,answer.id,answer.correct);persist();if(state.user)cloud.save(answer.id,answer.correct);}
   render();return;
 }
 switch(button.dataset.action){
 case 'continue-guest':guestBootstrapReleased=true;render();break;
 case 'stage-save':saveStageCompletion();break;
 case 'stage-reward-retry':saveStageReward();break;
 case 'stage-return':state.quiz=null;state.tab='stages';state.stagePage='path';render();break;
 case 'stage-path':pendingNavigation=null;state.stagePage='path';render();break;
 case 'stage-overview':state.stagePage='overview';render();break;
 case 'view-profile':state.tab='profile';state.moreOpen=false;render();break;
 case 'vocabulary-retry':for(const id of Object.keys(state.vocabularyUnsaved))saveWord(id);break;
 case 'romaji':updatePreferences({showReading:!state.preferences.showReading});break;
 case 'shop-makeup':state.tab='daily';render();$('.makeup').open=true;$('#makeup-date').focus({preventScroll:true});break;
 case 'review':state.review=true;state.tab='kana';render();break;
 case 'all':state.review=false;render();break;
 case 'practice':startQuiz(state.review?pool():kana.filter(k=>k.script===state.script&&k.group==='basic'));break;
 case 'exam':startQuiz(kana,20);break;
 case 'next':{state.quiz=nextQuestion(state.quiz);render();if(state.quiz.index>=state.quiz.questions.length){if(state.quiz.context==='stage')saveStageCompletion();else if(state.quiz.context==='placement')saveAssessment();else completeQuest();}break;}
 case 'daily':startDaily('daily');break;
 case 'makeup':startDaily('makeup');break;
 case 'quest-retry':completeQuest();break;
 case 'placement-save':saveAssessment();break;
 case 'beginner-start':state.courseRow=0;state.tab='basic';dismissIntro();render();break;
 case 'course-practice':startCourse();break;
 case 'course-next':if(quizSummary(state.quiz).kana.correct===quizSummary(state.quiz).kana.total&&rowComplete(state.progress,state.quiz.courseRow)&&state.quiz.courseRow<9){state.courseRow=state.quiz.courseRow+1;state.quiz=null;state.tab='basic';render();}break;
 case 'onboarding-skip':dismissIntro();render();break;
 case 'placement':state.quiz=null;state.onboarding=true;render();break;
 case 'placement-start':dismissIntro();state.quiz={questions:placementQuestions.map(q=>({...q,options:[...q.options]})),index:0,answers:[],context:'placement'};render();$('#main').focus({preventScroll:true});break;
 case 'celebration-close':state.celebration=null;render();break;
 case 'retry':{if(state.quiz.courseRow!=null){startCourse();break;}const ids=state.quiz.answers.filter(a=>!a.correct).map(a=>a.id);startQuiz(kana.filter(k=>ids.includes(k.id)),ids.length);break;}
 case 'finish':if(state.quiz?.completing||state.quiz?.saving||state.quiz?.rewardPending){notify('請等候雲端確認完成。');break;}state.quiz=null;state.tab='basic';render();break;
 case 'quit':if(state.quiz?.completing){notify('請等候雲端確認完成。');break;}if(confirm(state.quiz?.context==='stage'?'結束這一關？尚未完成並確認的十題不計關卡完成，只保留先前已確認的關卡。':'結束這次練習？未完成 10 題不簽到、不扣寶石。一般假名作答紀錄會保留。')){state.quiz=null;render();}break;
 case 'login':if(state.quiz?.context==='stage'&&!confirm('登入會切換個人進度並結束本次階段練習，確定登入？'))break;cloud.login();break;
 case 'logout':if(!confirm(Object.keys(state.vocabularyUnsaved).length?'單字紀錄尚未確認儲存。登出會捨棄這個帳號目前未同步的單字紀錄；可先匯出備份。確定要登出嗎？':'確定要登出嗎？'))break;cloud.logout();break;
 case 'export':exportProgress();break;
 }
});
document.addEventListener('change',e=>{if(e.target.id==='theme-select'){updatePreferences({theme:e.target.value});return;}if(e.target.id==='makeup-date'){state.makeupDate=e.target.value;render();const details=$('.makeup');if(details)details.open=true;$('#makeup-date')?.focus({preventScroll:true});}});
window.addEventListener('resize',()=>{positionAccount();positionMore();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&innerWidth<=760&&state.mobileNavOpen){state.mobileNavOpen=false;state.moreOpen=false;render();$('.mobile-nav-toggle')?.focus({preventScroll:true});}if(e.key==='Escape'&&state.moreOpen){state.moreOpen=false;render();$('.sidebar [data-tab=more]')?.focus({preventScroll:true});}const overlay=$('.onboarding-overlay')||$('.celebration-overlay');if(!overlay)return;if(e.key==='Escape'&&state.onboarding){dismissIntro();render();}if(e.key==='Tab'){const buttons=[...overlay.querySelectorAll('button:not(:disabled)')];const first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
window.addEventListener('online',()=>{cloud.networkChanged();render();});window.addEventListener('offline',()=>{cloud.networkChanged();render();});
matchMedia('(prefers-color-scheme:light)').addEventListener('change',()=>{if(state.preferences.theme==='system')applyPreferences();});
window.addEventListener('beforeunload',e=>{if((state.quiz?.context==='stage'&&!state.quiz.stageResult?.ok)||state.pending||Object.keys(state.vocabularyUnsaved).length||(!state.user&&state.vocabularyError)||state.quiz?.completing||state.quiz?.saving||state.quiz?.rewardPending){e.preventDefault();e.returnValue='';}});
document.addEventListener('change',event=>{if(event.target.id==='avatar-upload')avatarEditor.upload(event.target.files?.[0]);});
window.addEventListener('pagehide',event=>{interactionSound.cancel();if(event.persisted){questionAudio.suspend();promptSpeech.suspend();}else{questionAudio.dispose();promptSpeech.dispose();}});
window.addEventListener('pageshow',event=>{if(event.persisted){questionAudio.resume();promptSpeech.resume();}});
render();cloud.init();
