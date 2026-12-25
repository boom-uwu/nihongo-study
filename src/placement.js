// Original starter recognition check, not a standardized proficiency assessment.
export const placementQuestions = [
 {id:'placement-a',kind:'kana',symbol:'あ',prompt:'「あ」的讀音是？',romaji:'a',options:['a','i','u','e']},
 {id:'placement-su',kind:'kana',symbol:'す',prompt:'「す」的讀音是？',romaji:'su',options:['shi','su','se','sa']},
 {id:'placement-ne',kind:'kana',symbol:'ね',prompt:'「ね」的讀音是？',romaji:'ne',options:['re','nu','ne','me']},
 {id:'placement-ka',kind:'kana',symbol:'カ',prompt:'「カ」的讀音是？',romaji:'ka',options:['ku','ke','ko','ka']},
 {id:'placement-shi',kind:'kana',symbol:'シ',prompt:'「シ」的讀音是？',romaji:'shi',options:['tsu','shi','so','n']},
 {id:'placement-kyo',kind:'kana',symbol:'きょ',prompt:'「きょ」的讀音是？',romaji:'kyo',options:['kyo','kya','kyu','ki']},
 {id:'placement-help',kind:'phrase',symbol:'すみません。',prompt:'準備向路人問路，這句開場白是什麼意思？',romaji:'不好意思／打擾一下',options:['明天見','不用找零','不好意思／打擾一下','我迷路了']},
 {id:'placement-station',kind:'phrase',symbol:'えきは どこですか。',prompt:'這位旅客想問什麼？',romaji:'車站在哪裡？',options:['車站在哪裡？','車票多少錢？','現在幾點？','列車到站了嗎？']},
 {id:'placement-order',kind:'phrase',symbol:'これを ひとつ ください。',prompt:'指著菜單說這句，想表達什麼？',romaji:'請給我這個一份',options:['可以刷卡嗎','請給我這個一份','請給我菜單','我吃飽了']},
 {id:'placement-thanks',kind:'phrase',symbol:'ありがとうございます。',prompt:'有人幫你帶路，這句是在表達？',romaji:'謝謝您',options:['對不起','再見','請等一下','謝謝您']},
];
export const placementLabels = {'kana-start':'五十音起步','kana-strengthen':'基礎加強','travel-start':'旅遊入門'};
export function placementResult(answers) {
 if(!Array.isArray(answers) || answers.length!==10 || answers.some(a=>typeof a?.correct!=='boolean')) throw new Error('請完成 10 題');
 const score=answers.filter(a=>a.correct).length;
 return {version:1,score,total:10,recommendation:score<4?'kana-start':score<8?'kana-strengthen':'travel-start'};
}
