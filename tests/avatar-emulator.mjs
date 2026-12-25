import {initializeTestEnvironment,assertSucceeds,assertFails} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';
import * as sdk from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {createAvatarStore} from '../src/cloud-avatar.js';import {defaultAvatar} from '../src/avatar.js';
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const claims={email:'cscscs62066206@gmail.com',email_verified:true};const a=env.authenticatedContext('avatar-owner',claims).firestore(),b=env.authenticatedContext('avatar-owner',claims).firestore();const path='users/avatar-owner/profile/avatar';
const value={...defaultAvatar(),updatedAt:sdk.serverTimestamp()};
try{
 await assertSucceeds(sdk.setDoc(sdk.doc(a,path),value));
 for(const c of [env.unauthenticatedContext(),env.authenticatedContext('stranger',{email:'x@example.com',email_verified:true}),env.authenticatedContext('other',claims),env.authenticatedContext('avatar-owner',{...claims,email_verified:false})]){await assertFails(sdk.getDoc(sdk.doc(c.firestore(),path)));await assertFails(sdk.setDoc(sdk.doc(c.firestore(),path),value));}
 for(const bad of [{...value,extra:true},{...value,version:'1'},{...value,value:'bad'},{...value,kind:'photo',value:'https://x.com/a'},{...value,kind:'photo',value:'data:image/svg+xml;base64,AA=='},{...value,kind:'photo',value:'data:image/jpeg;base64,/9j/'+'A'.repeat(136559)},{...value,updatedAt:new Date(0)}])await assertFails(sdk.setDoc(sdk.doc(a,path),bad));
 await assertFails(sdk.deleteDoc(sdk.doc(a,path)));await assertFails(sdk.getDocs(sdk.collection(a,'users/avatar-owner/profile')));
 const eventsA=[],eventsB=[];const one=createAvatarStore({fs:sdk,db:a,uid:'avatar-owner',emit:e=>eventsA.push(e),isOnline:()=>true}),two=createAvatarStore({fs:sdk,db:b,uid:'avatar-owner',emit:e=>eventsB.push(e),isOnline:()=>true});
 const wait=async fn=>{const end=Date.now()+10000;while(!fn()){if(Date.now()>end)throw Error('listener timeout');await new Promise(r=>setTimeout(r,25));}};
 one.start();two.start();await wait(()=>eventsA.at(-1)?.avatarReady&&eventsB.at(-1)?.avatarReady);
 assert.equal((await one.save({version:1,kind:'photo',value:'data:image/jpeg;base64,/9j/AAAA'})).ok,true);await wait(()=>eventsB.at(-1)?.avatar.kind==='photo');
 assert.equal((await two.save({version:1,kind:'preset',value:'cat'})).ok,true);await wait(()=>eventsA.at(-1)?.avatar.value==='cat');assert.equal((await sdk.getDoc(sdk.doc(a,path))).data().value,'cat');
 one.stop();two.stop();console.log('PASS avatar emulator owner/private/keys/types/bounds/delete/list denial and two SDK contexts realtime photo/preset replacement');
}finally{await env.cleanup();}
