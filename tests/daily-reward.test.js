import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,completePractice,gameView} from '../src/game.js';
const finish=(game,today,targetDay=today,mode='daily')=>completePractice(game,{today,targetDay,answered:10,mode});
const legacy={version:1,startDay:'2026-01-01',days:{'2026-01-01':true,'2026-01-02':true,'2026-01-03':true},totalRewards:1,gems:100,makeupCount:0,lastMakeupDay:''};
test('new genuine daily pays 20 plus unchanged third-day 100 exactly once',()=>{
 let game=createGame('2026-01-01');
 for(const [date,reward,gems] of [['2026-01-01',20,20],['2026-01-02',20,40],['2026-01-03',120,160]]){
  const result=finish(game,date);assert.equal(result.reward,reward);assert.equal(result.game.gems,gems);game=result.game;
  assert.equal(game.dailyRewards,Object.keys(game.days).length);
  assert.deepEqual(finish(game,date),{game,changed:false,reward:0,cost:0});
 }
});
test('legacy load/no-op never migrates, resets or retroactively rewards completed dates',()=>{
 const before=structuredClone(legacy);assert.equal(gameView(legacy,'2026-01-04').completedDays,3);
 assert.deepEqual(finish(legacy,'2026-01-03'),{game:legacy,changed:false,reward:0,cost:0});
 const next=finish(legacy,'2026-01-04');assert.equal(next.reward,20);assert.equal(next.game.dailyRewards,1);assert.equal(next.game.gems,120);assert.deepEqual(legacy,before);
});
test('legacy completed+makeup balances remain valid with no field or migration reward',()=>{
 const old={...legacy,days:{...legacy.days,'2026-01-04':true},gems:50,makeupCount:1,lastMakeupDay:'2026-01-06'};
 const before=structuredClone(old);assert.equal(gameView(old,'2026-01-07').completedDays,4);
 assert.equal(finish(old,'2026-01-07','2026-01-04','makeup').changed,false);assert.deepEqual(old,before);
 const next=finish(old,'2026-01-07');assert.equal(next.game.gems,70);assert.equal(next.game.dailyRewards,1);assert.equal(next.reward,20);
});
test('makeup gets no daily20, bridge keeps streak100 and requires existing funds',()=>{
 const repair=finish(legacy,'2026-01-06','2026-01-04','makeup');assert.equal(repair.reward,0);assert.equal(repair.cost,50);assert.equal(repair.game.gems,50);assert.equal(repair.game.dailyRewards,0);
 const gap={...legacy,days:{'2026-01-01':true,'2026-01-02':true,'2026-01-03':true,'2026-01-05':true,'2026-01-06':true}};
 const bridge=finish(gap,'2026-01-07','2026-01-04','makeup');assert.equal(bridge.reward,100);assert.equal(bridge.game.gems,150);assert.equal(bridge.game.dailyRewards,0);
 let poor=createGame('2026-01-01');poor=finish(poor,'2026-01-01').game;poor=finish(poor,'2026-01-03').game;assert.equal(poor.gems,40);
 assert.throws(()=>finish(poor,'2026-01-04','2026-01-02','makeup'),/寶石不足/);
});
test('explicit daily/makeup mode rejects midnight, future and invalid modes without bonus',()=>{
 for(const [today,targetDay,mode] of [['2026-01-05','2026-01-04','daily'],['2026-01-04','2026-01-04','makeup'],['2026-01-04','2026-01-05','makeup'],['2026-01-04','2026-01-04','other']]){
  assert.throws(()=>finish(legacy,today,targetDay,mode));
 }
});
test('strict optional entitlement schema rejects null/negative/fraction/overflow/balance/extra keys',()=>{
 for(const bad of [null,-1,0.5,4,Number.MAX_SAFE_INTEGER+1,'0',undefined]){
  assert.throws(()=>gameView({...legacy,dailyRewards:bad},'2026-01-04'));
 }
 assert.throws(()=>gameView({...legacy,dailyRewards:1},'2026-01-04'));
 assert.throws(()=>gameView({...legacy,unexpected:1},'2026-01-04'));
 assert.throws(()=>finish({...legacy,dailyRewards:null},'2026-01-04'));
});
