export const PRESETS=[{id:'riceball',label:'飯糰'},{id:'cat',label:'小貓'},{id:'rabbit',label:'兔兔'},{id:'fox',label:'小狐'},{id:'pudding',label:'布丁'},{id:'cloud',label:'雲朵'}];
export const GUEST_AVATAR='nihongo-guest-avatar-v1';
export const defaultAvatar=()=>({version:1,kind:'preset',value:'riceball'});
export function validateAvatar(a){
 if(!a||Object.keys(a).sort().join(',')!=='kind,value,version'||a.version!==1||typeof a.value!=='string')throw Error('頭像格式不正確');
 if(a.kind==='preset'&&PRESETS.some(p=>p.id===a.value))return {...a};
 if(a.kind==='photo'&&a.value.length<=136559&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(a.value))return {...a};
 throw Error('請選擇內建頭像或重新上傳照片');
}
export function readGuestAvatar(storage){try{return validateAvatar(JSON.parse(storage.getItem(GUEST_AVATAR)));}catch{return defaultAvatar();}}
export function validateUpload(file,width,height){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||!Number.isInteger(file.size)||file.size<1||file.size>5*1024*1024)throw Error('只接受 5 MB 以內的 JPG、PNG、WebP 照片（不接受 SVG）');
 if(width!==undefined&&(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>8192||height>8192||width*height>24000000))throw Error('圖片尺寸過大或無效（最長邊 8192、最多 2400 萬像素）');
}
export function centerCrop(width,height){const size=Math.min(width,height);return{x:(width-size)/2,y:(height-size)/2,size};}
// Header preflight limits allocation before full browser decode; decoded bounds are checked again.
export function rasterDimensions(bytes,type){
 const fail=()=>{throw Error('檔案內容與圖片格式不符');};
 const n=bytes.length,d=new DataView(bytes.buffer,bytes.byteOffset,n),text=(offset,length)=>String.fromCharCode(...bytes.slice(offset,offset+length));
 if(type==='image/png'&&n>=24&&[137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b)&&text(12,4)==='IHDR')return[d.getUint32(16),d.getUint32(20)];
 if(type==='image/jpeg'&&n>=4&&bytes[0]===255&&bytes[1]===216){
  let p=2;
  while(p<n){if(bytes[p++]!==255)break;while(p<n&&bytes[p]===255)p++;const marker=bytes[p++];
   if(marker===217||marker===218||p+2>n)break;
   const length=d.getUint16(p);if(length<2||p+length>n)break;
   if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){if(length<8)break;return[d.getUint16(p+5),d.getUint16(p+3)];}p+=length;
  }
 }
 if(type==='image/webp'&&n>=25&&text(0,4)==='RIFF'&&text(8,4)==='WEBP'){
  const format=text(12,4),u24=p=>bytes[p]+bytes[p+1]*256+bytes[p+2]*65536;
  if(format==='VP8X'&&n>=30)return[1+u24(24),1+u24(27)];
  if(format==='VP8L'&&bytes[20]===47){const bits=d.getUint32(21,true);return[1+(bits&16383),1+((bits>>>14)&16383)];}
  if(format==='VP8 '&&n>=30&&bytes[23]===157&&bytes[24]===1&&bytes[25]===42)return[d.getUint16(26,true)&16383,d.getUint16(28,true)&16383];
 }
 return fail();
}
export async function prepareAvatar(file){
 validateUpload(file);
 const bytes=new Uint8Array(await file.arrayBuffer());
 validateUpload(file,...rasterDimensions(bytes,file.type));
 let image;
 try{image=await createImageBitmap(file);validateUpload(file,image.width,image.height);
 const {x,y,size}=centerCrop(image.width,image.height),canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,256,256);ctx.drawImage(image,x,y,size,size,0,0,256,256);
 for(const quality of [.85,.7,.5,.3]){const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));if(blob&&blob.size<=102400){const value=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('照片讀取失敗'));reader.readAsDataURL(blob);});return validateAvatar({version:1,kind:'photo',value});}}
 throw Error('壓縮後仍過大，請選另一張照片');
 }catch(e){throw Error(e.message||'無法解碼這張照片');}finally{image?.close();}
}
// Only static, original artwork below. No SVG/file/URL supplied by a user is inserted.
export function avatarMarkup(avatar,mascot=''){
 let a;try{a=validateAvatar(avatar);}catch{a=defaultAvatar();}
 if(a.kind==='photo')return `<span class="avatar" data-avatar-kind="photo"><img src="${a.value}" alt="個人頭像" width="256" height="256"></span>`;
 if(a.value==='riceball')return `<span class="avatar avatar-riceball" data-avatar-kind="riceball">${mascot}</span>`;
 const shapes={cat:'<path fill="#f6c58d" d="M20 45 18 16 42 30Q50 26 58 30L82 16 80 45Q94 88 50 90 6 88 20 45Z"/><path d="m31 58 7 2m24 0 7-2"/>',rabbit:'<ellipse fill="#f4d8ef" cx="35" cy="30" rx="12" ry="26"/><ellipse fill="#f4d8ef" cx="65" cy="30" rx="12" ry="26"/><ellipse fill="#fff0fa" cx="50" cy="64" rx="35" ry="29"/>',fox:'<path fill="#efac72" d="m15 14 30 22h10l30-22-5 45Q85 87 50 93 15 87 20 59Z"/><path fill="#fff0d9" d="m20 59 30 12 30-12Q77 84 50 90 23 84 20 59Z"/>',pudding:'<path fill="#ffdc87" d="M29 28h42l15 53Q50 96 14 81Z"/><path fill="#aa6d4d" d="M29 28h42l5 15q-15 12-26 0-12 12-26 0Z"/><circle fill="#eb858a" cx="50" cy="21" r="9"/>',cloud:'<path fill="#def4fa" d="M24 81C-2 75 7 44 26 46 25 17 63 12 69 39 96 32 105 71 81 81Z"/>'};
 return `<span class="avatar" data-avatar-kind="${a.value}"><svg viewBox="0 0 100 100" aria-label="${PRESETS.find(p=>p.id===a.value).label}" role="img"><g stroke="#503f46" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${shapes[a.value]}<path d="M36 57v4m28-4v4m-20 9q6 6 12 0" fill="none"/><path d="M26 68h7m34 0h7" stroke="#eb9ca4" stroke-width="5"/></g></svg></span>`;
}
