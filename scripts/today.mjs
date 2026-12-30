// 단어장을 점검하고 오늘의 단어를 public/word.json으로 저장
import { readFileSync, writeFileSync } from 'node:fs';
import { dayNumber, parseWords, widgetData } from '../src/words.js';

const words = parseWords(readFileSync(new URL('../src/words.txt', import.meta.url), 'utf8'));
const seen = new Set();
for (const w of words) {
  if (Object.values(w).some((v) => !v)) throw new Error(`빈 칸이 있습니다: ${JSON.stringify(w)}`);
  if (seen.has(w.word)) throw new Error(`중복 단어: ${w.word}`);
  seen.add(w.word);
}
// 단어장 한 바퀴를 모두 만들어 보고 위젯 글자 한도(칸마다 512바이트)를 확인
const today = dayNumber();
words.forEach((_, i) => {
  for (const v of Object.values(widgetData(words, today + i))) {
    if (Buffer.byteLength(v) > 512) throw new Error(`너무 긴 내용: ${v}`);
  }
});
const data = widgetData(words, today);
writeFileSync(new URL('../public/word.json', import.meta.url), JSON.stringify(data, null, 2));
console.log(`단어 ${words.length}개`, data);
