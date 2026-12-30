// 앱 화면(브라우저)과 매일 실행되는 스크립트(Node)가 함께 쓰는 규칙
const DAY = 86_400_000;
const KST = 9 * 3_600_000;
const START = Date.UTC(2026, 11, 30) / DAY; // 첫 단어가 나오는 날

export function parseWords(text) {
  return text.split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => {
      const [word, pron, pos, meaning, example, examplePron, translation] = l.split('|').map((s) => s.trim());
      return { word, pron, pos, meaning, example, examplePron, translation };
    });
}

/** 한국 날짜 기준 일련번호 */
export const dayNumber = (now = Date.now()) => Math.floor((now + KST) / DAY);

export function wordOn(words, day) {
  const n = words.length;
  return words[(((day - START) % n) + n) % n];
}

export function dateLabel(day) {
  const d = new Date(day * DAY);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 (${'일월화수목금토'[d.getUTCDay()]})`;
}

/** 위젯이 읽는 응답. 이름은 public/widget/manifest.json의 responseMap과 맞춤 */
export function widgetData(words, day) {
  const w = wordOn(words, day);
  return {
    title: `오늘의 단어 · ${dateLabel(day)}`,
    word: w.word,
    pron: `[${w.pron}]`,
    meaning: `(${w.pos}) ${w.meaning}`,
    example: `${w.example}\n[${w.examplePron}]\n${w.translation}`,
  };
}
