// 문장 아래 펼쳐 보는 설명: 핵심 표현 · 단어 뜻 · 응용 문장 · 해석 · 쓰임새.
import { h, speak } from './core.js';
import { noteFor } from '../shared/notes.js';
const line = ([en, ko]) => h('li', {}, h('div', {}, h('b', { lang: 'en' }, en), h('span', {}, ko)), h('button', { type: 'button', class: 'hear', 'aria-label': `${en} 듣기`, onclick: () => speak(en) }, '🔊'));
/** 설명이 없으면 null. mate: 굿모닝팝스에서 같이 배우는 문장, card: 수업 카드 주소. */
export function noteBox(en, { open = false, mate = null, card = '' } = {}) {
  const n = noteFor(en); if (!n && !mate && !card) return null;
  return h('details', { class: 'wordnote', ...(open ? { open: true } : {}) }, h('summary', {}, n ? '뜻과 응용 문장' : '같이 배우는 문장'), h('div', { class: 'wn' },
    n && [h('p', { class: 'wn-expr' }, h('b', { lang: 'en' }, n.expr), h('span', {}, n.ko)),
      h('h3', {}, '단어 뜻'), h('dl', {}, n.words.map(([w, k]) => h('div', {}, h('dt', { lang: 'en' }, w), h('dd', {}, k)))),
      h('h3', {}, '응용 문장'), h('ul', {}, n.examples.map(line)), h('p', { class: 'wn-tip' }, '💡 ' + n.tip)],
    !n && mate && h('ul', {}, line([mate.en, mate.ko])),
    !n && card && h('a', { class: 'secondary linkbutton', href: card, target: '_blank', rel: 'noopener noreferrer' }, '수업 카드에서 단어 뜻 보기')));
}
