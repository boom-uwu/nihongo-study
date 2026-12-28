// Local-only presentation preference. Never serialize application state or quiz drafts.
const tabs=['basic','kana','stages','teaching','daily','advanced','exam','shop','profile','settings','help'];
export function validateNavigation(value){
 const fallback={version:1,tab:'basic'};
 if(!value||value.version!==1||!tabs.includes(value.tab))return fallback;
 const route={version:1,tab:value.tab};
 if(route.tab==='kana')Object.assign(route,{script:['hiragana','katakana'].includes(value.script)?value.script:'hiragana',group:['basic','voiced','contracted'].includes(value.group)?value.group:'basic',review:value.review===true});
 if(route.tab==='stages'){
  route.stagePage=['overview','path','guide'].includes(value.stagePage)?value.stagePage:'overview';
  if(route.stagePage==='guide'){
   if(!Number.isInteger(value.stageLesson)||value.stageLesson<0||value.stageLesson>=50)route.stagePage='overview';
   else Object.assign(route,{stageLesson:value.stageLesson,stageUnit:Math.floor(value.stageLesson/5)});
  }
 }
 return route;
}
export function navigationKey(uid){return `nihongo-last-page-v1:${uid?`uid:${encodeURIComponent(uid)}`:'guest'}`;}
export function readNavigation(storage,uid){try{return validateNavigation(JSON.parse(storage.getItem(navigationKey(uid))));}catch{return validateNavigation(null);}}
export function writeNavigation(storage,uid,value){try{const key=navigationKey(uid),json=JSON.stringify(validateNavigation(value));if(storage.getItem(key)!==json)storage.setItem(key,json);}catch{/* Disabled/quota-limited storage must not prevent navigation. */}}
export function stageNavigation(route,{ready,completed,invalid=false}){
 if(route.tab!=='stages'||route.stagePage!=='guide')return route;
 return ready&&!invalid&&Number.isInteger(completed)&&route.stageLesson<=completed?route:{version:1,tab:'stages',stagePage:'path'};
}
