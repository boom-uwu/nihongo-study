// Original nonmusical tactile click: a single rounded, damped pressure pulse.
// No samples, noise burst, external assets, melody or automatic playback.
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
export function createClickSound(makeContext=()=>{const Audio=window.AudioContext||window.webkitAudioContext;return Audio?new Audio():null;}){
 let context;
 return async enabled=>{
  if(!enabled)return;
  try{
   context??=makeContext();if(!context)return;
   if(context.state==='suspended')await context.resume();
   if(context.state!=='running')return;
   const samples=clickSamples(context.sampleRate),buffer=context.createBuffer(1,samples.length,context.sampleRate);
   buffer.copyToChannel(samples,0);const source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.onended=()=>source.disconnect();source.start();
  }catch{/* Optional feedback. Unsupported/blocked audio never blocks interaction. */}
 };
}
