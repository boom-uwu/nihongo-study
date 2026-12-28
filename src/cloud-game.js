import {defaultPreferences,validatePreferences} from './preferences.js';
import {claimPerfect} from './cloud-stage-perfect.js';
function ownerPath(uid,name){if(typeof uid!=='string'||!uid||uid.includes('/'))throw Error('無效帳號');return `users/${uid}/meta/${name}`;}
export const gameDocument=uid=>ownerPath(uid,'game');
export const placementDocument=uid=>ownerPath(uid,'placement');
export function validatePlacement(value){
 if(!value||value.version!==1||value.total!==10||!Number.isInteger(value.score)||value.score<0||value.score>10||!['kana-start','kana-strengthen','travel-start'].includes(value.recommendation))throw Error('程度評估資料不完整');
 return {version:1,total:10,score:value.score,recommendation:value.recommendation};
}
const gameKeys=['version','startDay','days','totalRewards','gems','makeupCount','lastMakeupDay'];
const gameData=data=>{
 const optional=['dailyRewards','stagePerfectRewards','stagePerfectLastLesson'];
 if(Object.keys(data).some(k=>![...gameKeys,...optional,'lastCompletedDay','updatedAt'].includes(k)))throw Error('遊戲紀錄格式錯誤');
 return Object.fromEntries([...gameKeys,...optional.filter(k=>Object.hasOwn(data,k))].map(k=>[k,data[k]]));
};
export function createGameStore({fs,db,uid,gameCore,today,emit,isOnline=()=>navigator.onLine}){
 const ref=fs.doc(db,gameDocument(uid)),pRef=fs.doc(db,placementDocument(uid)),prefRef=fs.doc(db,ownerPath(uid,'preferences'));
 let alive=true,started=false,ready=false,game=null,placement=null,preferences=null,preferencesReady=false,error='',busy=false;const subscriptions=[];
 const publish=()=>{if(alive)emit({game,gameReady:ready,placement,preferences,preferencesReady,gameError:error});};
 async function ensure(){
  if(!alive||!isOnline())return;
  await fs.runTransaction(db,async tx=>{const s=await tx.get(ref);if(!s.exists())tx.set(ref,{...gameCore.createGame(today()),lastCompletedDay:'',updatedAt:fs.serverTimestamp()});});
 }
 return {
  async start(){
   if(!alive)return;
   try{await ensure();}catch(e){error=`每日任務連線失敗 (${e.code||'network'})`;publish();}
   if(started||!alive)return;started=true;
   subscriptions.push(fs.onSnapshot(prefRef,{includeMetadataChanges:true},s=>{if(!alive||s.metadata.fromCache||s.metadata.hasPendingWrites)return;try{preferences=s.exists()?validatePreferences(s.data()):defaultPreferences();preferencesReady=true;}catch{preferencesReady=false;}publish();},()=>{preferencesReady=false;publish();}));
   subscriptions.push(fs.onSnapshot(pRef,{includeMetadataChanges:true},s=>{if(!alive||s.metadata.fromCache)return;try{placement=s.exists()?validatePlacement(s.data()):null;}catch{placement=null;}publish();},()=>{}));
   subscriptions.push(fs.onSnapshot(ref,{includeMetadataChanges:true},s=>{
    if(!alive||s.metadata.fromCache||s.metadata.hasPendingWrites)return;
    try{game=s.exists()?gameData(s.data()):null;if(game)gameCore.gameView(game,today());ready=!!game;error='';}
    catch{game=null;ready=false;error='遊戲紀錄格式或寶石餘額不一致，請重新載入或聯絡管理員。';}publish();
   },e=>{ready=false;error=`每日任務讀取失敗 (${e.code||'network'})`;publish();}));
  },
  stop(){alive=false;subscriptions.forEach(stop=>stop());},
  async savePreferences(result){
   if(!alive||!isOnline())return{ok:false,message:'偏好設定尚未同步，請連線後重試。'};
   try{const value=validatePreferences(result);await fs.setDoc(prefRef,{...value,updatedAt:fs.serverTimestamp()});return{ok:true,message:'設定已同步。'};}
   catch(e){return{ok:false,message:e.message||'設定儲存失敗，請重試。'};}
  },
  async savePlacement(result){
   if(!alive||!isOnline())return{ok:false,message:'程度評估尚未同步，請連線後重試。'};
   try{const value=validatePlacement(result);await fs.setDoc(pRef,{...value,completedAt:fs.serverTimestamp()});return{ok:true,message:'程度建議已儲存。'};}
   catch(e){return{ok:false,message:e.message||'程度評估儲存失敗，請重試。'};}
  },
  async claimStagePerfect(quiz){
   if(!alive||!ready||!isOnline())return {ok:false,message:'完美獎勵尚未確認，請連線並讀取寶石資料後重試。'};
   return claimPerfect({fs,db,uid,quiz,today,gameData,isActive:()=>alive&&isOnline()});
  },
  async completeDay(targetDay,answered,mode='daily'){
   if(!alive||!ready||!isOnline())return{ok:false,message:'請先連上網路並讀取帳號簽到資料，再完成每日任務。'};
   if(busy)return{ok:false,message:'正在儲存這次練習，請稍候。'};
   busy=true;
   try{
    const commit=()=>fs.runTransaction(db,async tx=>{
     const snapshot=await tx.get(ref);if(!snapshot.exists())throw Error('尚未建立每日任務資料');
     const currentDay=today();
     if(!['daily','makeup'].includes(mode))throw Error('練習類型不正確');
     if(mode==='daily'&&targetDay!==currentDay)throw Error('日期已切換，這次不會扣寶石。請重新開始今日練習，或自行選擇補簽。');
     if(mode==='makeup'&&targetDay>=currentDay)throw Error('補簽只能選擇過去漏簽的日期。');
     const result=gameCore.completePractice(gameData(snapshot.data()),{today:currentDay,targetDay,answered,mode});
     if(result.changed)tx.set(ref,{...result.game,lastCompletedDay:targetDay,updatedAt:fs.serverTimestamp()});return result;
    });
    let result;
    try{result=await commit();}
    catch(e){
     // A competing device can commit before rules evaluate our stale write.
     // Retry once from a new server transaction; never infer success from an error.
     if(!['permission-denied','aborted'].includes(e.code))throw e;
     result=await commit();
    }
    if(!alive)return{ok:false,message:'帳號已切換，請重新確認原帳號紀錄。'};
    return{ok:true,...result,message:result.changed?(result.cost?'補簽完成，已扣除50寶石。':'每日練習完成，已簽到。'):'這個日期已完成，沒有重複扣款或發獎。'};
   }catch(e){return{ok:false,message:e.message||'簽到尚未確認，請確認網路後重試。'};}
   finally{busy=false;}
  },
 };
}
