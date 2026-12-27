// Presentation only. Curriculum-authored spaces are word/grammar boundaries,
// not kana boundaries. Keep sentence punctuation and paired-context separators.
export function displayRomaji(text){
 return String(text??'').trim().replace(/(?<=[A-Za-z0-9])\s+(?=[A-Za-z0-9])/g,'--');
}
