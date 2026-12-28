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
 let context,feedbackUntil=0,generation=0;const active=new Set();
 const play=async(enabled,correct)=>{
  const epoch=++generation;
  if(!enabled)return;
  try{
   context??=makeContext();if(!context)return;
   if(context.state==='suspended')await context.resume();
   if(context.state!=='running'||epoch!==generation)return;
   if(correct===undefined&&context.currentTime<feedbackUntil)return;
   if(correct!==undefined){for(const source of active){try{source.stop();}catch{}}active.clear();}
   const samples=correct===undefined?clickSamples(context.sampleRate):feedbackSamples(context.sampleRate,correct),buffer=context.createBuffer(1,samples.length,context.sampleRate);
   if(correct!==undefined)feedbackUntil=context.currentTime+samples.length/context.sampleRate;
   buffer.copyToChannel(samples,0);const source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);source.onended=()=>{active.delete(source);source.disconnect();};active.add(source);source.start();
  }catch{/* Optional feedback. Unsupported/blocked audio never blocks interaction. */}
 };
 const click=enabled=>play(enabled);click.feedback=(enabled,correct)=>play(enabled,Boolean(correct));return click;
}
// Original nonmusical answer indicators: two rounded bell-like pulses, or a
// quiet falling thud. Procedural samples only, no recording/song/sample source.
export function feedbackSamples(sampleRate,correct){
 if(!Number.isFinite(sampleRate)||sampleRate<8000||sampleRate>192000)throw new RangeError('Invalid audio sample rate');
 const duration=correct?.38:.20,data=new Float32Array(Math.ceil(sampleRate*duration));
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate;let v=0;
  if(correct){
   for(const [start,length,hz] of [[0,.10,740],[.15,.23,550]]){const u=t-start;if(u>=0&&u<length){const env=(1-Math.exp(-u/.004))*Math.exp(-u/.065)*(1-u/length)**2;v+=.18*env*(Math.sin(2*Math.PI*hz*u)+.12*Math.sin(2*Math.PI*hz*2.7*u));}}
  }else{const env=(1-Math.exp(-t/.008))*Math.exp(-t/.045)*(1-t/duration)**2;v=.15*env*Math.sin(2*Math.PI*(230*t-160*t*t));}
  data[i]=v;
 }
 return data;
}
