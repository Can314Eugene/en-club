// 영어 퀘스트: 짧은 길 다섯 칸(짝 맞추기 → 듣기 → 문장 만들기 → 말하기 → 보스). 화면 없이 규칙만 담습니다.
// GMP Quest 카드의 놀이 방식을 이 모임에 맞게 옮겼습니다. 순위가 없고, 쉬었다고 줄어드는 것도 없습니다.
import { norm, shuffle, BASIC } from './game.js'; import { plain } from './train.js'; import { WORDS, FIRST } from './proof.js'; import { dateNum, addDays, monday } from './rules.js';
export const STAGES = [
  { n: 1, icon: '🧩', name: '짝 맞추기', tip: '영어와 뜻을 이어요' }, { n: 2, icon: '👂', name: '듣고 고르기', tip: '귀로 먼저 만나요' },
  { n: 3, icon: '🧱', name: '문장 만들기', tip: '필요 없는 단어가 섞여 있어요' }, { n: 4, icon: '🎙', name: '말하기', tip: '떠올려서 소리 내어 말해요' }, { n: 5, icon: '👑', name: '보스', tip: '하트 다섯 개로 끝까지', boss: true }];
export const HEARTS = 5, GOAL = 40, GAPS = [1, 3, 7, 14, 30];
export const LEVELS = [[0, '산책자'], [80, '여행자'], [200, '탐험가'], [400, '항해사'], [700, '선장'], [1100, '별지기'], [1600, '은하 여행자']];
export const BADGES = [['first', '🎯', '첫 걸음', '첫 칸 완료'], ['perfect', '💎', '한 번에 척척', '실수 없이 한 칸 완료'], ['boss', '👑', '보스 통과', '보스 한 번 통과'], ['song', '🎵', '팝송 보스', '팝송 길의 보스 통과'], ['days', '🌙', '사흘의 별', '퀘스트를 한 날 3일'], ['voice', '🎙', '내 목소리', '퀘스트에서 10문장 녹음'], ['xp300', '⚡', '300 XP', '모은 XP 300']];
export const keyOf = (en) => norm(en);

/* 길 */
export const weekNo = (date) => Math.max(0, Math.floor((dateNum(date) - dateNum(FIRST)) / 604800000));
export function wordCourse(date) {
  const w = weekNo(date), n = WORDS.length, five = [0, 1, 2, 3, 4].map((i) => WORDS[(w * 5 + i) % n]);
  return { id: `word:${addDays(FIRST, w * 7)}`, kind: 'word', title: `${w + 1}주차 단어 길`, sub: five.map((x) => x.word).join(' · '), words: five.map((x) => ({ en: x.word, ko: x.ko })), items: five.map((x) => ({ en: x.en, ko: x.exko, forms: x.forms })) };
}
export const songCourse = (s) => ({ id: `song:${s.id}`, kind: 'song', title: s.song, sub: s.artist, words: [], items: s.items.slice(0, 6).map(({ en, ko }) => ({ en, ko })), quest: s.quest || '' });
export function mineCourse(list, date) { const items = list.filter((x) => x.ko && x.en.split(/\s+/).length >= 3 && x.en.split(/\s+/).length <= 14).slice(-6).map(({ en, ko }) => ({ en, ko })); return items.length >= 4 ? { id: `mine:${monday(date)}`, kind: 'mine', title: '내 책장 길', sub: '내가 모은 문장', words: [], items } : null; }
/** 앞 칸을 마치면 다음 칸이 열립니다. 보스는 언제나 열려 있고, 통과하면 모두 열립니다. */
export const open = (done, n) => n === 1 || n === 5 || !!done?.[5] || !!done?.[n - 1] || !!done?.[n];
export const nextOf = (done) => STAGES.find((s) => !done?.[s.n] && open(done, s.n))?.n || 0;

