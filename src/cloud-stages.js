import {validStageProgress,completeStageUnit} from './stages.js';
export {createLessonStore} from './cloud-stage-lessons.js';
export function createStageStore({fs,db,uid,emit,isOnline=()=>navigator.onLine}){
 if(typeof uid!=='string'||!uid||uid.includes('/'))throw Error('無效帳號');
 let alive=true,ready=false,started=false,stop=()=>{};
 const ref=fs.doc(db,'users',uid,'learning','stage1');
 function decode(snapshot){
  if(!snapshot.exists())return {version:1,completed:0};
  const d=snapshot.data();if(Object.keys(d).sort().join(',')!=='completed,updatedAt,version'||typeof d.updatedAt?.toMillis!=='function'||!Number.isFinite(d.updatedAt.toMillis())||d.completed===0)throw Error('階段紀錄格式無效');
  return validStageProgress({version:d.version,completed:d.completed});
 }
 return {
 start(){if(started||!alive)return;started=true;stop=fs.onSnapshot(ref,{includeMetadataChanges:true},snapshot=>{
  if(!alive||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
  try{const stages=decode(snapshot);ready=true;emit({stages,stagesReady:true,stagesError:''});}catch{ready=false;emit({stagesReady:false,stagesError:'階段紀錄格式無效，未解鎖新單元。'});}
 },()=>{if(!alive)return;ready=false;emit({stagesReady:false,stagesError:'階段紀錄讀取未確認，請重新連線。'});});},
 stop(){alive=false;ready=false;stop();},
 async save(quiz){
  if(!alive||!ready||!isOnline())return {ok:false,message:'階段紀錄尚未就緒或目前離線，未確認完成。'};
  // Bounded fresh transaction retry handles concurrent first-completion rule rejection.
  for(let attempt=0;attempt<2;attempt++){
   try{const result=await fs.runTransaction(db,async tx=>{
    const snapshot=await tx.get(ref);if(!alive||!isOnline())throw Error('帳號已切換或離線');
    const old=decode(snapshot),completed=completeStageUnit(old.completed,quiz),changed=completed!==old.completed;
    if(changed)tx.set(ref,{version:1,completed,updatedAt:fs.serverTimestamp()});
    return {ok:true,changed,stages:{version:1,completed},message:changed?'單元完成已確認。':'這個單元已完成；重練不重複計數。'};
   });return alive&&isOnline()?result:{ok:false,message:'帳號已切換或離線，請重新確認。'};
   }catch(e){if(attempt===0&&alive&&isOnline()&&['permission-denied','aborted'].includes(e.code))continue;return {ok:false,message:'單元完成未確認，請連線後重試；不會先解鎖下一單元。'};}
  }
 }
 };
}
