import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stagesView} from '../src/stages-view.js';
const state={user:{uid:'fixture'},stages:{completedLessons:0},stagesReady:true,stagesError:'',stagePage:'guide',stageLesson:0};
test('stage header moves existing back above h1, omits confirmed-only storage and footer',()=>{
 for(const [page,action] of [['guide','stage-path'],['path','stage-overview']]){
  const html=stagesView({...state,stagePage:page},'');
  assert.ok(html.indexOf(`data-action="${action}"`)<html.indexOf('<h1>'));
  assert.equal(html.match(new RegExp(`data-action="${action}"`,'g')).length,1);
  assert.doesNotMatch(html,/stage-storage|雲端已確認的關卡完成紀錄。|選擇 → 檢查 → 繼續。十題全部檢查並確認儲存才完成；不要求全對、不計每日任務、不發寶石。/);
 }
 assert.doesNotMatch(stagesView({...state,stagePage:'overview'},''),/data-action="stage-(path|overview)"/);
});
test('stage persistence warnings/loading/errors and teaching remain',()=>{
 for(const variant of [{user:null},{stagesReady:false},{stagesError:'離線未儲存'},{user:null,stages:{completedLessons:0,invalid:true}}]){
  const html=stagesView({...state,...variant},'');assert.match(html,/class="stage-storage" role="status"/);
 }
 const html=stagesView(state,'');assert.match(html,/stage-new-legend/);assert.match(html,/stage-reading/);assert.match(html,/stage-scaffold/);assert.match(html,/data-stage-practice="0"/);
});
