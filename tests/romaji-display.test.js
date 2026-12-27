import test from 'node:test';import assert from 'node:assert/strict';
import {displayRomaji} from '../src/romaji-display.js';
import {stageLessons,createLessonQuiz} from '../src/stage-lessons.js';
test('display word boundaries as -- without kana splitting or altering punctuation',()=>{
 for(const [canonical,display] of [['gohan o kudasai','gohan--o--kudasai'],['kore wa gohan desu','kore--wa--gohan--desu'],['watashi no kaban desu','watashi--no--kaban--desu'],['kirei na kappu','kirei--na--kappu'],['ohayou gozaimasu','ohayou--gozaimasu'],['mata ashita','mata--ashita'],['mizu','mizu'],['ookii','ookii'],['hai, mizu desu','hai, mizu--desu'],['ohayou gozaimasu / konnichiwa','ohayou--gozaimasu / konnichiwa'],['  gohan\t o\n kudasai  ','gohan--o--kudasai']])assert.equal(displayRomaji(canonical),display);
});
test('formatting every stage reading leaves canonical curriculum, quiz IDs and answer strings intact',()=>{
 const before=JSON.stringify(stageLessons);for(const l of stageLessons){for(const w of l.words)displayRomaji(w.romaji);for(const p of l.examples)displayRomaji(p.romaji);const q=createLessonQuiz(l.index,()=>.5),snapshot=JSON.stringify(q);for(const p of q.questions){displayRomaji(p.reading);displayRomaji(p.solution.romaji);p.bank?.forEach(t=>displayRomaji(t.romaji));}assert.equal(JSON.stringify(q),snapshot);}assert.equal(JSON.stringify(stageLessons),before);
});
