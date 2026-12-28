import {completeStageLesson} from './stage-lesson-progress.js';
import {gameView} from './game.js';
export function perfectLesson(quiz){
 // Reconstruct and validate all ten canonical questions + checked selections first.
 completeStageLesson(50,quiz);
 if(!quiz.answers.every(a=>a.correct===true))throw Error('只有實際檢查十題全對，才可領取本關首次完美獎勵。');
 return quiz.lessonId;
}
export function awardPerfect(game,lessonId,today){
 gameView(game,today);
 if(!Number.isInteger(lessonId)||lessonId<0||lessonId>49||(game.stagePerfectRewards||0)>=50)throw Error('完美獎勵紀錄無效。');
 return {...game,stagePerfectRewards:(game.stagePerfectRewards||0)+1,stagePerfectLastLesson:lessonId,gems:game.gems+20};
}
export const perfectReceiptPath=(uid,id)=>{
 if(typeof uid!=='string'||!uid||uid.includes('/')||!Number.isInteger(id)||id<0||id>49)throw Error('無效帳號或關卡');
 return `users/${uid}/stagePerfect/lesson-${id}`;
};
export function validPerfectReceipt(d,id){
 if(!d||Object.keys(d).sort().join(',')!=='correct,lessonId,total,updatedAt,version'||d.version!==1||d.lessonId!==id||d.total!==10||d.correct!==10||typeof d.updatedAt?.toMillis!=='function'||!Number.isFinite(d.updatedAt.toMillis()))throw Error('完美獎勵收據格式無效。');
 return d;
}
