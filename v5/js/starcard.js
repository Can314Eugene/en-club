// 별 하나 들여다보기: 뜻 · 느낌 · 핵심 틀 · 별자리 · 내 목소리.
import { h, fillEl, S, btn, toast, speak, copy, sheet, closeSheet, field, formatDay } from './core.js';
import { CATS, GLOW, SOURCES, LIB, glow, explain, links, inLib, askNote } from '../shared/stars.js';

import { stars, starOf, byId, collect, change, drop, shine } from './sky.js';
import { sayBox, quiet, dropVoices } from './voices.js';
let go = () => {}, after = () => {}; export const setGo = (f) => { go = f; }; export const onChange = (f) => { after = f; };
const NS = 'http://www.w3.org/2000/svg', svg = (t, a, text) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (text) e.textContent = text; return e; };
const hear = (en) => h('button', { type: 'button', class: 'hear', 'aria-label': `${en} 듣기`, onclick: () => speak(en) }, '🔊');
export const dot = (cat) => { const e = h('i', { class: 'catdot', 'aria-hidden': 'true' }); e.style.background = CATS[cat]?.color || '#fff'; return e; };
const cut = (s, n = 24) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
/** 가운데 문장과 이어진 별들. 그림은 장식이고, 같은 내용이 아래 목록에 있습니다. */
function picture(x, near) {
  const s = svg('svg', { viewBox: '0 0 340 236', class: 'constel', 'aria-hidden': 'true' }), n = near.length, at = near.map((_, i) => { const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI * 2; return [170 + Math.cos(a) * 104, 112 + Math.sin(a) * 78]; });
  at.forEach(([a, b]) => s.append(svg('line', { x1: 170, y1: 112, x2: a, y2: b, class: 'cline' })));
  const star = (cx, cy, r, color, label, mine) => { s.append(svg('circle', { cx, cy, r: r * 2.6, fill: color, opacity: mine ? 0.2 : 0.08 }), svg('circle', { cx, cy, r, fill: color, opacity: mine ? 1 : 0.6 })); s.append(svg('text', { x: Math.min(278, Math.max(62, cx)), y: cy + r + 14, 'text-anchor': 'middle', class: 'clabel' }, label)); };
  near.forEach((o, i) => star(...at[i], 4, CATS[o.x.cat].color, cut(o.x.en, 21), !!starOf(o.x.en))); star(170, 112, 7, CATS[x.cat].color, cut(x.en, 30), true); return s;
}
/** en: 문장. 아직 담지 않은 기본 표현도 볼 수 있습니다. */
export function openStar(en) {
  quiet(); const mine = starOf(en), x = mine || inLib(en); if (!x) return; const e = explain(x.en), own = stars(), near = links(x, [...own, ...LIB.filter((l) => !starOf(l.en))]);
  const keep = (o) => { const r = collect({ en: o.en, ko: o.ko, cat: o.cat, src: '기본 표현' }); if (r) { toast(r.dup ? '이미 담은 문장이에요.' : '새 별이 떴어요.'); after(); } return r; };
  sheet(mine ? CATS[x.cat].name : '기본 표현', h('div', { class: 'starcard' },
    h('p', { class: 'star-en', lang: 'en' }, x.en), h('p', { class: 'star-ko' }, x.ko || '해석을 아직 적지 않았어요.'), h('p', { class: 'muted small-text starmeta' }, dot(x.cat), mine ? [GLOW[glow(x)], x.src, x.title && x.title !== x.src && x.title, `${formatDay(x.from)}에 담음`].filter(Boolean).join(' · ') : '아직 내 우주에 없는 별이에요.'),
    h('div', { class: 'actions' }, btn('🔊 듣기', () => speak(x.en), 'primary'), btn('천천히', () => speak(x.en, 0.6)), !mine && btn('＋ 별로 담기', () => { if (keep(x)) openStar(x.en); }, 'secondary')),
    mine && sayBox(x.en, { onSaid: () => { shine(x.en, 'said'); after(); } }),
    (e.feel || e.tip) && h('p', { class: 'note' }, h('b', {}, '느낌 '), e.feel || e.tip),
    e.pattern && h('section', {}, h('h3', {}, '핵심 틀'), h('p', { class: 'wn-expr' }, h('b', { lang: 'en' }, e.pattern.pat), h('span', {}, e.pattern.ko)), h('ul', { class: 'eglist' }, e.pattern.examples.map(([a, b]) => h('li', {}, h('div', {}, h('b', { lang: 'en' }, a), h('span', {}, b)), hear(a))))),
    e.words.length > 0 && h('section', {}, h('h3', {}, '단어 뜻'), h('p', { class: 'wordline' }, e.words.map(([w, k]) => h('span', {}, h('b', { lang: 'en' }, w), ' ' + k)))),
    near.length > 0 && h('section', {}, h('h3', {}, '이 문장의 별자리'), picture(x, near), h('ul', { class: 'nearlist' }, near.map((o) => { const has = !!starOf(o.x.en), l = inLib(o.x.en); return h('li', { class: has ? 'has' : '' }, h('button', { type: 'button', class: 'nearopen', onclick: () => openStar(o.x.en) }, dot(o.x.cat), h('span', {}, h('b', { lang: 'en' }, o.x.en), h('small', {}, [o.x.ko, l?.feel].filter(Boolean).join(' · ')))), h('span', { class: 'pill' }, o.why), !has && h('button', { type: 'button', class: 'quiet small', 'aria-label': `${o.x.en} 담기`, onclick: (ev) => { if (keep(o.x)) { const b = ev.currentTarget; b.disabled = true; b.textContent = '✓'; } } }, '담기')); }))),
    x.memo && h('p', { class: 'note' }, x.memo), x.url && h('p', {}, h('a', { class: 'secondary linkbutton', href: x.url, target: '_blank', rel: 'noopener noreferrer' }, '원본 열기')),
    mine && [h('div', { class: 'actions' }, btn(x.real ? `실제로 ${x.real}번 썼어요 · 한 번 더` : '실제로 써 봤어요', () => { shine(x.en, 'real'); after(); toast('이 별이 특별한 빛을 얻었어요.'); openStar(x.en); }, 'secondary gold'), btn(x.fav ? '★ 좋아하는 문장' : '☆ 좋아하는 문장', () => { change(x.id, { fav: !x.fav }); after(); openStar(x.en); })), h('div', { class: 'breath-more' }, btn('AI에게 물어볼 글 복사', () => copy(askNote(x.en), '복사했어요. 쓰시는 AI에 붙여 넣어 주세요.'), 'linkbtn'), btn('고치기', () => editSheet(x.id), 'linkbtn'), btn('별 지우기', () => dropSheet(x.id), 'linkbtn'))]));
}
function editSheet(id) {
  const x = byId(id), ko = h('input', { maxlength: 160, value: x.ko }), title = h('input', { maxlength: 40, value: x.title }), memo = h('textarea', { rows: 3, maxlength: 600, value: x.memo }), cat = h('select', {}, Object.entries(CATS).map(([k, c]) => h('option', { value: k, selected: k === x.cat }, c.name))), src = h('select', {}, SOURCES.map((s) => h('option', { value: s, selected: s === x.src }, s)));
  sheet('별 고치기', h('p', { class: 'star-en', lang: 'en' }, x.en), field('해석', ko), h('div', { class: 'formrow' }, field('분류', cat), field('담은 곳', src)), field('작품이나 책 이름', title), field('메모', memo), h('div', { class: 'actions' }, btn('저장', () => { change(id, { ko: ko.value.trim(), cat: cat.value, src: src.value, title: title.value.trim(), memo: memo.value.trim() }); after(); openStar(x.en); }, 'primary'), btn('그만두기', () => openStar(x.en))));
}
function dropSheet(id) { const x = byId(id); sheet('이 별을 지울까요?', h('p', { class: 'star-en', lang: 'en' }, x.en), h('p', {}, '내 우주와 책장에서 사라지고, 이 문장의 녹음도 지워져요. 모임 기록은 그대로 남아요.'), h('div', { class: 'actions' }, btn('지우기', async () => { drop(id); await dropVoices(x.en); after(); closeSheet(); toast('별을 지웠어요.'); }, 'primary danger'), btn('그만두기', () => openStar(x.en)))); }
/** 목록 한 줄 */
export const starRow = (x, extra) => h('li', { class: 'starrow' }, h('button', { type: 'button', class: 'nearopen', onclick: () => openStar(x.en) }, dot(x.cat), h('span', {}, h('b', { lang: 'en' }, x.en), h('small', {}, x.ko || '해석 없음'))), x.fav && h('span', { class: 'favmark', 'aria-label': '좋아하는 문장' }, '★'), hear(x.en), extra);

