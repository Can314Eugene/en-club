// 내 영어 책장: 담은 곳마다 한 권. 문장이 늘수록 책등이 두꺼워집니다.
import { $, h, fillEl, btn, toast } from './core.js';
import { CATS, GROUPS, LIB, shelf, search, stage } from '../shared/stars.js';
import { stars, starOf, collect } from './sky.js';
import { starRow } from './starcard.js';
let go = () => {}, open = '', q = '', cat = '', many = 40; export const setGo = (f) => { go = f; };
const TONES = 5, hash = (s) => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7);
export function renderShelf(p = {}) {
  if (p.book !== undefined) { open = p.book; q = ''; cat = ''; many = 40; } const list = stars(), books = shelf(list), st = stage(list.length); if (open && open !== 'lib' && !books.some((b) => b.key === open)) open = '';
  const spine = (b) => { const e = h('button', { type: 'button', class: `spine tone${hash(b.key) % TONES}`, 'aria-pressed': String(open === b.key), 'aria-label': `${b.title} ${b.items.length}문장`, onclick: () => { open = open === b.key ? '' : b.key; q = ''; many = 40; renderShelf(); } }, h('span', { class: 'spine-t' }, b.title), h('span', { class: 'spine-n' }, String(b.items.length))); e.style.width = `${Math.round(46 + Math.min(54, Math.sqrt(b.items.length) * 6))}px`; e.style.height = `${168 + (hash(b.title) % 5) * 10}px`; return e; };
  const libBook = { key: 'lib', title: '기본 표현', items: LIB };
  const box = h('div', { id: 'shelfList' }), find = h('input', { type: 'search', maxlength: 60, value: q, placeholder: '영어, 해석, 책 이름으로 찾기', 'aria-label': '문장 찾기', oninput: (e) => { q = e.target.value; many = 40; draw(); } });
  const cats = h('div', { class: 'catchips', role: 'group', 'aria-label': '분류' }, [['', { name: '전체' }], ...Object.entries(CATS)].map(([k, c]) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(cat === k), onclick: (e) => { cat = k; many = 40; [...e.currentTarget.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw(); } }, c.name)));
  const draw = () => {
    if (open === 'lib') { const have = new Set(LIB.filter((x) => starOf(x.en)).map((x) => x.id)), hit = q.trim() || cat ? search(LIB, q).filter((x) => !cat || x.cat === cat) : null; const add = (x) => (have.has(x.id) ? h('span', { class: 'pill' }, '담음') : h('button', { type: 'button', class: 'quiet small', 'aria-label': `${x.en} 담기`, onclick: () => { const r = collect({ en: x.en, ko: x.ko, cat: x.cat, src: '기본 표현' }); if (r) { toast('새 별이 떴어요.'); renderShelf(); } } }, '담기'));
      return fillEl(box, h('p', { class: 'muted' }, `뜻이 가까운 말끼리 묶은 기본 표현 ${LIB.length}개예요. 마음에 드는 것만 담으세요.`), hit ? (hit.length ? h('ul', { class: 'starlist' }, hit.slice(0, 60).map((x) => starRow(x, add(x)))) : h('p', { class: 'empty' }, '찾는 표현이 없어요.')) : GROUPS.map((g) => { const xs = LIB.filter((x) => x.g === g.id), n = xs.filter((x) => have.has(x.id)).length; return h('details', { class: 'libgroup' }, h('summary', {}, h('b', {}, g.name), h('small', {}, `${CATS[g.cat].name}${n ? ` · ${n}개 담음` : ''}`)), h('ul', { class: 'starlist' }, xs.map((x) => starRow(x, add(x))))); })); }
    const book = books.find((b) => b.key === open), all = search(book ? book.items : list, q).filter((x) => !cat || x.cat === cat).sort((a, b) => b.fav - a.fav || b.id - a.id);
    fillEl(box, h('h2', {}, book ? book.title : '모은 문장'), all.length ? h('ul', { class: 'starlist' }, all.slice(0, many).map((x) => starRow(x))) : h('p', { class: 'empty' }, list.length ? '찾는 문장이 없어요.' : '아직 담은 문장이 없어요. 오늘 마음에 든 한 문장이면 충분해요.'), all.length > many && btn(`더 보기 (${all.length - many})`, () => { many += 60; draw(); }));
  };
  fillEl($('shelfBody'), h('div', { class: 'shelfwrap' }, h('div', { class: 'shelfrow' }, books.map(spine), spine(libBook)), h('div', { class: 'shelfboard', 'aria-hidden': 'true' })), h('div', { class: 'rowhead shelfhead' }, h('p', { class: 'muted' }, list.length ? `별 ${list.length}개 · ${st.name}` : '첫 문장을 담으면 책이 한 권 생겨요.'), btn('＋ 새로운 표현 담기', () => go('capture'), 'primary')), h('article', { class: 'panel' }, (open === 'lib' || list.length > 5) && [find, cats], box)); draw();
}
