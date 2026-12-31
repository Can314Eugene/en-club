// 매일 한 걸음: 처음부터 고급까지 한 줄로 이어진 길. 겹치지 않는 문장을 차례로 만나고, 잊을 때쯤 다른 문제로 다시 만납니다. 화면 없이 규칙만 담습니다.
import { PATH } from './pathlist.js'; import { LONGER } from './longer.js'; import { WORDS, wordOf } from './proof.js'; import { norm, shuffle } from './game.js'; import { sayName } from './say.js'; import { addDays, dateNum, minFor } from './rules.js'; import { TOPICS, topicOf } from './topic.js';
export const STAGES = [
  { n: 1, name: '첫마디', does: '네 단어까지. 바로 쓰는 말' }, { n: 2, name: '짧은 문장', does: '다섯 단어. 하루를 말하기' }, { n: 3, name: '한 문장', does: '여섯 단어. 생각과 부탁' },
  { n: 4, name: '또렷한 문장', does: '일고여덟 단어. 일과 약속' }, { n: 5, name: '긴 문장', does: '아홉, 열 단어. 도전 단어와 함께' }, { n: 6, name: '이어 말하기', does: '열한 단어부터. 이유와 조건까지' }];
export const GAPS = [1, 4, 15, 60], DONE = GAPS.length, SIZES = [[3, '가볍게'], [5, '보통'], [8, '든든하게']];
export const ITEMS = PATH.map((x) => ({ ...x, k: sayName(x.en), topic: topicOf(x.en) })); const BY = new Map(ITEMS.map((x) => [x.k, x]));
export const itemOf = (k) => BY.get(k);
export const inStage = (s) => ITEMS.filter((x) => x.s === s);
export const emptyPath = () => ({ v: 1, stage: 0, size: 0, topic: '', quick: '', steps: 0, easy: 0, hard: 0, seen: {}, done: {}, now: null });
/** 레벨 테스트에서 정한 단계가 시작하는 자리입니다. 길에서 직접 고르면 그 자리를 따릅니다. */
export const stageNow = (p, level) => p.stage || Math.min(5, Math.max(1, level || 1));
export const sizeNow = (p, level) => p.size || (level <= 1 ? 3 : 5);
/** 아직 만나지 않은 문장. 고른 주제가 있으면 그 문장이 먼저 나오고, 다 배우면 나머지가 이어집니다. */
export const fresh = (p, s) => { const l = inStage(s).filter((x) => !p.seen[x.k]); return p.topic ? [...l.filter((x) => x.topic === p.topic), ...l.filter((x) => x.topic !== p.topic)] : l; };
export const left = (p, s) => fresh(p, s).length;
/** 새 문장이 남은 가장 가까운 단계. 지금 단계부터 위로, 없으면 아래로 갑니다. */
export function openStage(p, s) { for (let i = s; i <= 6; i++) if (left(p, i)) return i; for (let i = s - 1; i >= 1; i--) if (left(p, i)) return i; return 0; }
/** 때가 된 문장. 간격에 견주어 많이 늦은 것부터라서, 막 배운 문장이 뒤로 밀리지 않습니다. */
const late = (v, today) => (dateNum(today) - dateNum(v.d)) / 864e5 / GAPS[Math.min(GAPS.length - 1, v.b)];
export const duePath = (p, today) => Object.entries(p.seen).filter(([k, v]) => v.b < DONE && v.d <= today && BY.has(k)).sort((a, b) => late(b[1], today) - late(a[1], today) || a[1].b - b[1].b).map(([k]) => BY.get(k));
export const learned = (p) => Object.values(p.seen).filter((v) => v.b >= 3).length;

/* 오늘의 단어 문장: 단계가 오를수록 같은 단어로 더 길게 말합니다. */
export function wordLine(date, stage) { const w = wordOf(date), l = LONGER[WORDS.indexOf(w)]; return stage >= 5 ? { ...l.long, word: w.word } : stage >= 3 ? { ...l.mid, word: w.word } : { en: w.en, ko: w.exko, word: w.word }; }

