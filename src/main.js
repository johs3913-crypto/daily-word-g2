import { OsEventTypeList, waitForEvenAppBridge } from '@evenrealities/even_hub_sdk';
import text from './words.txt?raw';
import { dateLabel, dayNumber, parseWords, widgetData, wordOn } from './words.js';

const HISTORY = 30;
const words = parseWords(text);

function el(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = content;
  return node;
}

function renderPhone() {
  const today = dayNumber();
  document.getElementById('words').replaceChildren(
    ...Array.from({ length: HISTORY }, (_, i) => {
      const w = wordOn(words, today - i);
      const card = el('article', i ? 'card' : 'card today', '');
      card.append(
        el('p', 'date', i ? dateLabel(today - i) : `오늘 · ${dateLabel(today)}`),
        el('h2', '', w.word),
        el('p', 'pron', `[${w.pron}]`),
        el('p', 'meaning', `(${w.pos}) ${w.meaning}`),
        el('p', 'example', w.example),
        el('p', 'pron', `[${w.examplePron}]`),
        el('p', 'translation', w.translation),
      );
      return card;
    }),
  );
}

// 안경 메뉴에서 앱을 열었을 때: 오늘 단어를 보여주고, 넘기면 지난 단어
async function startGlasses() {
  const bridge = await waitForEvenAppBridge();
  let back = 0;
  let lastScroll = 0;
  let queue = Promise.resolve();
  const send = (job) => { queue = queue.then(job).catch((e) => console.error('안경 전송 실패', e)); };
  const content = () => {
    const d = widgetData(words, dayNumber() - back);
    const title = back ? d.title.replace('오늘의 단어', '지난 단어') : d.title;
    return `${title}\n\n${d.word}\n${d.pron}\n${d.meaning}\n\n${d.example}`;
  };
  const box = { containerID: 1, containerName: 'word' };
  const draw = () => send(() => bridge.textContainerUpgrade({ ...box, content: content() }));

  bridge.onEvenHubEvent((e) => {
    const event = e.textEvent ?? e.sysEvent;
    if (!event || e.audioEvent) return;
    switch (event.eventType ?? OsEventTypeList.CLICK_EVENT) {
      case OsEventTypeList.DOUBLE_CLICK_EVENT:
        send(() => bridge.shutDownPageContainer(1));
        break;
      case OsEventTypeList.FOREGROUND_ENTER_EVENT:
        draw();
        break;
      case OsEventTypeList.SCROLL_TOP_EVENT:
      case OsEventTypeList.SCROLL_BOTTOM_EVENT: {
        if (Date.now() - lastScroll < 300) return;
        lastScroll = Date.now();
        const step = event.eventType === OsEventTypeList.SCROLL_BOTTOM_EVENT ? 1 : -1;
        back = Math.min(HISTORY - 1, Math.max(0, back + step));
        draw();
        break;
      }
    }
  });

  send(async () => {
    const result = await bridge.createStartUpPageContainer({
      containerTotalNum: 1,
      textObject: [{
        ...box, xPosition: 16, yPosition: 8, width: 544, height: 272, content: content(), isEventCapture: 1,
      }],
    });
    if (result !== 0) console.error('화면 표시 실패', result);
  });
}

renderPhone();
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderPhone(); });
startGlasses();
