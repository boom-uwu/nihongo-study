// Question arrays survive immutable select/check transitions and identify a run.
// Nothing is persisted: refreshing returns to the guide, never resumes playback.
export function createQuestionAudio(speak,cancel){
 let run=null,index=-1,generation=0,checked=false,suspended=false;
 return {
  update(quiz){
   if(suspended)return;
   const nextRun=quiz?.questions||null,nextIndex=quiz?.index??-1;
   if(nextRun===run&&nextIndex===index){
    if(!checked&&quiz?.answers?.[index]){checked=true;generation++;cancel('automatic');}
    return;
   }
   generation++;cancel();run=nextRun;index=nextIndex;checked=!!quiz?.answers?.[index];
   const q=run?.[index],epoch=generation;
   // The Japanese must actually be the visible prompt; never use answer/solution.
   if(quiz?.context==='stage'&&q?.kind==='stage'&&q.type!=='bank'&&!checked&&q.speech&&q.speech===q.symbol&&/[\u3040-\u30ff\u3400-\u9fff]/u.test(q.symbol)){
    speak(q.speech,()=>epoch===generation);
   }
  },
  // BFCache retains the run/index: restoring a document is not question entry.
  suspend(){suspended=true;generation++;cancel();},
  resume(){suspended=false;},
  dispose(){suspended=true;generation++;run=null;index=-1;cancel();}
 };
}
