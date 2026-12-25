import test from 'node:test';import assert from 'node:assert/strict';
import {createAvatarStore,avatarDocument} from '../src/cloud-avatar.js';
import {defaultAvatar} from '../src/avatar.js';
test('private avatar store ignores optimistic/cache snapshots, confirms writes, refuses offline and fences stop races',async()=>{
 let callback,fail,resolve,online=true,writes=0,stops=0;const events=[];
 const fs={doc:(_,p)=>p,onSnapshot:(r,o,c,e)=>{callback=c;fail=e;return()=>stops++;},serverTimestamp:()=>42,runTransaction:async(_,fn)=>{await fn({get:async()=>({}),set:()=>{writes++;}});return new Promise(r=>resolve=r);}};
 const store=createAvatarStore({fs,db:{},uid:'a',emit:e=>events.push(e),isOnline:()=>online});
 assert.equal(avatarDocument('a'),'users/a/profile/avatar');assert.throws(()=>avatarDocument('../b'));
 store.start();callback({metadata:{fromCache:true},exists:()=>false});assert.equal(events.length,0);
 callback({metadata:{},exists:()=>false});assert.equal(events.at(-1).avatarReady,true);
 online=false;assert.equal((await store.save(defaultAvatar())).ok,false);assert.equal(writes,0);online=true;
 const saving=store.save(defaultAvatar());await new Promise(r=>setImmediate(r));assert.equal(writes,1);store.stop();resolve();assert.equal((await saving).ok,false);assert.equal(stops,1);
 const before=events.length;callback({metadata:{},exists:()=>false});fail({code:'permission-denied'});assert.equal(events.length,before);
});
