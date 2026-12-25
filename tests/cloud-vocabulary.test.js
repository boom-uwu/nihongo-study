import test from 'node:test';import assert from 'node:assert/strict';
import {createVocabularyStore} from '../src/cloud-vocabulary.js';
import {vocabulary} from '../src/vocabulary.js';
test('private vocabulary is snapshot-confirmed, transactional, idempotent and fenced on account stop',async()=>{
 let callback,fail,resolve,online=true,writes=0,stops=0,exists=false;const events=[];
 const fs={collection:(_, ...p)=>p.join('/'),doc:(_, ...p)=>p.join('/'),onSnapshot:(r,o,c,e)=>{assert.equal(r,'users/a/vocabulary');callback=c;fail=e;return()=>stops++;},serverTimestamp:()=>42,runTransaction:async(_,fn)=>{await fn({get:async()=>({exists:()=>exists}),set:()=>{writes++;exists=true;}});return new Promise(r=>resolve=r);}};
 const store=createVocabularyStore({fs,db:{},uid:'a',emit:e=>events.push(e),isOnline:()=>online});store.start();
 const snapshot=(metadata,records=[])=>({metadata,forEach:fn=>records.forEach(id=>fn({id,data:()=>({version:1,encountered:true})}))});
 callback(snapshot({fromCache:true}));assert.equal(events.length,0);
 callback(snapshot({}));assert.equal(events.at(-1).vocabularyReady,true);
 online=false;assert.equal((await store.save(vocabulary[0].id)).ok,false);assert.equal(writes,0);online=true;
 assert.equal((await store.save('hiragana-a')).ok,false);
 const saving=store.save(vocabulary[0].id);await new Promise(r=>setImmediate(r));assert.equal(writes,1);assert.deepEqual(events.at(-1).vocabulary,{});
 resolve();assert.equal((await saving).ok,true);
 callback(snapshot({},[vocabulary[0].id]));assert.equal(events.at(-1).vocabulary[vocabulary[0].id],true);
 const repeated=store.save(vocabulary[0].id);await new Promise(r=>setImmediate(r));resolve();assert.equal((await repeated).ok,true);assert.equal(writes,1);
 const late=store.save(vocabulary[1].id);await new Promise(r=>setImmediate(r));store.stop();resolve();assert.equal((await late).ok,false);assert.equal(stops,1);
 const before=events.length;callback(snapshot({}));fail();assert.equal(events.length,before);
});
