// Stable questions-array identity survives immutable quiz renders; never persist.
export function createResultCelebration(play){
 const entered=new WeakSet();
 return {update(quiz,{enabled,reduced}){
  if(quiz?.context!=='stage'||quiz.index!==10||quiz.answers?.length!==10||!quiz.questions||entered.has(quiz.questions))return;
  entered.add(quiz.questions);
  if(enabled&&!reduced)play();
 }};
}
export function animateResult(root){
 const riceball=root?.querySelector('.stage-result-scene .riceball');
 riceball?.animate?.([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-22px) rotate(-8deg)',offset:.3},{transform:'translateY(0) rotate(5deg)',offset:.62},{transform:'translateY(-9px) rotate(-3deg)',offset:.8},{transform:'translateY(0) rotate(0)'}],{duration:1000,easing:'ease-out',iterations:1});
 root?.querySelectorAll('.stage-result-spark').forEach((el,i)=>el.animate?.([{opacity:0,transform:'translateY(12px) scale(.4)'},{opacity:1,transform:'translateY(-8px) scale(1)',offset:.45},{opacity:0,transform:'translateY(-28px) scale(.6)'}],{duration:1050,delay:i*70,iterations:1}));
}
