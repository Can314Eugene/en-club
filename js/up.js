import { LOCAL, $, h, fillEl, S, btn, toast, speak, api, formatDay, sheet, field, closeSheet, refresh } from './core.js';
import { UP_WEEKS, upWeekOf, sceneDate, UP_CATEGORY } from '../shared/rules.js';
import { scramble } from '../shared/coach.js';
import { UP_LINES, ROLEPLAY } from '../shared/content.js';
let week = 0, q = 0, role = 0, go;
export const setGo = (f) => { go = f; };
export function renderUp() {
  week ||= upWeekOf(S.today); const sel = $('upWeek'); fillEl(sel, Array.from({ length: UP_WEEKS }, (_, i) => h('option', { value: i + 1, selected: i + 1 === week }, `${i + 1}주차`))); sel.onchange = () => { week = +sel.value; renderUp(); };
  $('upCount').textContent = `${S.up.size} / 30 장면`; $('upBar').style.width = (S.up.size / 30) * 100 + '%';
  fillEl($('sceneGrid'), [week * 2 - 1, week * 2].map((n) => { const s = S.data.scenes[n], done = S.up.has(n); return h('div', { class: 'scene' + (done ? ' ok' : '') }, h('span', { class: 'muted' }, formatDay(sceneDate(n))), h('b', {}, `Scene ${String(n).padStart(2, '0')}`),
    s?.expression ? h('div', { class: 'scene-note' }, h('p', { lang: 'en' }, h('strong', {}, s.expression), ' ', h('button', { type: 'button', class: 'hear', 'aria-label': '듣기', onclick: () => speak(s.expression) }, '🔊')), s.meaning && h('p', {}, s.meaning), s.question && h('p', { lang: 'en' }, '💬 ' + s.question)) : h('p', {}, '교재에서 이 장면을 듣고 따라 말해 보세요.'),
    h('div', { class: 'actions tight' }, btn(done ? '✓ 연습했어요' : '연습했어요', async () => { await api('PUT', '/up/' + n, { done: !done }); done ? S.up.delete(n) : S.up.add(n); renderUp(); }, done ? 'secondary' : 'primary'), btn('내 문장 쓰기', () => go('learn', { category: UP_CATEGORY, topic: `UP Scene ${n}` })), S.me.role === 'admin' && btn('질문 등록', () => edit(n, s), 'linkbtn'))); }));
  fillEl($('upLines'), UP_LINES.map(([en, ko]) => h('div', { class: 'expression' }, h('b', { lang: 'en' }, en), h('span', {}, ko, h('span', { class: 'actions tight' }, btn('천천히', () => speak(en, 0.6), 'quiet small'), btn('듣기', () => speak(en), 'quiet small')))))); quest(); play();
}
function edit(n, s = {}) { const a = h('input', { maxlength: 160, value: s.expression || '' }), b = h('input', { maxlength: 160, value: s.meaning || '' }), c = h('input', { maxlength: 200, value: s.question || '' }); sheet(`Scene ${n} 질문 등록`, h('p', { class: 'muted' }, '직접 만든 표현과 질문만 적어 주세요. 영화 대사나 교재 본문은 옮기지 않아요.'), field('자작 표현', a), field('뜻', b), field('대화 질문', c), btn('저장', async () => { await api('PUT', '/admin/scenes/' + n, { expression: a.value, meaning: b.value, question: c.value }); closeSheet(); await refresh(); renderUp(); toast('저장했어요.'); }, 'primary')); }
let chosen = [];
function quest() {
  const [en, ko] = UP_LINES[q % UP_LINES.length], words = scramble(en), text = chosen.map((i) => words[i]).join(' '), full = chosen.length === words.length;
  fillEl($('quest'), h('p', {}, `“${ko}”를 영어로 만들어 보세요.`), h('p', { class: 'answer', 'aria-live': 'polite' }, text || '단어를 순서대로 눌러 주세요.'), h('div', { class: 'tokens' }, words.map((w, i) => h('button', { type: 'button', class: 'token', disabled: chosen.includes(i), onclick: () => { chosen.push(i); if (chosen.length === words.length && chosen.map((x) => words[x]).join(' ') === en) speak(en); quest(); } }, w))),
    h('p', { class: 'feedback' + (full && text !== en ? ' error' : ''), 'aria-live': 'polite' }, full ? (text === en ? '맞았어요!' : '순서가 조금 달라요.') : ''), h('div', { class: 'actions' }, btn('다시', () => { chosen = []; quest(); }), btn('다음 문장', () => { q++; chosen = []; quest(); }, 'primary')));
}
function play() { const [t, ...ls] = ROLEPLAY[role % ROLEPLAY.length]; fillEl($('roleplay'), h('h3', {}, t), ls.map((l) => h('p', { class: 'roleline', lang: 'en' }, l.replace('___', '(내 대답을 말해 보세요)'))), h('div', { class: 'actions' }, btn('듣기', () => speak(ls.filter((l) => !l.includes('___')).map((l) => l.slice(3)).join(' '))), btn('다른 상황', () => { role++; play(); }), !LOCAL && btn('클럽하우스에서 같이 하기', () => go('world', { room: 'up' }), 'primary'))); }
