import {initializeTestEnvironment,assertSucceeds,assertFails} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';
import * as sdk from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {createVocabularyStore} from '../src/cloud-vocabulary.js';
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const claims={email:'cscscs62066206@gmail.com',email_verified:true};const a=env.authenticatedContext('vocabulary-owner',claims).firestore(),b=env.authenticatedContext('vocabulary-owner',claims).firestore();const path='users/vocabulary-owner/vocabulary/vocab-001';
const value={version:1,encountered:true,updatedAt:sdk.serverTimestamp()};
const wait=async fn=>{const end=Date.now()+10000;while(!fn()){if(Date.now()>end)throw Error('listener timeout');await new Promise(r=>setTimeout(r,25));}};
try{
 await env.clearFirestore();
 await assertSucceeds(sdk.setDoc(sdk.doc(a,path),value));
 await assertSucceeds(sdk.getDocs(sdk.collection(a,'users/vocabulary-owner/vocabulary')));
 for(const c of [env.unauthenticatedContext(),env.authenticatedContext('stranger',{email:'x@example.com',email_verified:true}),env.authenticatedContext('other',claims),env.authenticatedContext('vocabulary-owner',{...claims,email_verified:false})]){await assertFails(sdk.getDoc(sdk.doc(c.firestore(),path)));await assertFails(sdk.setDoc(sdk.doc(c.firestore(),path.replace('001','002')),value));await assertFails(sdk.getDocs(sdk.collection(c.firestore(),'users/vocabulary-owner/vocabulary')));}
 for(const bad of [{...value,extra:true},{...value,version:'1'},{...value,encountered:false},{...value,updatedAt:new Date(0)},{...value,attempts:1}])await assertFails(sdk.setDoc(sdk.doc(a,path.replace('001','003')),bad));
 await assertFails(sdk.setDoc(sdk.doc(a,path.replace('vocab-001','hiragana-a')),value));
 await assertFails(sdk.setDoc(sdk.doc(a,path),value));await assertFails(sdk.deleteDoc(sdk.doc(a,path)));
 const eventsA=[],eventsB=[];const one=createVocabularyStore({fs:sdk,db:a,uid:'vocabulary-owner',emit:e=>eventsA.push(e),isOnline:()=>true}),two=createVocabularyStore({fs:sdk,db:b,uid:'vocabulary-owner',emit:e=>eventsB.push(e),isOnline:()=>true});
 one.start();two.start();await wait(()=>eventsA.at(-1)?.vocabularyReady&&eventsB.at(-1)?.vocabularyReady);
 const results=await Promise.all([one.save('vocab-002'),two.save('vocab-002')]);assert.ok(results.every(r=>r.ok));
 await wait(()=>eventsA.at(-1)?.vocabulary['vocab-002']&&eventsB.at(-1)?.vocabulary['vocab-002']);
 const before=(await sdk.getDoc(sdk.doc(a,path.replace('001','002')))).data().updatedAt;
 assert.equal((await one.save('vocab-002')).ok,true);assert.ok((await sdk.getDoc(sdk.doc(a,path.replace('001','002')))).data().updatedAt.isEqual(before));
 assert.equal((await sdk.getDocs(sdk.collection(a,'users/vocabulary-owner/progress'))).size,0);
 one.stop();two.stop();console.log('PASS vocabulary emulator private rules, shape, immutable encountered docs; two real SDK contexts transaction idempotency/realtime and no kana progress pollution');
}finally{await env.cleanup();}
