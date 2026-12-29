// Original nonmusical tactile click; approved correct is a separate local WAV.
export const CLICK_DURATION=0.105;
export function clickSamples(sampleRate){
 if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000)throw new RangeError('Invalid audio sample rate');
 const data=new Float32Array(Math.ceil(sampleRate*CLICK_DURATION));
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate;
  const phase=2*Math.PI*(180*t+200*.012*(1-Math.exp(-t/.012)));
  const envelope=(1-Math.exp(-t/.002))*Math.exp(-t/.018)*(1-t/CLICK_DURATION)**2;
  data[i]=.19*envelope*Math.sin(phase);
 }
 return data;
}
// Lossless PCM16 WAV unpacking needs no AudioContext or trusted gesture. Preserve
// both channels and the native sample rate; no gain, normalization or retiming.
export function decodeApprovedWav(bytes){
 const view=new DataView(bytes),tag=o=>String.fromCharCode(...new Uint8Array(bytes,o,4));
 if(view.byteLength<44||tag(0)!=='RIFF'||tag(8)!=='WAVE')throw new Error('Invalid WAV');
 let channels,rate,offset,length;
 for(let p=12;p+8<=view.byteLength;){const size=view.getUint32(p+4,true),start=p+8;if(start+size>view.byteLength)throw new Error('Invalid WAV chunk');
  if(tag(p)==='fmt '){if(size<16||view.getUint16(start,true)!==1||view.getUint16(start+14,true)!==16)throw new Error('Expected PCM16');channels=view.getUint16(start+2,true);rate=view.getUint32(start+4,true);}
  if(tag(p)==='data'){offset=start;length=size;}p=start+size+(size%2);
 }
 if(channels!==2||rate!==44100||length!==77175*4||offset===undefined)throw new Error('Unexpected approved WAV format');
 return {rate,channels:Array.from({length:channels},(_,c)=>Float32Array.from({length:length/(channels*2)},(_,i)=>view.getInt16(offset+(i*channels+c)*2,true)/32768))};
}
export const APPROVED_CORRECT_URL=`${import.meta.env?.BASE_URL??'./'}audio/correct-approved-v1.wav`;
// Eager byte preparation, never eager audio playback/context creation. A cold
// first CHECK awaits this same promise rather than silently dropping the clip.
const approvedReady=typeof window==='undefined'?Promise.resolve(null):fetch(APPROVED_CORRECT_URL).then(r=>{if(!r.ok)throw new Error('Audio unavailable');return r.arrayBuffer();}).then(decodeApprovedWav).catch(()=>null);
export function createClickSound(makeContext=()=>{const Audio=window.AudioContext||window.webkitAudioContext;return Audio?new Audio():null;},ready=approvedReady,isEnabled=()=>true){
 let context,feedbackUntil=0,generation=0,pendingCorrect=false;const active=new Set();
 const play=async(enabled,correct)=>{
  if(enabled&&correct===undefined&&(pendingCorrect||(context&&context.currentTime<feedbackUntil)))return;
  const epoch=++generation;pendingCorrect=enabled&&correct===true;
  if(!enabled)return;
  try{
   context??=makeContext();if(!context)return;
   if(context.state==='suspended')await context.resume();
   if(context.state!=='running'||epoch!==generation||!isEnabled())return;
   if(correct!==undefined){for(const source of active){try{source.stop();}catch{}}active.clear();}
   let buffer;
   if(correct){
    const pcm=await ready;
    if(epoch!==generation||context.state!=='running'||!isEnabled()||!pcm)return;
    buffer=context.createBuffer(pcm.channels.length,pcm.channels[0].length,pcm.rate);pcm.channels.forEach((data,c)=>buffer.copyToChannel(data,c));
   }else{
    const samples=correct===undefined?clickSamples(context.sampleRate):feedbackSamples(context.sampleRate,false);
    buffer=context.createBuffer(1,samples.length,context.sampleRate);buffer.copyToChannel(samples,0);
   }
   if(correct!==undefined)feedbackUntil=context.currentTime+buffer.length/buffer.sampleRate;
   const source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.onended=()=>{active.delete(source);source.disconnect();};active.add(source);source.start();
  }catch{/* Optional feedback never blocks interaction. No substitute clip. */}
  finally{if(epoch===generation)pendingCorrect=false;}
 };
 const click=enabled=>play(enabled);click.feedback=(enabled,correct)=>play(enabled,Boolean(correct));click.cancel=()=>{generation++;pendingCorrect=false;feedbackUntil=0;for(const source of active){try{source.stop();}catch{}}active.clear();};return click;
}
// Wrong remains bit-exact baseline207de78's previous correct renderer.
export function feedbackSamples(sampleRate,correct){
 if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000)throw new RangeError('Invalid audio sample rate');
 if(correct)throw new Error('Correct feedback uses the approved WAV, not a synthesizer');
 const data=new Float32Array(Math.ceil(sampleRate*.38));
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate;let v=0;
  for(const [start,length,hz] of [[0,.10,740],[.15,.23,550]]){const u=t-start;if(u>=0&&u<length){const env=(1-Math.exp(-u/.004))*Math.exp(-u/.065)*(1-u/length)**2;v+=.18*env*(Math.sin(2*Math.PI*hz*u)+.12*Math.sin(2*Math.PI*hz*2.7*u));}}
  data[i]=v;
 }
 return data;
}
