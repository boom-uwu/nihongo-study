import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
test('normal pages omit decorative bilingual eyebrows and repeated motivational notes', () => {
 for (const text of ['NIHONGO STUDY','自己的步調，也能走得很遠。','SETTINGS / 自己的步調','GEM CORNER /','HELP / 小小指南','DAILY QUEST /','HIRAGANA / 一行一步','KANA LIBRARY','A LITTLE PRACTICE','MY LEARNING /','TOOLS /','小小學習筆記','小小練習，慢慢累積。']) assert.ok(!main.includes(text), `remove decorative copy: ${text}`);
});
test('decluttering retains learning, safety and actionable consequences', () => {
 for (const text of ['kana-romaji','不會自動合併','50 寶石','每天最多補一次','答完 10 題','中途退出','ja-JP','不是 JLPT','雲端未確認','「を」','「ん」','p.note','p.example','p.translation','aria-current="page"']) assert.ok(main.includes(text), `retain essential copy/behavior: ${text}`);
});
