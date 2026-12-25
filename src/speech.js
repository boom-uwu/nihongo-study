export async function japaneseVoice(synth, timeout = 1500) {
  const find = () => synth.getVoices().find(v => /^ja(?:-|$)/i.test(v.lang)) || null;
  const initial = find();
  if(initial) return initial;
  return new Promise(resolve => {
    const finish = voice => {clearTimeout(timer);synth.removeEventListener('voiceschanged',changed);resolve(voice);};
    const changed = () => {const voice=find();if(voice)finish(voice);};
    const timer=setTimeout(()=>finish(null),timeout);
    synth.addEventListener('voiceschanged',changed);
    changed();
  });
}
