// Original optional curriculum. Pure, ephemeral runs: no storage, rewards or cloud calls.
const water={jp:'みず',romaji:'mizu',meaning:'水'},tea={jp:'おちゃ',romaji:'ocha',meaning:'茶'},bread={jp:'パン',romaji:'pan',meaning:'麵包'},rice={jp:'ごはん',romaji:'gohan',meaning:'白飯'},apple={jp:'りんご',romaji:'ringo',meaning:'蘋果'},banana={jp:'バナナ',romaji:'banana',meaning:'香蕉'};
const please={jp:'ください',romaji:'kudasai'},and={jp:'と',romaji:'to'},question={jp:'ですか',romaji:'desu ka'};
function word(w,other,review=false){return {kind:'word',prompt:'選出這個單字的意思',symbol:w.jp,romaji:w.romaji,options:[w.meaning,other.meaning],answer:w.meaning,solution:w.jp,reading:w.romaji,explanation:`${w.jp}（${w.romaji}）是「${w.meaning}」。`,hint:`${w.jp}：${w.meaning}`,review};}
function bank(prompt,tokens,distractor,explanation,review=false){return {kind:'bank',prompt,options:[...tokens,distractor].map((t,i)=>({...t,id:String(i)})),answer:tokens.map((_,i)=>String(i)),solution:tokens.map(t=>t.jp).join('')+'。',reading:tokens.map(t=>t.romaji).join(' '),explanation,review};}
export const teachingLessons=[
 {id:'teaching-order-1',title:'先認飲料，再開口',goal:'在小店，先分辨水和茶，再用「ください」提出簡單請求。',words:[water,tea],pattern:'名詞＋ください：請給我……。這裡省略助詞也能作簡單點餐；更完整的說法可用「名詞をください」。',questions:[word(water,tea),word(tea,water),bank('請給我水。',[water,please],tea,'把要的東西放前面，再接「ください」。'),bank('請給我茶。',[tea,please],water,'換一個名詞，請求的句型不變。'),word(water,tea,true),bank('回想一下：請給我茶。',[tea,please],water,'おちゃ＋ください。先回想，再檢查。',true)]},
 {id:'teaching-order-2',title:'加一份主食',goal:'在小店加點麵包或白飯；ごはん在這裡指白飯。再把舊飲料和新主食搭配起來。',words:[bread,rice],pattern:'A＋と＋B＋ください：請給我 A 和 B。「と」（to）連接兩個名詞；本課依中文順序放入 A、B。',questions:[word(bread,rice),word(rice,bread),bank('請給我麵包。',[bread,please],rice,'パン＋ください，沿用上一課的請求句。'),word(tea,water,true),bank('請給我白飯和茶。（先白飯、再茶）',[rice,and,tea,please],water,'「と」連起白飯和茶；最後才說「ください」。',true),bank('請給我麵包和水。（先麵包、再水）',[bread,and,water,please],tea,'把舊詞みず放進新的搭配。',true)]},
 {id:'teaching-order-3',title:'在攤位確認水果',goal:'認識蘋果與香蕉，用「ですか」確認，再複習點餐。',words:[apple,banana],pattern:'名詞＋ですか：是……嗎？在眼前有一樣東西的情境下，可以省略「這個」。ですか（desu ka）在這裡表示禮貌的疑問。',questions:[word(apple,banana),word(banana,apple),bank('指著眼前的水果問：是蘋果嗎？',[apple,question],banana,'名詞りんご＋ですか，確認眼前的東西。'),bank('指著眼前的水果問：是香蕉嗎？',[banana,question],apple,'把名詞換成バナナ，疑問形式不變。'),word(bread,rice,true),bank('請給我香蕉和茶。（先香蕉、再茶）',[banana,and,tea,please],water,'把新水果與第一課的茶連起來，最後用ください。',true)]}
];
// One contrasting worked example at the first use of each new construction.
teachingLessons[0].questions[2].model={context:'在小店想要茶，可以這樣開口。接著換你要水。',jp:'おちゃください。',romaji:'ocha kudasai',meaning:'請給我茶。'};
teachingLessons[1].questions[4].model={context:'同時買兩樣東西，用「と」連起來。接著換成白飯和茶。',jp:'パンとみずください。',romaji:'pan to mizu kudasai',meaning:'請給我麵包和水。'};
teachingLessons[2].questions[2].model={context:'指著攤位上的水果，想確認是不是香蕉。接著換你確認蘋果。',jp:'バナナですか。',romaji:'banana desu ka',meaning:'是香蕉嗎？'};
export function createTeachingRun(lessonId,questions,random=Math.random){
 if(!Number.isInteger(lessonId)||!teachingLessons[lessonId])throw new Error('找不到教學課程');
 const source=questions||teachingLessons[lessonId].questions;
 const shuffled=source.map(q=>{const options=[...q.options];for(let i=options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}return {...q,options};});
 return {context:'teaching',lessonId,questions:shuffled,index:0,answers:[],selected:[],retry:!!questions};
}
export function teachingAction(run,action,value){
 if(!run||run.context!=='teaching')return run;
 const q=run.questions[run.index],checked=!!run.answers[run.index];
 if(action==='retry'&&!q){const missed=run.questions.filter((_,i)=>!run.answers[i]?.correct);return missed.length?createTeachingRun(run.lessonId,missed):run;}
 if(!q)return run;
 if(action==='select'&&!checked&&q.options.some(o=>(q.kind==='word'?o:o.id)===value)){
  if(q.kind==='word')return {...run,selected:[value]};
  return {...run,selected:run.selected.includes(value)?run.selected.filter(id=>id!==value):[...run.selected,value]};
 }
 if(action==='clear'&&!checked)return {...run,selected:[]};
 if(action==='check'&&!checked&&run.selected.length===(q.kind==='word'?1:q.answer.length)){
  const correct=q.kind==='word'?run.selected[0]===q.answer:JSON.stringify(run.selected)===JSON.stringify(q.answer);
  let diagnosis='';
  if(!correct&&q.kind==='bank'){
   const unexpected=run.selected.map(id=>q.options.find(t=>t.id===id)).filter(t=>!q.answer.includes(t.id));
   const connector=q.options.find(t=>t.jp==='と'&&q.answer.includes(t.id));
   const swapped=connector&&q.answer.length===4&&run.selected[0]===q.answer[2]&&run.selected[1]===q.answer[1]&&run.selected[2]===q.answer[0]&&run.selected[3]===q.answer[3];
   diagnosis=unexpected.length?`單字選錯：你選了${unexpected.map(t=>`「${t.jp}」${t.meaning?`（${t.meaning}）`:''}`).join('、')}。先對照中文要的東西，再用本句型排列。`:swapped?'這個名詞順序也能表達要這兩樣東西；不過本題指定了先後順序，請依中文指定的 A、B 排列。':connector&&run.selected.indexOf(connector.id)!==q.answer.indexOf(connector.id)?'連接詞位置與順序要調整：「と」要放在兩個名詞中間，表示「和」。最後再接「ください」。':'詞塊都選對了，順序還要調整。依題目指定的名詞順序，句尾再放請求或疑問形式。';
  }
  return {...run,answers:[...run.answers,{correct,selected:[...run.selected],diagnosis}]};
 }
 if(action==='next'&&checked)return {...run,index:run.index+1,selected:[]};
 return run;
}
