import {gameView} from './game.js';
// Presentation only. Transactions and the game contract remain in their original modules.
export function railState(state,today,online){
 let available=Boolean(state.user&&state.gameReady&&state.game&&online&&state.status!=='error');let view;
 if(available){try{view=gameView(state.game,today);}catch{available=false;}}
 const active=state.quiz?.context==='daily'&&state.quiz.targetDay===today;
 const completed=available&&view.completedToday;
 return {available,completed,active,streak:available?view.streak:'—',gems:available?state.game.gems:'—',progress:completed?10:active?Math.min(10,state.quiz.answers.length):0};
}
