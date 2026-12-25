import {defaultAvatar,validateAvatar} from './avatar.js';
export function avatarDocument(uid){if(typeof uid!=='string'||!uid||uid.includes('/'))throw Error('無效帳號');return `users/${uid}/profile/avatar`;}
export function createAvatarStore({fs,db,uid,emit,isOnline=()=>navigator.onLine}){
 const ref=fs.doc(db,avatarDocument(uid));let alive=true,stop=()=>{},started=false,ready=false,busy=false;
 return {
 start(){if(started||!alive)return;started=true;stop=fs.onSnapshot(ref,{includeMetadataChanges:true},s=>{
 if(!alive||s.metadata.fromCache||s.metadata.hasPendingWrites)return;
 try{const d=s.exists()?s.data():null;const avatar=d?validateAvatar({version:d.version,kind:d.kind,value:d.value}):defaultAvatar();ready=true;emit({avatar,avatarReady:true,avatarError:''});}
 catch{ready=false;emit({avatar:defaultAvatar(),avatarReady:false,avatarError:'頭像資料無法讀取，請重新連線。'});}
 },()=>{if(!alive)return;ready=false;emit({avatar:defaultAvatar(),avatarReady:false,avatarError:'頭像讀取失敗，請確認帳號與網路後重新載入。'});});},
 stop(){alive=false;ready=false;stop();},
 async save(input){
 if(!alive||!ready||!isOnline()||busy)return {ok:false,message:'頭像尚未儲存，請等待雲端連線後重試。'};
 busy=true;
 try{const avatar=validateAvatar(input);
 // Transactions fail offline rather than queueing a photo for a later account session.
 await fs.runTransaction(db,async tx=>{await tx.get(ref);if(!alive||!isOnline())throw Error('帳號已切換或離線，尚未儲存');tx.set(ref,{...avatar,updatedAt:fs.serverTimestamp()});});
 if(!alive)return{ok:false,message:'帳號已切換，請重新確認原帳號頭像。'};
 return{ok:true,message:'頭像已儲存・雲端已確認。'};
 }catch{return{ok:false,message:'頭像未確認儲存，請連線後重試。'};}finally{busy=false;}
 }
 };
}
