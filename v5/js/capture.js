// 표현 담기: 붙여넣기 · 영상 링크 · 사진 글자 · 하고 싶은 말. 분석은 기기 안에서 하고, 모르는 것은 모른다고 둡니다.
import { $, h, fillEl, S, btn, toast, speak, copy, field } from './core.js';
import { CATS, SOURCES, LIB, guess, explain, findKo, parseLines, links, goodUrl, askEnglish, askNote, stage } from '../shared/stars.js';
import { stars, starOf, collect, shine } from './sky.js';
import { openStar, starRow } from './starcard.js';
import { sayBox, quiet } from './voices.js';
let go = () => {}, way = 'paste', f = null; export const setGo = (x) => { go = x; }; export const leave = () => quiet();
const WAYS = [['paste', '✍️', '문장 적기'], ['video', '▶️', '영상 링크'], ['photo', '📷', '사진 글자'], ['ko', '💬', '하고 싶은 말']];
const blank = () => ({ raw: '', ko: '', src: '', title: '', url: '', cat: '', want: '' });
export function openCapture(p = {}) { f = { ...blank(), ...p }; if (p.want) way = 'ko'; draw(); }
function draw() {
  quiet(); f ||= blank(); const tabs = h('div', { class: 'ways', role: 'group', 'aria-label': '담는 방법' }, WAYS.map(([k, i, n]) => h('button', { type: 'button', 'aria-pressed': String(way === k), onclick: () => { way = k; draw(); } }, h('span', { 'aria-hidden': 'true' }, i), n)));
  fillEl($('captureBody'), tabs, h('article', { class: 'panel' }, way === 'ko' ? wantForm() : enForm()));
}
/** 우리말로 찾기 */
function wantForm() {
  const out = h('div', { 'aria-live': 'polite' }), inp = h('input', { maxlength: 120, value: f.want, placeholder: '예: 길을 잃은 것 같아요', 'aria-label': '영어로 하고 싶은 말', oninput: (e) => { f.want = e.target.value; find(); } });
  const find = () => { const q = f.want.trim(); if (q.length < 2) return fillEl(out); const own = findKo(q, stars(), 3), lib = findKo(q, LIB, 5).filter((x) => !own.some((y) => y.en === x.en)); fillEl(out, own.length + lib.length > 0 && [h('h3', {}, '이렇게 말할 수 있어요'), h('ul', { class: 'starlist' }, [...own, ...lib].map((x) => starRow(x)))], !(own.length + lib.length) && h('p', { class: 'muted' }, '기본 표현에는 꼭 맞는 말이 없어요.'), h('div', { class: 'note' }, h('p', {}, '더 알맞은 영어가 필요하면 쓰시는 AI에 물어보고, 답을 ‘문장 적기’에 붙여 넣으세요.'), h('div', { class: 'actions' }, btn('AI에게 물어볼 글 복사', () => copy(askEnglish(q), '복사했어요. 쓰시는 AI에 붙여 넣어 주세요.')), btn('답 붙여넣기', () => { way = 'paste'; f = { ...blank(), ko: q, src: '하고 싶던 말' }; draw(); $('capEn')?.focus(); })))); };
  setTimeout(find); return [field('영어로 하고 싶은 말을 우리말로 적어 주세요', inp), out];
}
function enForm() {
  const video = way === 'video', photo = way === 'photo'; if (!f.src) f.src = video ? '유튜브' : ''; const view = h('div', { class: 'capview', 'aria-live': 'polite' }), save = h('button', { type: 'button', class: 'primary big', onclick: () => store() });
  const area = h('textarea', { id: 'capEn', rows: 3, maxlength: 4000, lang: 'en', value: f.raw, autocapitalize: 'sentences', placeholder: 'I was just about to call you.', oninput: (e) => { f.raw = e.target.value; look(); } }), ko = h('input', { maxlength: 160, value: f.ko, placeholder: '비워 두어도 돼요', oninput: (e) => { f.ko = e.target.value; } }), koBox = field('우리말 뜻', ko);
  const paste = btn('붙여넣기', async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { return toast('칸을 길게 눌러 붙여 넣어 주세요.'); } if (!t.trim()) return toast('복사한 글이 없어요.'); f.raw = [f.raw.trim(), t.trim()].filter(Boolean).join('\n').slice(0, 4000); area.value = f.raw; look(); }, 'quiet small');
  const srcs = h('div', { class: 'catchips', role: 'group', 'aria-label': '담은 곳' }, SOURCES.slice(0, 8).map((s) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(f.src === s), onclick: (e) => { f.src = f.src === s ? '' : s; [...srcs.children].forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === f.src))); } }, s)));
  const title = h('input', { maxlength: 40, value: f.title, placeholder: '예: 자주 보는 채널 이름', oninput: (e) => { f.title = e.target.value; } }), url = h('input', { type: 'url', inputmode: 'url', maxlength: 300, value: f.url, placeholder: 'https://', oninput: (e) => { f.url = e.target.value; } });
  const look = () => {
    const got = parseLines(f.raw), one = got.length === 1 ? got[0] : null; koBox.classList.toggle('hidden', got.length > 1); save.disabled = !got.length; save.textContent = got.length > 1 ? `문장 ${got.length}개 담기` : '이 문장 담기'; if (!got.length) return fillEl(view);
    if (!one) return fillEl(view, h('ul', { class: 'capmany' }, got.map((x) => h('li', {}, h('b', { lang: 'en' }, x.en), h('small', {}, starOf(x.en) ? '이미 담은 문장이에요' : x.ko || guess(x.en).ko || '')))));
    const g = guess(one.en, one.ko || f.ko), e = explain(one.en), c = f.cat || g.cat, near = links({ en: one.en, ko: one.ko || f.ko, g: g.g }, [...stars(), ...LIB], 3); if (!ko.value && (one.ko || g.ko)) { ko.value = f.ko = one.ko || g.ko; }
    fillEl(view, starOf(one.en) && h('p', { class: 'note' }, '이미 내 우주에 있는 문장이에요.'), h('div', { class: 'capline' }, btn('🔊 듣기', () => speak(one.en), 'quiet small'), btn('천천히', () => speak(one.en, 0.6), 'quiet small')),
      h('dl', { class: 'capfacts' }, e.pattern && h('div', {}, h('dt', {}, '핵심 틀'), h('dd', {}, h('b', { lang: 'en' }, e.pattern.pat), ' ' + e.pattern.ko)), e.feel && h('div', {}, h('dt', {}, '느낌'), h('dd', {}, e.feel)), near.length > 0 && h('div', {}, h('dt', {}, '가까운 말'), h('dd', { lang: 'en' }, near.map((o) => o.x.en).join(' / ')))),
      h('p', { class: 'flabel' }, '분류'), h('div', { class: 'catchips', role: 'group', 'aria-label': '분류' }, Object.entries(CATS).map(([k, v]) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(c === k), onclick: () => { f.cat = k; look(); } }, v.name))), !e.pattern && !e.feel && btn('뜻과 쓰임을 AI에게 물어볼 글 복사', () => copy(askNote(one.en), '복사했어요. 쓰시는 AI에 붙여 넣어 주세요.'), 'linkbtn'));
  };
  const store = () => {
    const got = parseLines(f.raw); if (!got.length) return toast('영어 문장을 적어 주세요.'); if (f.url.trim() && !goodUrl(f.url)) return toast('링크는 https:// 로 시작하는 주소만 담을 수 있어요.'); const out = []; let dup = 0;
    for (const x of got) { const r = collect({ en: x.en, ko: x.ko || (got.length === 1 ? f.ko : ''), cat: f.cat || undefined, src: f.src || '하고 싶던 말', title: f.title, url: f.url }); if (!r) break; r.dup ? dup++ : out.push(r.star); }
    if (!out.length) return dup ? toast('이미 담은 문장이에요.') : undefined; const keep = { src: f.src, title: f.title, url: f.url }; f = blank(); done(out, dup, keep);
  };
  setTimeout(look);
  return [photo && h('ol', { class: 'simple howto' }, h('li', {}, '사진이나 화면 캡처를 휴대폰의 사진 앱에서 열어요.'), h('li', {}, '글자를 길게 눌러 고르고 복사해요. (아이폰: 텍스트 선택, 갤럭시: 텍스트 추출)'), h('li', {}, '아래에 붙여 넣어요. 사진은 이 앱으로 오지 않아요.')),
    video && field('영상 주소', url, '나중에 원본을 다시 열 수 있어요'), h('div', { class: 'rowhead' }, h('label', { for: 'capEn' }, video ? '영상에서 마음에 든 문장' : '영어 문장'), paste), area, h('p', { class: 'fieldhint' }, '여러 문장은 한 줄에 하나씩 적어 주세요. 자판의 🎤로 말해서 넣어도 돼요.'), koBox, view,
    h('details', { class: 'capmore' }, h('summary', {}, '어디에서 만났나요? (선택)'), srcs, field('작품이나 책 이름', title), !video && field('링크', url)), save];
}
function done(list, dup, keep) {
  const x = list[0], n = stars().length, st = stage(n); scrollTo({ top: 0, behavior: 'instant' });
  fillEl($('captureBody'), h('article', { class: 'panel newstar' }, h('div', { class: 'bornstar', 'aria-hidden': 'true' }), h('p', { class: 'breath-kick' }, list.length > 1 ? `별 ${list.length}개가 떴어요` : '새 별이 떴어요'), list.length > 1 ? h('ul', { class: 'starlist' }, list.map((s) => starRow(s))) : [h('p', { class: 'star-en', lang: 'en' }, x.en), h('p', { class: 'star-ko' }, x.ko), sayBox(x.en, { past: false, onSaid: () => shine(x.en, 'said') })], dup > 0 && h('p', { class: 'muted' }, `${dup}문장은 이미 있어서 그대로 두었어요.`),
    h('p', { class: 'muted' }, `내 별 ${n}개 · ${st.name}${st.next ? ` · ${st.next.name}까지 ${st.next.left}개` : ''}`), h('div', { class: 'actions center' }, btn('내 우주에서 보기', () => go('universe', { star: x.id }), 'primary'), btn('별자리 보기', () => openStar(x.en)), btn('하나 더 담기', () => { f = { ...blank(), ...keep }; draw(); }))));
}