const size = (en) => en.split(/\s+/).length;
/** 다시 만날 때마다 다른 문제. 빈칸 → 문장 만들기 → 듣기 → 우리말만 보고 말하기 */
export const reviewType = (box, en) => (box <= 0 ? 'blank' : box === 1 ? (size(en) >= 3 && size(en) <= 12 ? 'tiles' : 'other') : box === 2 ? 'hear' : 'recall');
/** 다시 볼 문장이 밀리면 새 문장을 줄입니다. 그래야 배운 것이 남고 하루가 길어지지 않습니다. */
export const newCount = (n, due) => (due > n * 5 ? 1 : due > n * 2 ? Math.ceil(n / 2) : n);
/** 하루 한 걸음: 다시 볼 문장 → 새 문장 → 소리 내어 말하기(마지막은 오늘의 단어) */
export function plan(p, { today, level = 1, mode = 'starter', mine = [] }) {
  const n = sizeNow(p, level), s = openStage(p, stageNow(p, level)), due = duePath(p, today), news = s ? fresh(p, s).slice(0, newCount(n, due.length)) : [], again = [...mine.map((x) => ({ en: x.en, ko: x.ko, t: 'recall' })), ...due.map((x) => ({ k: x.k, t: reviewType(p.seen[x.k].b, x.en) }))].slice(0, n * 2);
  const say = Math.max(3, minFor(mode)), long = (l) => [...l].sort((a, b) => b.en.length - a.en.length), old = ITEMS.filter((x) => p.seen[x.k]), at = old.length ? dateNum(today) / 864e5 % old.length : 0, pool = [...long(news), ...long(again.map((x) => (x.k ? BY.get(x.k) : x))), ...old.slice(at), ...old.slice(0, at)], talk = pool.filter((x, i) => pool.findIndex((y) => y.en === x.en) === i).slice(0, say - 1).map((x) => ({ ...(x.k ? { k: x.k } : { en: x.en, ko: x.ko }), t: 'say' }));
  return { date: today, stage: s || 6, i: 0, right: 0, first: 0, said: [], list: [...again, ...news.map((x) => ({ k: x.k, t: (s || 1) <= 2 ? 'pick' : 'type', neu: true })), ...talk, { ...wordLine(today, s || 6), t: 'say', today: true }] };
}
/** 바쁜 날: 말하기만. 인증에 필요한 세 문장(하나는 오늘의 단어)만 남깁니다. */
export const short = (now) => { const l = now.list.filter((x) => x.t === 'say'); return { ...now, quick: true, list: [...l.filter((x) => !x.today).slice(0, 2), ...l.filter((x) => x.today)] }; };
export const lineOf = (q) => (q.k ? BY.get(q.k) : q);

