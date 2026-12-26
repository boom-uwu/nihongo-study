import {kana} from './kana.js';
import {kanaPronunciation} from './kana-chart.js';

// Option semantics, not Han characters alone, determine whether it is Japanese.
export function optionSpeech(question, option){
 if(!question?.options?.includes(option))return '';
 if(question.optionLanguage==='ja')return option;
 if(question.kind==='vocabulary'||question.kind==='phrase')return '';
 if(/[\u3040-\u30ff]/u.test(option))return option;
 const script=question.script||(/[\u30a0-\u30ff]/u.test(question.symbol)?'katakana':'hiragana');
 const card=kana.find(k=>k.script===script&&k.romaji===option);
 return card?kanaPronunciation(card):'';
}
