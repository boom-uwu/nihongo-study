import {legacyLessons,validLessonProgress,completeStageLesson} from './stage-lesson-progress.js';
export function createLessonStore({fs,db,uid,emit,isOnline=()=>navigator.onLine}){
 if(typeof uid!=='string'||!uid||uid.includes('/'))throw Error('無效帳號');
 const refs=['stage1','stage1-lessons-v2'].map(id=>fs.doc(db,'users',uid,'learning',id));
 let alive=true,started=false,ready=false;const stops=[],confirmed=[null,null];
 function decode(snapshot,legacy){
  if(!snapshot.exists())return 0;
  const d=snapshot.data();
  if(Object.keys(d).sort().join(',')!==(legacy?'completed,updatedAt,version':'completedLessons,updatedAt,version')||typeof d.updatedAt?.toMillis!=='function'||!Number.isFinite(d.updatedAt.toMillis()))throw Error('紀錄格式無效');
  if(legacy)return legacyLessons({version:d.version,completed:d.completed});
  const n=validLessonProgress({version:d.version,completedLessons:d.completedLessons}).completedLessons;if(n===0)throw Error('紀錄格式無效');return n;
 }
 const stages=(legacy,current)=>({version:2,completedLessons:Math.max(legacy,current),legacyCompletedUnits:legacy/5});
 return {
  start(){if(started||!alive)return;started=true;refs.forEach((ref,i)=>stops.push(fs.onSnapshot(ref,{includeMetadataChanges:true},snapshot=>{
   if(!alive||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
   try{const n=decode(snapshot,i===0);confirmed[i]=n;if(confirmed.every(x=>x!==null)){ready=true;emit({stages:stages(...confirmed),stagesReady:true,stagesError:''});}}
   catch{confirmed[i]=null;ready=false;emit({stagesReady:false,stagesError:'階段紀錄格式無效，未解鎖新關卡。'});}
  },()=>{if(!alive)return;confirmed[i]=null;ready=false;emit({stagesReady:false,stagesError:'階段紀錄讀取未確認，請重新連線。'});})));},
  stop(){alive=false;ready=false;stops.forEach(stop=>stop());},
  async save(quiz){
   if(!alive||!ready||!isOnline())return {ok:false,message:'關卡紀錄尚未就緒或目前離線，未確認完成。'};
   for(let attempt=0;attempt<2;attempt++)try{
    const result=await fs.runTransaction(db,async tx=>{
     const oldSnapshot=await tx.get(refs[0]),newSnapshot=await tx.get(refs[1]);
     if(!alive||!isOnline())throw Error('帳號已切換或離線');
     const legacy=decode(oldSnapshot,true),current=decode(newSnapshot,false),before=Math.max(legacy,current),completedLessons=completeStageLesson(before,quiz),changed=completedLessons!==before;
     if(changed)tx.set(refs[1],{version:2,completedLessons,updatedAt:fs.serverTimestamp()});
     return {ok:true,changed,stages:stages(legacy,completedLessons),message:changed?'關卡完成已確認。':'這一關已完成；重練不重複計數。'};
    });return alive&&isOnline()?result:{ok:false,message:'帳號已切換或離線，請重新確認。'};
   }catch(e){if(attempt===0&&alive&&isOnline()&&['permission-denied','aborted'].includes(e.code))continue;return {ok:false,message:'關卡完成未確認，請連線後重試；不會先解鎖下一關。'};}
  }
 };
}
