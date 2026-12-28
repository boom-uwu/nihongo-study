import { isAuthorized, cloudFields, validProgress, acceptSnapshot } from './progress.js';
import * as gameCore from './game.js';
import {createLessonStore as createStageStore} from './cloud-stages.js';
import {createVocabularyStore} from './cloud-vocabulary.js';
import {createAvatarStore} from './cloud-avatar.js';
import {createGameStore} from './cloud-game.js';

export function createCloud(onChange) {
  let auth, db, authApi, fs, user=null, unsubscribe=()=>{}, pending=0, epoch=0, gameStore=null, avatarStore=null, vocabularyStore=null, stageStore=null;
  let status='loading', message='正在檢查雲端設定', ready=false, remoteConfirmed=false, failure='', authResolved=false;
  const emit = extra => onChange({user,status,message,ready,pending,authResolved,...extra});
  function updateStatus() {
    if(failure) {status='error';message=failure;}
    else if(!navigator.onLine) {status='offline';message=pending ? '離線・尚有未同步作答，請保持此頁開啟' : '離線模式・目前顯示本機快取';}
    else if(pending) {status='saving';message='儲存中・等待雲端確認';}
    else if(remoteConfirmed) {status='saved';message='已同步・雲端已確認';}
    else {status='loading';message='連線中・等待雲端資料';}
    emit();
  }
  async function init() {
    try {
      const response=await fetch(`${import.meta.env.BASE_URL}cloud-config.json`, {cache:'no-store'});
      if(!response.ok) throw new Error('尚未提供雲端設定');
      const config=await response.json();
      if(!['apiKey','authDomain','projectId','appId'].every(k=>typeof config[k]==='string' && config[k].length)) throw new Error('雲端設定格式不完整');
      const [app, a, f]=await Promise.all([import('firebase/app'),import('firebase/auth'),import('firebase/firestore')]);
      authApi=a;fs=f;
      if(import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS==='true')Object.assign(config,{projectId:'demo-nihongo-rules',apiKey:'demo-api-key',authDomain:'localhost'});
      const firebase=app.initializeApp(config);
      auth=a.getAuth(firebase);db=f.getFirestore(firebase);
      if(import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS==='true'){a.connectAuthEmulator(auth,'http://127.0.0.1:19099',{disableWarnings:true});f.connectFirestoreEmulator(db,'127.0.0.1',18087);}
      // Memory-only Firestore cache: do not leave another account's persistent SDK cache behind.
      a.onAuthStateChanged(auth, async next => {
        const current=++epoch;authResolved=true;
        unsubscribe();unsubscribe=()=>{};gameStore?.stop();gameStore=null;avatarStore?.stop();avatarStore=null;vocabularyStore?.stop();vocabularyStore=null;stageStore?.stop();stageStore=null;user=null;pending=0;ready=false;remoteConfirmed=false;failure='';
        if(next && !isAuthorized(next)) {
          status='error';message='此帳號沒有使用權限，請使用指定且已驗證的 Google 帳號。';emit({reset:true,game:null,gameReady:false,placement:null,preferences:null,preferencesReady:false});
          await a.signOut(auth);return;
        }
        if(!next) {
          status='local';message='訪客模式・只存於此瀏覽器，尚未同步雲端';
          // The first null result confirms the existing guest, not an identity change.
          // Initialization may finish after a guest has started editing or practising.
          if(current===1) {emit();return;}
          emit({reset:true,game:null,gameReady:false,placement:null,preferences:null,preferencesReady:false});return;
        }
        user=next;status='loading';message='登入成功・正在讀取個人進度';emit({reset:true,game:null,gameReady:false,placement:null,preferences:null,preferencesReady:false});
        gameStore=createGameStore({fs:f,db,uid:user.uid,gameCore,today:()=>gameCore.dayKey(),emit:change=>{if(current===epoch)emit(change);}});
        gameStore.start();
        avatarStore=createAvatarStore({fs:f,db,uid:user.uid,emit:change=>{if(current===epoch)emit(change);}});avatarStore.start();
        vocabularyStore=createVocabularyStore({fs:f,db,uid:user.uid,emit:change=>{if(current===epoch)emit(change);}});vocabularyStore.start();
        stageStore=createStageStore({fs:f,db,uid:user.uid,emit:change=>{if(current===epoch)emit(change);}});stageStore.start();
        unsubscribe=f.onSnapshot(f.collection(db,'users',user.uid,'progress'),{includeMetadataChanges:true}, snapshot => {
          if(current!==epoch)return;
          if(!acceptSnapshot(ready, snapshot.metadata)) {updateStatus();return;}
          const records={};snapshot.forEach(doc=>{ const p=doc.data();records[doc.id]={...p,lastReviewed:p.lastReviewed?.toMillis?.() || Date.now()}; });
          ready=true;remoteConfirmed=!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites;
          emit({progress:validProgress(records)});updateStatus();
        }, error=>{if(current!==epoch)return;ready=false;failure=error.code==='permission-denied'?'雲端存取被拒絕，請確認帳號與安全規則。':`讀取失敗 (${error.code || 'network'})，目前僅顯示本機快取。`;updateStatus();});
      }, error=>{status='error';message=`登入狀態讀取失敗 (${error.code})`;emit();});
    } catch(error) {status='unavailable';message=`${error.message}；可先使用訪客練習。`;emit();}
  }
  async function accountOperation(method,...args){
    if(!user||!gameStore)return{ok:false,message:'請先登入指定帳號。'};
    const current=epoch;pending++;failure='';updateStatus();
    try{const result=await gameStore[method](...args);if(current!==epoch)return{ok:false,message:'帳號已切換，請重新確認。'};if(!result.ok)failure=result.message;return result;}
    catch(e){if(current!==epoch)return{ok:false,message:'帳號已切換，請重新確認。'};failure='操作尚未確認，請確認網路後重試。';return{ok:false,message:failure};}
    finally{if(current===epoch){pending--;updateStatus();}}
  }
  return {
    init,
    saveStage:async quiz=>{const current=epoch;pending++;failure='';updateStatus();try{const result=await stageStore?.save(quiz);if(current!==epoch)return {ok:false,message:'帳號已切換，單元尚未確認。'};if(!result?.ok)failure=result?.message||'單元尚未確認。';return result||{ok:false,message:failure};}finally{if(current===epoch){pending--;updateStatus();}}},
    saveVocabulary:async id=>{const current=epoch;pending++;failure='';updateStatus();try{const result=await vocabularyStore?.save(id);if(current!==epoch)return {ok:false,message:'帳號已切換，單字尚未確認。'};if(!result?.ok)failure=result?.message||'單字尚未確認。';return result||{ok:false,message:failure};}finally{if(current===epoch){pending--;updateStatus();}}},
    saveAvatar:async value=>{const current=epoch;const result=await avatarStore?.save(value);return current===epoch&&result?result:{ok:false,message:'帳號已切換，頭像尚未確認。'};},
    claimStagePerfect:quiz=>accountOperation('claimStagePerfect',quiz),
    completeDay:(targetDay,answered,mode='daily')=>accountOperation('completeDay',targetDay,answered,mode),
    savePlacement:result=>accountOperation('savePlacement',result),
    savePreferences:result=>accountOperation('savePreferences',result),
    async login() {
      if(!auth) {status='unavailable';message='雲端尚未就緒，請重新載入或先使用訪客練習。';emit();return;}
      try {
        const provider=new authApi.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account',login_hint:'cscscs62066206@gmail.com'});
        await authApi.signInWithPopup(auth,provider);
      } catch(error) {
        status='error';
        const messages={'auth/popup-blocked':'瀏覽器阻擋登入視窗。請允許彈出式視窗，再按登入。','auth/popup-closed-by-user':'登入視窗已關閉，尚未登入。','auth/unauthorized-domain':'此網站尚未列入 Firebase 授權網域。','auth/operation-not-allowed':'Google 登入尚未啟用。','auth/network-request-failed':'網路連線失敗，請確認連線後重試。'};
        message=messages[error.code] || `登入未完成 (${error.code || 'unknown'})，請重試。`;emit();
      }
    },
    async logout() {
      if(pending && !window.confirm('尚有作答等待雲端確認。現在登出可能無法保留，確定登出？'))return;
      try {await authApi.signOut(auth);}catch(error){status='error';message=`登出失敗 (${error.code})`;emit();}
    },
    async save(id, correct) {
      if(!user || !ready) return false;
      const uid=user.uid,current=epoch;pending++;failure='';updateStatus();
      try {
        await fs.setDoc(fs.doc(db,'users',uid,'progress',id),cloudFields(correct,fs.increment,fs.serverTimestamp),{merge:true});
        return true;
      } catch(error) {if(current===epoch)failure=`儲存失敗 (${error.code || 'network'})。此題未確認存入雲端；請匯出備份。`;return false;}
      finally {if(current===epoch){pending--;updateStatus();}}
    },
    networkChanged() {if(user){if(navigator.onLine)gameStore?.start();updateStatus();}else emit();},
  };
}
