// 모은 문장(별)의 규칙: 분류, 잇기, 책장, 우주의 자리, 산책 길. 모두 이 기기 안에서 계산하고 밖으로 보내지 않습니다.
import { plain as rawPlain, compare, findIn, pickDue } from './train.js';
import { LIB, GROUPS, PATTERNS } from './library.js';
import { isDate } from './rules.js';
import { noteFor } from './notes.js';
export { LIB, GROUPS };
export const CATS = { daily: { name: '일상 회화', color: '#7fb2ff' }, travel: { name: '여행 영어', color: '#ffd76a' }, biz: { name: '비즈니스', color: '#74dba4' }, feel: { name: '감정 표현', color: '#c79bff' }, idiom: { name: '관용구·구동사', color: '#ffae6b' }, slang: { name: '구어체', color: '#ff8d8d' }, mine: { name: '내가 만든 문장', color: '#f4f6ff' } };
export const SOURCES = ['유튜브', '영화·드라마', '팟캐스트', '책', '강연', '뉴스', '실제 대화', '하고 싶던 말', '기본 표현', 'EN Club'];
export const MAX = 3000;
// 별이 많아도 카드가 바로 열리도록 문장마다 한 번만 계산합니다.
const memo = (fn) => { const m = new Map(); return (s) => { const k = String(s ?? ''); if (!m.has(k)) { if (m.size > 9000) m.clear(); m.set(k, fn(k)); } return m.get(k); }; };
const plain = memo(rawPlain);
export const keyOf = plain;
const STOP = new Set('a an the i you he she it we they me him her us them my your his its our their this that these those is am are was were be been do does did not to of in on at for with and or but so if as by from have has had will would can could should may just very really too some any what how who when where why there here up out about go get let no yes please'.split(' '));
const words = memo((s) => plain(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w)));
const grams = (s) => { const t = String(s || '').replace(/[^가-힣]/g, ''), o = new Set(); for (let i = 0; i < t.length - 1; i++) o.add(t.slice(i, i + 2)); return o; };
const ENDS = /(요|습니다|세요|어요|아요|예요|이에요|해요)$/;
const koKey = memo((s) => grams(s.replace(/[.?!\s]+$/, '').replace(ENDS, '')));
const near = (a, b) => { const x = koKey(a), y = koKey(b); if (!x.size || !y.size) return 0; let n = 0; for (const g of x) if (y.has(g)) n++; return (2 * n) / (x.size + y.size); };
const BIZ = /\b(invoice|client|customer|contract|project|budget|deadline|meeting|office|company|business|proposal|sales|report|team|boss)\b/i, TRIP = /\b(airport|flight|hotel|ticket|passport|gate|luggage|trip|travel|tour|train|taxi|subway|menu)\b/i;
export const groupOf = (id) => GROUPS.find((g) => g.id === id);
export const patternOf = memo((en) => { const t = plain(en), p = PATTERNS.find(([re]) => re.test(t)); return p ? { pat: p[1], ko: p[2], examples: p[3] } : null; });
const LIBKEY = new Map(LIB.map((x) => [plain(x.en), x]));
export const inLib = (en) => LIBKEY.get(plain(en));
/** 새 문장이 어느 묶음에 가까운지. 확실하지 않으면 비워 둡니다. */
export function guess(en, ko = '') {
  const same = inLib(en); if (same) return { g: same.g, cat: same.cat, ko: same.ko };
  let best = null, top = 0; for (const x of LIB) { const c = compare(en, x.en).ratio, s = Math.max(c >= 0.7 ? c : 0, ko ? near(ko, x.ko) * 0.95 : 0); if (s > top) { top = s; best = x; } }
  if (top >= 0.6) return { g: best.g, cat: best.cat };
  const w = new Set(words(en)); let hit = null, n = 0; for (const g of GROUPS) { const c = g.rows.reduce((a, [e]) => a + words(e).filter((x) => w.has(x)).length, 0); if (c > n) { n = c; hit = g; } } return { g: '', cat: n >= 2 ? hit.cat : BIZ.test(en) ? 'biz' : TRIP.test(en) ? 'travel' : 'daily' };
}
/** 문장 설명: 묶음의 느낌, 핵심 틀, 단어 뜻 */
export function explain(en) { const l = inLib(en), n = noteFor(en), p = patternOf(en); return { feel: l?.feel || '', group: l ? groupOf(l.g).name : '', pattern: n ? { pat: n.expr, ko: n.ko, examples: n.examples } : p, words: n?.words || [], tip: n?.tip || '' }; }
/** 가까운 문장과 그 까닭 */
export function links(x, pool, max = 6) {
  const p = patternOf(x.en)?.pat, w = new Set(words(x.en)), next = x.g && groupOf(x.g)?.next, me = plain(x.en), out = [];
  for (const y of pool) { if (plain(y.en) === me) continue; let s = 0, why = ''; const put = (v, t) => { if (v > s) { why = t; } s = Math.max(s, v) + Math.min(s, v) * 0.2; };
    if (x.g && y.g === x.g) put(6, '비슷한 말'); if (next && y.g === next) put(3, '이어서 쓰는 말'); const shared = words(y.en).filter((v) => w.has(v)); if (shared.length) put(1.6 + shared.length, '같은 낱말'); if (p && !/^(I'm|It's|That's|I have|I'll) ~/.test(p) && patternOf(y.en)?.pat === p) put(3.6, '같은 틀'); const k = near(x.ko, y.ko); if (k > 0.45) put(5 * k, '뜻이 가까운 말');
    if (s >= 2.2) out.push({ x: y, why, s: s + (y.lib ? 0 : 0.5) }); }
  const seen = new Set(), all = out.sort((a, b) => b.s - a.s || a.x.en.localeCompare(b.x.en)).filter((o) => { const k = plain(o.x.en); return !seen.has(k) && seen.add(k); }), head = all.slice(0, Math.max(1, max - 2)), rest = all.slice(head.length), other = rest.filter((o) => !head.some((q) => q.why === o.why));
  return [...head, ...other, ...rest.filter((o) => !other.includes(o))].slice(0, max);
}
/** 우리말로 찾기: 하고 싶은 말과 가까운 기본 표현 */
export const findKo = (q, pool = LIB, max = 5) => pool.map((x) => ({ x, s: near(q, x.ko) + (x.ko && x.ko.includes(q.trim()) && q.trim().length > 1 ? 0.5 : 0) })).filter((o) => o.s >= 0.3).sort((a, b) => b.s - a.s).slice(0, max).map((o) => o.x);
export const search = (list, q) => { const t = q.trim().toLowerCase(); return t ? list.filter((x) => [x.en, x.ko, x.title, x.memo].some((v) => String(v || '').toLowerCase().includes(t))) : list; };

