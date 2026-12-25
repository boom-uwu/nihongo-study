import test from 'node:test';import assert from 'node:assert/strict';import {createAvatarEditor} from '../src/avatar-editor.js';
import {defaultAvatar,GUEST_AVATAR} from '../src/avatar.js';
const preset=value=>({version:1,kind:'preset',value});
test('avatar editor isolates guests/account switches and ignores stale save completion',async()=>{
 let user=null,resolve;const values=new Map([[GUEST_AVATAR,JSON.stringify(preset('fox'))]]);const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const editor=createAvatarEditor({cloud:{saveAvatar:()=>new Promise(r=>resolve=r)},getUser:()=>user,render:()=>{},storage,mascot:'rice'});
 assert.match(editor.markup(),/data-avatar-kind="fox"/);user={uid:'a'};editor.update({reset:true,user});assert.match(editor.markup(),/riceball/);editor.update({avatar:defaultAvatar(),avatarReady:true});
 await editor.click({dataset:{avatarAction:'edit'}});await editor.click({dataset:{avatarPreset:'cat'}});const saving=editor.click({dataset:{avatarAction:'save'}});
 user={uid:'b'};editor.update({reset:true,user});editor.update({avatar:preset('cloud'),avatarReady:true});resolve({ok:true,message:'saved'});await saving;assert.match(editor.markup(),/data-avatar-kind="cloud"/);assert.doesNotMatch(editor.view(),/saved/);
 user=null;editor.update({reset:true,user});assert.match(editor.markup(),/data-avatar-kind="fox"/);assert.equal(JSON.parse(values.get(GUEST_AVATAR)).value,'fox');
});
test('confirmed account saves never overwrite a newer subscription snapshot',async()=>{
 const user={uid:'a'};let resolve;const editor=createAvatarEditor({cloud:{saveAvatar:()=>new Promise(r=>resolve=r)},getUser:()=>user,render:()=>{},storage:{getItem:()=>null},mascot:'rice'});
 editor.update({reset:true,user,avatar:defaultAvatar(),avatarReady:true});await editor.click({dataset:{avatarAction:'edit'}});await editor.click({dataset:{avatarPreset:'cat'}});const saving=editor.click({dataset:{avatarAction:'save'}});editor.update({avatar:preset('rabbit'),avatarReady:true});resolve({ok:true,message:'confirmed'});await saving;assert.match(editor.markup(),/data-avatar-kind="rabbit"/);
});
