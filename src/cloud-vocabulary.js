import {vocabularyIds,validVocabulary} from './vocabulary.js';
// Encountered = answered at least once, NOT a mastery/accuracy claim.
export function createVocabularyStore({fs,db,uid,emit,isOnline=()=>navigator.onLine}){
 if(typeof uid!=='string'||!uid||uid.includes('/'))throw Error('無效帳號');
 let alive=true,ready=false,started=false,stop=()=>{};
 return {
 start(){if(started||!alive)return;started=true;stop=fs.onSnapshot(fs.collection(db,'users',uid,'vocabulary'),{includeMetadataChanges:true},snapshot=>{
  if(!alive||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
  const records={};snapshot.forEach(d=>{const v=d.data();if(v.version===1&&v.encountered===true)records[d.id]=true;});
  ready=true;emit({vocabulary:validVocabulary(records),vocabularyReady:true,vocabularyError:''});
 },()=>{if(!alive)return;ready=false;emit({vocabularyReady:false,vocabularyError:'單字紀錄尚未確認，請重新連線。'});});},
 stop(){alive=false;ready=false;stop();},
 async save(id){
  if(!alive||!ready||!isOnline()||!vocabularyIds.has(id))return {ok:false,message:'單字紀錄尚未儲存，請等候雲端連線。'};
  try{
   const ref=fs.doc(db,'users',uid,'vocabulary',id);
   await fs.runTransaction(db,async tx=>{const old=await tx.get(ref);if(!alive||!isOnline())throw Error('已切換帳號或離線');if(!old.exists())tx.set(ref,{version:1,encountered:true,updatedAt:fs.serverTimestamp()});});
   return alive?{ok:true,message:'單字紀錄已確認。'}:{ok:false,message:'帳號已切換，請重新確認。'};
  }catch{return {ok:false,message:'單字紀錄未確認儲存，請連線後重試。'};}
 }
 };
}