const text = (v, n) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, n), num = (v, m = 9999) => Math.min(m, Math.max(0, Math.floor(+v) || 0));
export const emptyStars = () => ({ v: 1, list: [], n: 0, gone: [] });
/** 원본 주소는 https만 받습니다. */
export const goodUrl = (v) => { const s = String(v || '').trim(); return /^https:\/\/[^\s"'<>]{4,300}$/.test(s) ? s : ''; };
/** 붙여 넣은 글에서 영어 문장과 바로 아래(또는 옆)의 해석을 짝지어 뽑습니다. */
export function parseLines(raw, max = 20) {
  const out = []; for (const line of String(raw || '').split(/\n+/)) { const s = line.trim().replace(/^(\d{1,2}[.)]|[-•*✓])\s*/, '').replace(/^["“](.*)["”]$/, '$1').trim(); if (!s || /^https?:/i.test(s)) continue;
    const ko = s.search(/[가-힣]/); if (ko < 0) { if (/[A-Za-z]{2}|\bI\b/.test(s)) out.push({ en: s.slice(0, 200), ko: '' }); continue; }
    const en = s.slice(0, ko).replace(/[\s|:\-–—(\[\/]+$/, '').trim(); if (/[A-Za-z]{2}/.test(en) && en.split(' ').length > 1) out.push({ en: en.replace(/^["“]|["”]$/g, '').slice(0, 200), ko: s.slice(ko).replace(/[)\]]+$/, '').trim().slice(0, 160) }); else if (!en && out.length && !out.at(-1).ko) out.at(-1).ko = s.slice(0, 160); }
  return out.slice(0, max);
}
/** 지운 별은 기록에서 다시 가져오지 않습니다. */
export const dropStar = (st, id) => { const x = st.list.find((y) => y.id === id); return x ? { ...st, list: st.list.filter((y) => y !== x), gone: [...new Set([...st.gone, plain(x.en)])].slice(-1000) } : st; };
/** 모임에서 쓴 문장을 별로 옮깁니다. own이 아닌 것은 장면에서 배운 문장입니다. */
export function fromLogs(st, logs, bank) { let s = st; const gone = new Set(st.gone), have = new Set(st.list.map((x) => plain(x.en))), learnt = new Map(bank.filter((x) => !x.own).map((x) => [plain(x.en), x])); for (const l of [...logs].filter((x) => x.status === 'done').sort((a, b) => a.date.localeCompare(b.date))) for (const en of String(l.sentences || '').split('\n').map((x) => x.trim())) { const k = plain(en); if (!k.includes(' ') || have.has(k) || gone.has(k) || /[가-힣]/.test(en) || !/[A-Za-z]{2}/.test(en)) continue; have.add(k); const b = learnt.get(k), r = addStar(s, { en, ko: b?.ko || '', cat: b ? undefined : 'mine', src: 'EN Club', title: b ? '말하기 훈련' : '내가 쓴 문장' }, l.date); if (!r.error && !r.dup) s = l.voice ? editStar(r.st, r.star.id, { said: 1 }) : r.st; } return s; }
export function addStar(st, item, date) {
  const en = text(item.en, 200), had = findIn(st.list, en); if (had) return { st, star: had, dup: true }; if (!/[A-Za-z]{1}/.test(en) || /[가-힣]/.test(en)) return { error: '영어 문장을 적어 주세요.' }; if (st.list.length >= MAX) return { error: `별은 ${MAX.toLocaleString()}개까지 담을 수 있어요.` };
  const ko = text(item.ko, 160), g = guess(en, ko), star = { id: st.n + 1, en, ko: ko || g.ko || '', cat: Object.hasOwn(CATS, item.cat ?? '') ? item.cat : g.cat, g: g.g, src: SOURCES.includes(item.src) ? item.src : '하고 싶던 말', title: text(item.title, 40), memo: String(item.memo ?? '').trim().slice(0, 600), url: goodUrl(item.url), from: date, said: 0, talk: 0, real: 0, fav: false };
  return { st: { ...st, n: st.n + 1, list: [...st.list, star] }, star };
}
export const editStar = (st, id, body) => ({ ...st, list: st.list.map((x) => (x.id === id ? { ...x, ...body } : x)) });
export const glow = (x) => (x.real ? 3 : x.talk ? 2 : x.said ? 1 : 0);
export const GLOW = ['은은한 별', '말해 본 별', '대화에 쓴 별', '실제로 쓴 별'];
/** 책장: 담은 곳과 제목이 같은 문장끼리 한 권 */
export function shelf(list) { const m = new Map(); for (const x of list) { const k = `${x.src}|${x.title.toLowerCase()}`; if (!m.has(k)) m.set(k, { key: k, src: x.src, title: x.title || x.src, items: [] }); m.get(k).items.push(x); } return [...m.values()].sort((a, b) => b.items.length - a.items.length || a.title.localeCompare(b.title)); }
const STAGES = [[0, '아직 빈 하늘'], [1, '작은 별 하나'], [10, '작은 별자리'], [30, '여러 별자리'], [50, '성단'], [100, '성운'], [200, '작은 은하'], [500, '나선 은하'], [1000, '거대한 은하'], [3000, '나만의 영어 우주']];
export function stage(n) { const i = STAGES.findLastIndex(([k]) => n >= k), next = STAGES[i + 1]; return { i, name: STAGES[i][1], next: next ? { left: next[0] - n, name: next[1] } : null }; }
const hash = (s) => { let v = 2166136261; for (const c of String(s)) { v ^= c.codePointAt(0); v = Math.imul(v, 16777619); } return ((v >>> 0) % 10000) / 10000; };
/** 별의 자리. 같은 묶음은 한곳에 모이고, 늘 같은 자리에 있습니다. */
export function place(list) {
  const order = new Map(), count = {}; for (const x of list) { const k = x.g || (x.src === 'EN Club' ? 'club' + Math.floor((x.id - 1) / 5) : 'one' + x.id); if (!order.has(k)) order.set(k, order.size); }
  return list.map((x) => { const k = x.g || (x.src === 'EN Club' ? 'club' + Math.floor((x.id - 1) / 5) : 'one' + x.id), i = order.get(k), j = (count[k] = (count[k] ?? -1) + 1), r = 46 * Math.sqrt(i + 0.6), arm = list.length >= 200 ? (i % 3) * 2.094 + r * 0.011 : i * 2.39996, a = j * 2.2 + hash(k) * 6.28, d = j ? 13 + 5 * Math.sqrt(j) : 0; return { x, k, px: Math.cos(arm) * r + Math.cos(a) * d + (hash(k + 'x') - 0.5) * 18, py: (hash(x.en) - 0.5) * 34, pz: Math.sin(arm) * r + Math.sin(a) * d + (hash(k + 'z') - 0.5) * 18 }; });
}
export const PLACES = [
  { id: 'desert', name: '별빛 사막', icon: '🌙', does: '오늘 다시 만날 문장', cats: [], play: '' }, { id: 'beach', name: '조용한 해변', icon: '🌊', does: '마음과 하루를 말하기', cats: ['feel', 'daily'], play: 'friend' }, { id: 'cafe', name: '뉴욕의 카페', icon: '☕', does: '주문과 가벼운 대화', cats: ['travel', 'slang'], gs: ['cafe', 'table', 'taste', 'greet'], play: 'cafe' }, { id: 'night', name: '런던의 밤거리', icon: '🌃', does: '길 찾기와 여행', cats: ['travel'], gs: ['way', 'transit', 'again', 'help'], play: 'street' },
  { id: 'forest', name: '숲속 산책로', icon: '🌲', does: '듣고 따라 말하기', cats: ['idiom', 'daily'], play: '' }, { id: 'airport', name: '공항', icon: '✈️', does: '해외여행 준비', cats: ['travel'], gs: ['airport', 'hotel', 'trouble', 'photo'], play: 'airport' }, { id: 'office', name: '도시의 사무실', icon: '🏢', does: '비즈니스 영어', cats: ['biz'], play: 'network' }, { id: 'cabin', name: '작은 오두막', icon: '🏡', does: '내가 만든 문장', cats: ['mine'], play: 'friend' }];
const shuffle = (list, seed) => [...list].map((x) => [hash(seed + x.en), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
/** 산책에서 만날 등불. 때가 된 내 문장 → 그곳에 어울리는 내 문장 → 기본 표현 순서로 고릅니다. */
export function lanterns(list, bank, id, today, n = 5) {
  const p = PLACES.find((x) => x.id === id) || PLACES[0], fits = (x) => !p.cats.length || (p.gs ? p.gs.includes(x.g) || (!x.g && p.cats.includes(x.cat)) : p.cats.includes(x.cat)), out = [], put = (x) => { if (out.length < n && !findIn(out, x.en)) out.push(x); };
  const old = list.filter((x) => x.from < today), due = new Map(pickDue(bank, today, bank.length).map((x, i) => [plain(x.en), i])); old.filter((x) => fits(x) && due.has(plain(x.en))).sort((a, b) => due.get(plain(a.en)) - due.get(plain(b.en))).forEach(put);
  const mine = shuffle(list.filter(fits), today); mine.filter((x) => x.from < today).slice(0, 3).forEach(put); mine.forEach((x) => { if (out.length < Math.min(n, 4)) put(x); }); if (!p.cats.length) shuffle(LIB, today).forEach(put); else shuffle(LIB.filter((x) => (p.gs ? p.gs.includes(x.g) : p.cats.includes(x.cat) || (id === 'cabin' && ['friend', 'life'].includes(x.g)))), today).forEach(put); return out;
}
/** 오늘 다시 만난 한 문장 */
export function todayStar(list, bank, today) { const due = pickDue(bank, today, 1)[0], old = list.filter((x) => x.from < today); return (due && findIn(old, due.en)) || (old.length ? shuffle(old, today)[0] : null) || shuffle(LIB, today)[0]; }
/** 문장을 가락으로: 단어 길이가 음의 길이, 글자가 음의 높이가 됩니다. */
export function melody(sentences, mood = 0) { const scale = [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10]][mood ? 1 : 0], out = []; let t = 0; for (const s of sentences) { const w = plain(s).split(' ').filter(Boolean).slice(0, 9); w.forEach((v, i) => { const len = Math.min(1.1, 0.24 + v.length * 0.07), step = Math.floor(hash(v) * 10); out.push({ t: +t.toFixed(3), len: +len.toFixed(3), n: 60 + scale[step % 5] + 12 * Math.floor(step / 5), last: i === w.length - 1 }); t += len; }); t += 0.5; } return { notes: out, secs: +t.toFixed(2) }; }
export const moodOf = (list) => (list.filter((x) => ['sad', 'tired', 'worry', 'angry', 'comfort', 'sorry'].includes(x.g)).length * 2 > list.length ? 1 : 0);
/** 역할극의 한 자리에 어울리는 내 문장 */
export const fitting = (t, list, max = 3) => { const lib = inLib(t.ex), near = links({ ...lib, en: t.ex }, list, 20).filter((o) => ['비슷한 말', '뜻이 가까운 말'].includes(o.why)).map((o) => o.x), out = []; for (const x of [...list.filter((x) => plain(x.en) === plain(t.ex)), ...list.filter((x) => t.g.includes(x.g)), ...near]) if (!out.includes(x)) out.push(x); return out.slice(0, max); };
/** 내가 쓰는 AI에 붙여 넣을 부탁 글. 앱이 보내지 않고, 회원이 직접 붙여 넣습니다. */
export const askNote = (en) => `다음 영어 문장을 초보자에게 설명해 주세요.\n"${en}"\n\n1. 자연스러운 우리말 해석\n2. 핵심 표현과 뜻\n3. 언제 쓰는지, 어떤 느낌인지\n4. 비슷한 표현 두 개\n5. 응용 문장 세 개와 해석`;
export const askEnglish = (ko) => `"${ko}"\n이 말을 원어민이 쓰는 자연스러운 영어로 바꿔 주세요. 편한 말과 정중한 말을 하나씩 알려 주고, 느낌 차이를 우리말로 설명해 주세요.`;
export const askTalk = (list) => `저와 영어로 짧게 역할극을 해 주세요. 제 수준은 초급에서 중급이에요.\n아래는 제가 모은 문장입니다. 제가 이 문장을 자연스럽게 쓸 수 있는 상황을 골라 주세요.\n\n${list.map((x) => '- ' + x.en).join('\n')}\n\n규칙\n1. 한 번에 한두 문장만 말하고, 제 답을 기다려 주세요.\n2. 틀린 곳은 대화가 끝난 뒤에 세 가지만 우리말로 알려 주세요.\n3. 열 번쯤 주고받으면 마무리해 주세요.`;
/** 백업에서 읽을 때 모양이 맞는 것만 받습니다. */
export function cleanStars(v) { let st = emptyStars(); for (const x of (Array.isArray(v?.list) ? v.list : []).slice(0, MAX)) { if (typeof x?.en !== 'string' || !isDate(x.from)) continue; const r = addStar(st, x, x.from); if (r.dup || r.error) continue; st = editStar(r.st, r.star.id, { said: num(x.said), talk: num(x.talk), real: num(x.real), fav: !!x.fav }); } st.gone = (Array.isArray(v?.gone) ? v.gone : []).filter((x) => typeof x === 'string').slice(0, 1000).map((x) => x.slice(0, 200)); return st; }
export function mergeStars(now, old) { let st = now; for (const x of old.list) { const r = addStar(st, x, x.from); if (!r.dup && !r.error) st = editStar(r.st, r.star.id, { said: x.said, talk: x.talk, real: x.real, fav: x.fav }); } return st; }
/** 이번 주 추천 세 문장: 최근에 모은 문장과 이어지는 기본 표현. 한 주 동안 바뀌지 않도록 그 주 월요일 이전에 모은 것만 봅니다. */
export function weekly(list, week, n = 3) {
  const have = new Set(list.filter((x) => x.from < week).map((x) => keyOf(x.en))), base = list.filter((x) => x.from < week).slice(-12).reverse(), out = [], put = (x, why) => { if (out.length < n && !have.has(keyOf(x.en)) && !out.some((y) => y.en === x.en || y.g === x.g)) out.push({ ...x, why }); };
  for (const b of base) { const g = b.g || inLib(b.en)?.g; if (g) shuffle(LIB.filter((x) => x.g === g), week).slice(0, 4).forEach((x) => put(x, `‘${b.en}’와 함께 쓰는 말`)); } for (const b of base) shuffle(LIB.filter((x) => x.cat === b.cat), week).slice(0, 4).forEach((x) => put(x, `요즘 모으는 ${CATS[b.cat].name}`)); shuffle(LIB, week).forEach((x) => put(x, '처음 만나는 표현')); return out;
}
