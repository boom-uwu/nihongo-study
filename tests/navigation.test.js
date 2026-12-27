import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateNavigation,readNavigation,writeNavigation,navigationKey,stageNavigation} from '../src/navigation.js';
const basic={version:1,tab:'basic'};
test('navigation allowlist strips transient/private fields and rejects malformed records',()=>{
 for(const tab of ['basic','kana','stages','daily','advanced','exam','shop','profile','settings','help'])assert.equal(validateNavigation({version:1,tab}).tab,tab);
 for(const value of [null,{},[],{version:2,tab:'shop'},{version:1,tab:'more'},{version:1,tab:'<script>'}])assert.deepEqual(validateNavigation(value),basic);
 assert.deepEqual(validateNavigation({version:1,tab:'profile',token:'secret',answers:['x']}),{version:1,tab:'profile'});
 assert.deepEqual(validateNavigation({version:1,tab:'kana',script:'katakana',group:'voiced',review:true}),{version:1,tab:'kana',script:'katakana',group:'voiced',review:true});
 for(const lesson of [-1,50,'5',null,1.5])assert.deepEqual(validateNavigation({version:1,tab:'stages',stagePage:'guide',stageLesson:lesson}),{version:1,tab:'stages',stagePage:'overview'});
 assert.deepEqual(validateNavigation({version:1,tab:'stages',stagePage:'guide',stageLesson:7}),{version:1,tab:'stages',stagePage:'guide',stageLesson:7,stageUnit:1});
});
test('owner storage isolation and failures',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 writeNavigation(storage,null,{version:1,tab:'shop'});writeNavigation(storage,'a',{version:1,tab:'profile'});
 assert.equal(readNavigation(storage,null).tab,'shop');assert.equal(readNavigation(storage,'a').tab,'profile');assert.equal(readNavigation(storage,'b').tab,'basic');
 assert.notEqual(navigationKey(null),navigationKey('guest'));
 const broken={getItem(){throw Error();},setItem(){throw Error();}};assert.deepEqual(readNavigation(broken,null),basic);assert.doesNotThrow(()=>writeNavigation(broken,null,basic));
 storage.setItem(navigationKey('b'),'{');assert.deepEqual(readNavigation(storage,'b'),basic);
});
test('stage guide is gated only by confirmed current owner prefix',()=>{
 const route=validateNavigation({version:1,tab:'stages',stagePage:'guide',stageLesson:5});
 assert.equal(stageNavigation(route,{ready:false,completed:0}).stagePage,'path');
 assert.equal(stageNavigation(route,{ready:true,completed:4}).stagePage,'path');
 assert.equal(stageNavigation(route,{ready:true,completed:5}).stageLesson,5);
 assert.equal(stageNavigation(route,{ready:true,completed:50,invalid:true}).stagePage,'path');
});
