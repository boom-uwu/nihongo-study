const rows = [
  ['あいうえお','a i u e o'], ['かきくけこ','ka ki ku ke ko'],
  ['さしすせそ','sa shi su se so'], ['たちつてと','ta chi tsu te to'],
  ['なにぬねの','na ni nu ne no'], ['はひふへほ','ha hi fu he ho'],
  ['まみむめも','ma mi mu me mo'], ['やゆよ','ya yu yo'],
  ['らりるれろ','ra ri ru re ro'], ['わをん','wa wo n'],
];
const voiced = [ ['がぎぐげご','ga gi gu ge go'], ['ざじずぜぞ','za ji zu ze zo'], ['だぢづでど','da ji-d zu-d de do'], ['ばびぶべぼ','ba bi bu be bo'], ['ぱぴぷぺぽ','pa pi pu pe po'] ];
const contracted = [['き','ky'],['し','sh'],['ち','ch'],['に','ny'],['ひ','hy'],['み','my'],['り','ry'],['ぎ','gy'],['じ','j'],['び','by'],['ぴ','py']].flatMap(([base,prefix]) => [['ゃ','a'],['ゅ','u'],['ょ','o']].map(([small,vowel]) => [base+small,prefix+vowel]));
export const kana = rows.flatMap(([symbols, readings], row) => [...symbols].flatMap((symbol, i) => {
  const romaji = readings.split(' ')[i];
  return ['hiragana','katakana'].map(script => ({
    id: `${script}-${romaji}`, symbol: script === 'hiragana' ? symbol : String.fromCharCode(symbol.charCodeAt(0)+0x60), romaji, script, group:'basic', row,
  }));
})).concat(
  voiced.flatMap(([symbols,readings],row) => [...symbols].flatMap((symbol,i) => ['hiragana','katakana'].map(script => {
    const key = readings.split(' ')[i];
    return {id:`${script}-${key}`, symbol: script === 'hiragana' ? symbol : String.fromCharCode(symbol.charCodeAt(0)+0x60), romaji:key.replace('-d',''), script, group:'voiced', row};
  }))),
  contracted.flatMap(([symbol,romaji],i) => ['hiragana','katakana'].map(script => ({ id:`${script}-${romaji}`, symbol: script === 'hiragana' ? symbol : [...symbol].map(c => String.fromCharCode(c.charCodeAt(0)+0x60)).join(''), romaji, script, group:'contracted', row:Math.floor(i/3) })))
);