/* 문제 */
const clean = (w) => w.replace(/^[^\w]+|[^\w]+$/g, '');
export function blank(x, other = false) {
  const w = x.en.split(/\s+/); let b = x.b || ''; if (!b || other) { const c = w.map(clean).filter((v) => v.length > 2 && !/['’]/.test(v) && v.toLowerCase() !== b.toLowerCase()).sort((p, q) => q.length - p.length); b = c[0] || b || clean(w.at(-1)); }
  const i = x.en.search(new RegExp(`(?<![\\w'’])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`)), at = i < 0 ? x.en.indexOf(b) : i; return { before: x.en.slice(0, at), after: x.en.slice(at + b.length), answer: x.en.slice(at, at + b.length) };
}
export function options(x, n = 3) { const a = blank(x).answer, near = inStage(x.s || 1).map((y) => y.b).filter((b) => b.toLowerCase() !== a.toLowerCase() && !x.en.toLowerCase().includes(b.toLowerCase())), cap = /^[A-Z]/.test(a) && a !== 'I', fit = (b) => (cap ? b[0].toUpperCase() + b.slice(1) : b[0].toLowerCase() + b.slice(1)); return shuffle([a, ...shuffle([...new Set(near.map(fit))]).slice(0, n - 1)]); }
export const meanings = (x, n = 3) => shuffle([x.ko, ...shuffle(inStage(x.s || 1).filter((y) => y.ko !== x.ko && y.en !== x.en)).slice(0, n - 1).map((y) => y.ko)]);
const far = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
const END = /(ing|ied|ies|ed|es|s|d|e|y|ly)$/;
/** ok 맞음 · form 말은 맞고 모양(시제·복수)만 다름 · spell 철자 하나 · no */
export function check(said, answer) { const f = (s) => norm(s).replace(/['’]/g, ''), a = f(said), b = f(answer), st = (w) => w.replace(END, '').replace(/(.)\1$/, '$1'); if (!a) return 'no'; if (a === b) return 'ok'; if (st(a).length >= 2 && st(a) === st(b)) return 'form'; return b.length >= 5 && far(a, b) === 1 ? 'spell' : 'no'; }
/** 첫 글자는 언제나 보입니다. 힌트를 누르면 절반까지 보입니다. */
export const peek = (a, more = false) => { const n = more ? Math.ceil(a.length / 2) : 1; return [...a].map((c, i) => (i < n || c === ' ' ? c : '·')).join(''); };

/* 기록 */
/** 한 문제의 결과. 맞히면 1·4·15·60일로 벌어지고 네 번 떠올리면 졸업합니다. 틀리면 한 칸 내려와 내일 다시 만납니다. known: 새 문장을 힌트 없이 직접 썼으면 한 칸 건너뜁니다. */
export function mark(p, k, ok, today, known = false) { const v = p.seen[k], b = ok ? Math.min(DONE, v ? v.b + 1 : known ? 1 : 0) : Math.max(0, (v?.b ?? 0) - 1); return { ...p, seen: { ...p.seen, [k]: { b, d: addDays(today, ok ? GAPS[Math.min(DONE - 1, b)] : 1), f: v?.f || today } } }; }
/** 한 걸음을 마쳤을 때. 쉬움·어려움이 두 번 이어지면 단계를 권합니다. */
export function finish(p, now, today) {
  const rate = now.first ? now.right / now.first : 1, done = { ...p.done, [today]: (p.done[today] || 0) + 1 }, keep = Object.keys(done).sort().slice(-400), s = stageNow(p, now.stage), end = !left(p, now.stage);
  return { ...p, steps: p.steps + 1, easy: !now.first ? p.easy : rate === 1 ? p.easy + 1 : 0, hard: !now.first ? p.hard : rate < 0.4 ? p.hard + 1 : 0, quick: !now.quick ? '' : p.done[today] ? p.quick : today, done: Object.fromEntries(keep.map((d) => [d, done[d]])), now: null, stage: end && now.stage >= s ? Math.min(6, now.stage + 1) : p.stage };
}
export const advice = (p, s) => (p.easy >= 2 && s < 6 ? 1 : p.hard >= 2 && s > 1 ? -1 : 0);
export const move = (p, s) => ({ ...p, stage: Math.min(6, Math.max(1, s)), easy: 0, hard: 0, now: null });

const int = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0)), day = (v) => /^20\d\d-\d\d-\d\d$/.test(v);
export function cleanPath(v) { const p = emptyPath(); if (!v || typeof v !== 'object') return p; p.stage = int(v.stage, 6); p.size = SIZES.some(([n]) => n === v.size) ? v.size : 0; p.topic = TOPICS.some(([t]) => t === v.topic) ? v.topic : ''; p.steps = int(v.steps, 1e5); for (const [k, x] of Object.entries(v.seen || {})) if (BY.has(k) && x && day(x.d) && day(x.f)) p.seen[k] = { b: int(x.b, DONE), d: x.d, f: x.f }; for (const [d, n] of Object.entries(v.done || {}).slice(-400)) if (day(d)) p.done[d] = int(n, 99); return p; }
/** 백업을 불러와도 줄지 않게 더 많이 한 쪽을 남깁니다. */
export function mergePath(a, b) { const seen = { ...b.seen }; for (const k in a.seen) if (!seen[k] || a.seen[k].b >= seen[k].b) seen[k] = a.seen[k]; const done = { ...b.done }; for (const d in a.done) done[d] = Math.max(done[d] || 0, a.done[d]); return { ...a, stage: Math.max(a.stage, b.stage), size: a.size || b.size, topic: a.topic || b.topic || '', steps: Math.max(a.steps, b.steps), seen, done }; }
