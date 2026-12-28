import {perfectLesson,awardPerfect,perfectReceiptPath,validPerfectReceipt} from './stage-perfect.js';
import {legacyLessons,validLessonProgress} from './stage-lesson-progress.js';
import {gameView} from './game.js';
function completed(snapshot,legacy){
 if(!snapshot.exists())return 0;
 const d=snapshot.data();
 if(Object.keys(d).sort().join(',')!==(legacy?'completed,updatedAt,version':'completedLessons,updatedAt,version')||typeof d.updatedAt?.toMillis!=='function'||!Number.isFinite(d.updatedAt.toMillis()))throw Error('關卡紀錄格式無效。');
 return legacy?legacyLessons({version:d.version,completed:d.completed}):validLessonProgress({version:d.version,completedLessons:d.completedLessons}).completedLessons;
}
// Completion is a separate durable transaction. A failed award never undoes it.
export async function claimPerfect({fs,db,uid,quiz,today,gameData,isActive}){
 try{
  const id=perfectLesson(quiz),receipt=fs.doc(db,perfectReceiptPath(uid,id)),gameRef=fs.doc(db,`users/${uid}/meta/game`);
  const active=()=>{if(!isActive())throw Error('帳號已切換或離線，請重新確認原帳號獎勵。');};
  const commit=()=>fs.runTransaction(db,async tx=>{
   active();
   const [g,r,old,current]=await Promise.all([tx.get(gameRef),tx.get(receipt),tx.get(fs.doc(db,`users/${uid}/learning/stage1`)),tx.get(fs.doc(db,`users/${uid}/learning/stage1-lessons-v2`))]);
   active();
   if(Math.max(completed(old,true),completed(current,false))<id+1)throw Error('請先確認本關完成紀錄，再領取完美獎勵。');
   if(!g.exists())throw Error('寶石紀錄尚未建立。');
   const core=gameData(g.data());
   gameView(core,today());
   if(r.exists()){
    validPerfectReceipt(r.data(),id);
    return {ok:true,changed:false,reward:0,message:'這一關的完美獎勵已領取，不重複發放。'};
   }
   const next=awardPerfect(core,id,today());
   tx.set(receipt,{version:1,lessonId:id,total:10,correct:10,updatedAt:fs.serverTimestamp()});
   tx.set(gameRef,{...next,lastCompletedDay:g.data().lastCompletedDay,updatedAt:fs.serverTimestamp()});
   return {ok:true,changed:true,reward:20,message:'首次完美獎勵已確認：＋20 寶石。'};
  });
  let result;try{result=await commit();}catch(e){if(!isActive()||!['permission-denied','aborted'].includes(e.code))throw e;result=await commit();}
  active();return result;
 }catch(e){return {ok:false,changed:false,reward:0,message:`完美獎勵尚未確認，未顯示入帳。${e.message||'請連線後重試。'}`};}
}