/* 문제 */
const cut = (en) => en.replace(/[.,!?;:]+$/, '').split(/\s+/);
const others = (list, x, n, k) => shuffle([...new Map(list.filter((y) => y[k] && y[k] !== x[k]).map((y) => [y[k], y[k]])).values()]).slice(0, n);
const LESS = /^(the|and|for|that|this|with|were|you|we|are|was|his|her|its)$/;
export function decoys(x, pool, n) {
  const seen = new Set(cut(x.en).map(norm)), out = [], add = (w) => { const k = norm(w); if (k.length < 2 || seen.has(k) || out.length >= n) return; seen.add(k); out.push(w); };
  if (n > 1 && x.forms) shuffle(x.forms).slice(0, 1).forEach(add); shuffle(pool.flatMap((y) => cut(y.en))).forEach((w) => add(w.replace(/[^\w'’-]/g, ''))); return out;
}
const MAKE = {
  match: (pairs) => ({ type: 'match', pairs: shuffle(pairs), right: shuffle(pairs.map((p) => p.ko)) }),
  mean: (x, pool) => ({ type: 'choice', ask: 'ko', x, options: shuffle([x.ko, ...others(pool, x, 3, 'ko')]), answer: x.ko }),
  hear: (x, pool) => ({ type: 'choice', ask: 'hear', x, options: shuffle([x.ko, ...others(pool, x, 2, 'ko')]), answer: x.ko }),
  pick: (x, pool) => ({ type: 'choice', ask: 'en', x, options: shuffle([x.en, ...others(pool, x, 2, 'en')]), answer: x.en }),
  blank(x, pool) { const w = x.en.split(/\s+/), clean = (v) => v.replace(/[^\w'’-]/g, ''), ok = w.map((v, i) => i).filter((i) => clean(w[i]).length > 2 && !LESS.test(norm(w[i]))), key = ok.find((i) => x.forms?.includes(norm(w[i]))), i = key ?? (ok.length ? ok[Math.floor(Math.random() * ok.length)] : w.length - 1), a = clean(w[i]), at = w[i].indexOf(a); return { type: 'choice', ask: 'blank', x, before: [...w.slice(0, i), w[i].slice(0, at)].join(' '), after: [w[i].slice(at + a.length), ...w.slice(i + 1)].join(' '), options: shuffle([a, ...decoys(x, pool, 2)]), answer: a }; },
  tiles: (x, pool, n) => ({ type: 'tiles', x, words: shuffle([...cut(x.en), ...decoys(x, pool, n)]) }), listen: (x, pool, n) => ({ ...MAKE.tiles(x, pool, n), type: 'listen' }),
  write: (x) => ({ type: 'write', x }), speak: (x) => ({ type: 'speak', x }) };
const EXTRA = { starter: 1, builder: 2, challenger: 4 };
export function build(c, n, mode = 'starter', first = '') {
  const pool = [...c.items, ...BASIC], more = EXTRA[mode] || 2, S = shuffle(c.items), run = (list, kinds) => list.map((x, i) => MAKE[kinds[i % kinds.length]](x, pool, more));
  if (n === 1) { const w = shuffle(c.words); return w.length ? [MAKE.match(w), ...w.slice(0, 3).map((x) => MAKE.mean(x, [...c.words, ...WORDS.map((v) => ({ en: v.word, ko: v.ko }))]))] : [MAKE.match(S.slice(0, 4)), ...run(S.slice(-2), ['pick'])]; }
  if (n === 2) return run(S.slice(0, 5), ['hear', 'blank']); if (n === 3) return run(S.slice(0, 5), ['tiles', 'listen']);
  if (n === 4) return run([...S].sort((a, b) => (b.en === first) - (a.en === first)).slice(0, 3), ['speak']);
  const hard = mode === 'starter' ? 'listen' : 'write', kinds = ['tiles', 'listen', 'blank', hard, 'hear', 'tiles', 'speak']; return kinds.map((k, i) => { const x = S[i % S.length]; return MAKE[k === 'write' && cut(x.en).length > 9 ? 'listen' : k](x, pool, more); });
}
/** 섞어 풀기: 이미 만난 문장에서 여덟 문제 */
export const mix = (items, mode) => { const S = shuffle(items), k = ['tiles', 'hear', 'blank', 'listen', 'pick', 'tiles', 'hear', 'speak']; return k.map((t, i) => MAKE[t](S[i % S.length], [...items, ...BASIC], EXTRA[mode] || 2)); };
const far = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
/** 'ok' · 'close'(철자 하나 차이) · 'no' */
export function grade(said, en) { const a = plain(said), b = plain(en), bare = (s) => norm(s).replace(/['’]/g, ''); if (a === b || bare(said) === bare(en)) return 'ok'; if (!a) return 'no'; const x = a.split(' '), y = b.split(' '); if (x.length !== y.length) return 'no'; const off = y.filter((w, i) => w !== x[i]); return off.length === 1 && off[0].length >= 4 && far(off[0], x[y.indexOf(off[0])]) === 1 && !/s$|d$/.test(off[0] + x[y.indexOf(off[0])]) ? 'close' : 'no'; }

/* 모으기 */
export const emptyQuest = () => ({ xp: 0, dayN: 0, days: {}, done: {}, badges: {}, spoken: 0, cards: {} });
export const levelOf = (xp) => { const i = LEVELS.findLastIndex(([v]) => xp >= v), nx = LEVELS[i + 1]; return { n: i + 1, name: LEVELS[i][1], next: nx ? { name: nx[1], left: nx[0] - xp } : null, part: nx ? (xp - LEVELS[i][0]) / (nx[0] - LEVELS[i][0]) : 1 }; };
export const points = (type, first, recorded) => (type === 'speak' ? (recorded ? 8 : 4) : type === 'match' ? 5 : first ? 5 : 2);
export const bonus = (stage, wrong) => (stage === 5 ? 20 : 10) + (wrong ? 0 : 5);
export function gain(q, date, n) { const had = q.days[date] || 0, days = { ...q.days, [date]: had + n }, keep = Object.keys(days).sort().slice(-60); return { ...q, xp: q.xp + n, dayN: q.dayN + (had ? 0 : 1), days: Object.fromEntries(keep.map((k) => [k, days[k]])) }; }
/** 한 칸을 마쳤을 때. pct: 한 번에 맞힌 비율 */
export function finish(q, c, n, pct, date) { const d = { ...q.done[c.id], [n]: Math.max(q.done[c.id]?.[n] || 0, Math.max(1, Math.round(pct))) }, next = { ...q, done: { ...q.done, [c.id]: d } }, ids = Object.keys(next.done); if (ids.length > 80) delete next.done[ids[0]]; return award(next, date, { first: true, perfect: pct >= 100, boss: n === 5, song: n === 5 && c.kind === 'song' }); }
export function award(q, date, now = {}) { const hit = { ...now, days: q.dayN >= 3, voice: q.spoken >= 10, xp300: q.xp >= 300 }, badges = { ...q.badges }, fresh = []; for (const [id] of BADGES) if (hit[id] && !badges[id]) { badges[id] = date; fresh.push(id); } return { q: { ...q, badges }, fresh }; }

/* 카드: 기억하면 1 → 3 → 7 → 14 → 30일 뒤에 다시 */
export function rate(q, x, known, date) { const k = keyOf(x.en), old = q.cards[k], box = known ? Math.min(GAPS.length, (old?.box || 0) + 1) : 0, cards = { ...q.cards, [k]: { en: x.en, ko: x.ko, box, due: known ? addDays(date, GAPS[box - 1]) : date } }, ks = Object.keys(cards); if (ks.length > 500) delete cards[ks.find((v) => v !== k)]; return { ...q, cards }; }
export const missed = (q, x, date) => (x?.ko ? rate(q, x, false, date) : q);
export const dueCards = (q, date) => Object.values(q.cards).filter((c) => c.due <= date);
export const deckOf = (q, items, date) => items.filter((x) => { const c = q.cards[keyOf(x.en)]; return !c || c.due <= date; });

const int = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0)), isDay = (v) => /^20\d\d-\d\d-\d\d$/.test(v);
export function cleanQuest(v) {
  const q = emptyQuest(); if (!v || typeof v !== 'object') return q; q.xp = int(v.xp, 1e6); q.dayN = int(v.dayN, 5000); q.spoken = int(v.spoken, 1e5);
  for (const [d, n] of Object.entries(v.days || {}).slice(-60)) if (isDay(d)) q.days[d] = int(n, 1e5); for (const [id] of BADGES) if (isDay(v.badges?.[id])) q.badges[id] = v.badges[id];
  for (const [c, o] of Object.entries(v.done || {}).slice(-80)) if (/^(word|song|mine):[\w-]{1,120}$/.test(c) && o && typeof o === 'object') { q.done[c] = {}; for (const { n } of STAGES) if (o[n]) q.done[c][n] = int(o[n], 100); }
  for (const c of Object.values(v.cards || {}).slice(-500)) if (typeof c?.en === 'string' && typeof c.ko === 'string' && isDay(c.due)) q.cards[keyOf(c.en.slice(0, 160))] = { en: c.en.slice(0, 160), ko: c.ko.slice(0, 160), box: int(c.box, GAPS.length), due: c.due };
  return q;
}
/** 백업을 불러와도 줄지 않게, 더 많이 한 쪽을 남깁니다. */
export function mergeQuest(a, b) { const max = (x = {}, y = {}) => { const o = { ...x }; for (const k in y) o[k] = Math.max(o[k] || 0, y[k]); return o; }, done = { ...a.done }; for (const c in b.done) done[c] = max(done[c], b.done[c]); return { xp: Math.max(a.xp, b.xp), dayN: Math.max(a.dayN, b.dayN), spoken: Math.max(a.spoken, b.spoken), days: max(a.days, b.days), badges: { ...b.badges, ...a.badges }, done, cards: { ...b.cards, ...a.cards } }; }
