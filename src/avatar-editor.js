import {PRESETS,GUEST_AVATAR,defaultAvatar,readGuestAvatar,avatarMarkup,prepareAvatar} from './avatar.js';
export function createAvatarEditor({cloud,getUser,render,mascot,storage=localStorage}){
 let avatar=readGuestAvatar(storage),ready=false,error='',draft=null,busy=false,message='',generation=0;
 const mark=a=>avatarMarkup(a,mascot);
 return {
 markup:()=>mark(avatar),
 update(change){if(change.reset){generation++;avatar=change.user?defaultAvatar():readGuestAvatar(storage);ready=false;draft=null;busy=false;message='';error='';}if(change.avatar)avatar=change.avatar;if('avatarReady'in change)ready=change.avatarReady;if('avatarError'in change)error=change.avatarError;},
 view(){const disabled=busy||(getUser()&&!ready);return `<section class="avatar-panel profile-panel" aria-label="個人頭像"><div class="avatar-summary">${mark(draft||avatar)}<div><h2>個人頭像</h2><p>${getUser()?'照片僅限本人帳號讀取，不公開。':'訪客頭像只存此瀏覽器，不會自動合併到帳號。'}</p>${!draft?`<button class="secondary" data-avatar-action="edit" ${disabled?'disabled':''}>更換頭像</button>`:''}</div></div>${draft?`<div class="avatar-presets" role="group" aria-label="選擇內建頭像">${PRESETS.map(p=>`<button data-avatar-preset="${p.id}" aria-label="${p.label}" aria-pressed="${draft.kind==='preset'&&draft.value===p.id}" ${busy?'disabled':''}>${mark({version:1,kind:'preset',value:p.id})}<span>${p.label}</span></button>`).join('')}</div><label class="avatar-upload">上傳照片<input type="file" id="avatar-upload" accept="image/jpeg,image/png,image/webp" ${busy?'disabled':''}></label><p class="avatar-note">JPG、PNG、WebP，最多 5 MB，照片會置中裁切。</p><div class="avatar-actions"><button class="primary" data-avatar-action="save" ${disabled?'disabled':''}>${busy?'處理中…':'儲存頭像'}</button><button class="secondary" data-avatar-action="cancel" ${busy?'disabled':''}>取消</button></div>`:''}<p role="status" class="avatar-message">${escapeText(error||message||(getUser()&&!ready?'等待頭像雲端確認…':''))}</p></section>`;},
 async click(button){
 if(busy)return;const action=button.dataset.avatarAction,preset=button.dataset.avatarPreset;
 if(preset&&draft){draft={version:1,kind:'preset',value:preset};error='';message='預覽・尚未儲存';}
 if(action==='edit'){draft={...avatar};message='預覽・尚未儲存';error='';}
 if(action==='cancel'){generation++;draft=null;error='';message='已取消變更';}
 if(action==='save'&&draft){const current=++generation,uid=getUser()?.uid,value={...draft};busy=true;message='等待儲存確認…';error='';render();
 let result;
 try{if(uid)result=await cloud.saveAvatar(value);else{storage.setItem(GUEST_AVATAR,JSON.stringify(value));result={ok:true,message:'頭像僅儲存在此瀏覽器。'};}}catch{result={ok:false,message:'頭像儲存失敗，請確認瀏覽器儲存空間後重試。'};}
 if(current!==generation||getUser()?.uid!==uid)return;busy=false;if(result.ok){if(!uid)avatar=value;draft=null;message=result.message;}else{error=result.message;message='';}
 }render();
 },
 async upload(file){if(!draft||busy||!file)return;const current=++generation;busy=true;error='';message='處理照片…';render();try{const photo=await prepareAvatar(file);if(current!==generation)return;draft=photo;message='置中裁切預覽・尚未儲存';}catch(e){if(current!==generation)return;error=e.message;message='';}finally{if(current===generation){busy=false;render();}}}
 };
}
function escapeText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
