import test from 'node:test';
import assert from 'node:assert/strict';
import {validateAvatar,validateUpload,centerCrop,defaultAvatar,PRESETS,rasterDimensions} from '../src/avatar.js';
test('avatar accepts only six trusted presets or bounded JPEG and rejects URLs, keys and SVG',()=>{
 assert.equal(PRESETS.length,6);assert.deepEqual(defaultAvatar(),{version:1,kind:'preset',value:'riceball'});
 for(const p of PRESETS)assert.equal(validateAvatar({version:1,kind:'preset',value:p.id}).value,p.id);
 for(const v of ['https://example.com/a','data:image/svg+xml;base64,AA==','unknown'])assert.throws(()=>validateAvatar({version:1,kind:'preset',value:v}));
 assert.throws(()=>validateAvatar({...defaultAvatar(),extra:true}));
 assert.throws(()=>validateAvatar({version:1,kind:'photo',value:'data:image/jpeg;base64,'+'A'.repeat(140000)}));
});
test('header preflight refuses malformed rasters before decoding and bounds PNG/JPEG/WebP',()=>{
 const png=new Uint8Array(24);png.set([137,80,78,71,13,10,26,10]);png.set([73,72,68,82],12);const d=new DataView(png.buffer);d.setUint32(16,400);d.setUint32(20,200);assert.deepEqual(rasterDimensions(png,'image/png'),[400,200]);
 const jpeg=Uint8Array.from([255,216,255,192,0,17,8,0,200,1,144,3,1,17,0,2,17,0,3,17,0]);assert.deepEqual(rasterDimensions(jpeg,'image/jpeg'),[400,200]);
 const webp=new Uint8Array(30);webp.set([...Buffer.from('RIFF')]);webp.set([...Buffer.from('WEBPVP8X')],8);webp[24]=143;webp[25]=1;webp[27]=199;assert.deepEqual(rasterDimensions(webp,'image/webp'),[400,200]);
 for(const type of ['image/jpeg','image/png','image/webp'])assert.throws(()=>rasterDimensions(Uint8Array.from([1,2,3]),type));
});
test('uploads enforce raster MIME, bytes and decoded bounds; crop is honest centered square',()=>{
 validateUpload({type:'image/png',size:200},400,200);assert.deepEqual(centerCrop(400,200),{x:100,y:0,size:200});
 for(const [file,w,h] of [[{type:'image/svg+xml',size:20},100,100],[{type:'image/png',size:5242881},100,100],[{type:'image/jpeg',size:10},0,10],[{type:'image/webp',size:10},10000,10000]])assert.throws(()=>validateUpload(file,w,h));
});
