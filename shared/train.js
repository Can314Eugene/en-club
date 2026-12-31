// 말하기 훈련의 규칙: 날짜별 훈련, 맞춰 보기, 지난 문장 다시 꺼내기. 화면과 시험이 같이 씁니다.
import { addDays, dow, dateNum, isDate, monday, lines } from './rules.js';
import { norm } from './game.js';
import { SCENES } from './scenes.js';
export { SCENES };
export const PILOT_START = '2027-01-04', PILOT_WEEKS = 4, GAPS = [1, 3, 7, 14, 30, 90], KEEP = 1500;
export const KINDS = [
  { id: 'keep', name: '담기', does: '핵심 표현을 내 일로 바꾸기', long: '표현을 듣고, 뒷말만 내 일로 바꿔요.' },
  { id: 'recall', name: '꺼내기', does: '우리말 보고 바로 말하기', long: '우리말을 보고 영어로 바로 말해요.' },
  { id: 'rounds', name: '세 번 말하기', does: '같은 이야기를 점점 짧게', long: '같은 이야기를 점점 짧게 세 번 해요.' },
  { id: 'pair', name: '짝 통화', does: '카드 나눠 갖고 3분 통화', long: '짝과 3분만 영어로 통화해요.' },
  { id: 'live', name: '실전', does: '처음 듣는 질문에 답하기', long: '질문을 듣고 바로 답해요.' },
];
export const DAY = ['월', '화', '수', '목', '금'];
/** 단계별 기준. rounds는 세 번 말하기의 초, news는 새 문장 수, again은 지난 문장 수, says·asks는 하루에 푸는 문제 수. */
export const LEVELS = [
  { n: 1, rounds: [20, 15, 10], wait: 8, news: 1, again: 1, says: 2, asks: 2, ask: '' },
  { n: 2, rounds: [30, 20, 15], wait: 6, news: 1, again: 1, says: 2, asks: 2, ask: '' },
  { n: 3, rounds: [45, 30, 20], wait: 5, news: 2, again: 2, says: 3, asks: 2, ask: '하나에는 because를 넣어 보세요.' },
  { n: 4, rounds: [60, 45, 30], wait: 5, news: 2, again: 2, says: 3, asks: 2, ask: '하나는 질문으로 적어 보세요.' },
  { n: 5, rounds: [120, 60, 45], wait: 5, news: 2, again: 2, says: 3, asks: 2, ask: '하나에는 if나 but을 넣어 보세요.' },
];
export const level = (n) => LEVELS[Math.min(5, Math.max(1, Math.floor(+n) || 1)) - 1];
/** 그날의 장면과 훈련. 시범 전에는 첫 장면을 미리 해 보고, 시범 뒤에는 네 장면을 다시 돕니다. turn이 바뀌면 같은 장면에서 다른 문제가 나옵니다. */
export function planFor(date) {
  const w = Math.floor((dateNum(monday(date)) - dateNum(PILOT_START)) / 604800000) + 1, i = w < 1 ? 0 : (w - 1) % PILOT_WEEKS, d = dow(date), kind = d >= 1 && d <= 5 ? d - 1 : 1;
  return { week: w, scene: i, turn: w < 1 ? 0 : Math.floor((w - 1) / PILOT_WEEKS), kind, label: w < 1 ? '미리 해 보기' : w <= PILOT_WEEKS ? `시범 ${w}주` : '다시 만나기' };
}
const FULL = [[/\bwon't\b/g, 'will not'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\blet's\b/g, 'let us'], [/n't\b/g, ' not'], [/\b(i)'m\b/g, '$1 am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/\b(it|that|what|how|where|who|there|here|he|she|everything)'s\b/g, '$1 is'], [/\b(i|you|he|she|we|they|it)'d\b/g, '$1 would'], [/\bokay\b/g, 'ok']];
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** 받아쓰기가 I'll 과 I will, 5 와 five 를 다르게 적어도 같은 말로 봅니다. */
export const plain = (s) => { let t = norm(String(s ?? '').replace(/%/g, ' percent ').replace(/\$\s?([\d,.]*\d)/g, '$1 dollars').replace(/(\d),(?=\d{3})/g, '$1')); for (const [a, b] of FULL) t = t.replace(a, b); return t.replace(/\b\d{1,2}\b/g, (n) => NUM[+n] ?? n).replace(/'/g, '').replace(/\s+/g, ' ').trim(); };
/** 말한 문장과 목표 문장을 단어 순서대로 맞춰 봅니다. */
export function compare(said, target) {
  const show = target.trim().split(/\s+/), parts = show.map((w) => plain(w).split(' ').filter(Boolean)), t = parts.flat(), s = plain(said).split(' ').filter(Boolean), n = t.length, m = s.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = t[i] === s[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Array(n).fill(false); for (let i = 0, j = 0; i < n && j < m;) { if (t[i] === s[j]) { hit[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  let k = 0; const words = show.map((w, i) => { const c = parts[i].length, ok = hit.slice(k, k + c).every(Boolean); k += c; return { w, ok }; });
  return { words, ratio: n + m ? (2 * L[0][0]) / (n + m) : 0 };
}
export const NEAR = 0.8;
/** 표현 조각이 차례대로 들어 있는지 */
export function hasFrag(text, frag) { const t = ` ${plain(text)} `; let at = 0; for (const f of frag) { const i = t.indexOf(` ${plain(f)} `, at); if (i < 0) return false; at = i + plain(f).length; } return true; }
/** 보기 없이 말한 답: 목표와 거의 같거나, 핵심 표현을 살려 다른 내용으로 말했으면 통과. 한 단어만 어긋난 것은 짚어 줍니다. */
export function judge(said, item, keys = []) { const c = compare(said, item.en), same = c.ratio >= NEAR, k = c.ratio < 0.7 && c.ratio >= 0.4 ? keys.find((x) => hasFrag(item.en, x.frag) && hasFrag(said, x.frag)) : null; return { ...c, ok: same || !!k, own: !!k }; }
/* 지난 문장 보관함 */
export const emptyTrain = () => ({ v: 1, bank: [], days: {} });
export const findIn = (bank, en) => { const k = plain(en); return bank.find((x) => plain(x.en) === k); };
export function addToBank(bank, items, date) {
  const out = [...bank]; for (const x of items) { const en = String(x.en || '').trim().slice(0, 200); if (plain(en).split(' ').length < 2 || findIn(out, en)) continue; out.push({ en, ko: String(x.ko || '').slice(0, 160), own: !!x.own, box: 0, from: date, due: addDays(date, 1), seen: 0, ok: 0 }); }
  return out.length > KEEP ? out.sort((a, b) => a.box - b.box || b.from.localeCompare(a.from)).slice(0, KEEP) : out;
}
/** 오늘 꺼낼 문장. 때가 된 것부터, 모자라면 오래된 것으로 채웁니다. 오늘 배운 것은 빼 둡니다. */
export function pickDue(bank, today, n, fillUp = false) {
  const old = bank.filter((x) => x.from < today).sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box || a.from.localeCompare(b.from)), due = old.filter((x) => x.due <= today);
  return (fillUp ? [...due, ...old.filter((x) => x.due > today)] : due).slice(0, n);
}
/** 바로 나왔으면 간격을 늘리고, 막혔으면 내일 다시 만납니다. */
export function graded(bank, en, ok, today) { const k = findIn(bank, en); return k ? bank.map((x) => (x === k ? { ...x, box: ok ? Math.min(5, x.box + 1) : 0, due: addDays(today, ok ? GAPS[Math.min(5, x.box + 1)] : 1), seen: x.seen + 1, ok: x.ok + (ok ? 1 : 0), last: today } : x)) : bank; }
/** 훈련을 시작하기 전에 쓴 문장도 다시 쓸 수 있게 최근 것부터 넣습니다. */
export function seedFrom(logs, today, n = 12) { const from = addDays(today, -60); return logs.filter((l) => l.status === 'done' && l.date < today && l.date >= from).sort((a, b) => b.date.localeCompare(a.date)).flatMap((l) => lines(l.sentences).map((en) => ({ en, from: l.date }))).filter((x) => { const c = x.en.split(/\s+/).length; return /[A-Za-z]{2}/.test(x.en) && !/[가-힣]/.test(x.en) && c >= 4 && c <= 18; }).slice(0, n); }
/** 백업 파일에서 읽을 때 모양이 맞는 것만 받습니다. */
export function cleanTrain(v) {
  const out = emptyTrain(), num = (x, m) => Math.min(m, Math.max(0, Math.floor(+x) || 0)); if (!v || typeof v !== 'object') return out;
  for (const x of (Array.isArray(v.bank) ? v.bank : []).slice(0, KEEP)) if (typeof x?.en === 'string' && x.en.trim() && isDate(x.from) && isDate(x.due) && !findIn(out.bank, x.en)) out.bank.push({ en: x.en.trim().slice(0, 200), ko: String(x.ko || '').slice(0, 160), own: !!x.own, box: num(x.box, 5), from: x.from, due: x.due, seen: num(x.seen, 9999), ok: num(x.ok, 9999) });
  for (const [d, x] of Object.entries(v.days || {}).slice(0, 800)) if (isDate(d) && x && typeof x === 'object') out.days[d] = { kind: num(x.kind, 4), quick: !!x.quick, level: Math.max(1, num(x.level, 5)), again: (Array.isArray(x.again) ? x.again : []).slice(0, 6).filter((a) => typeof a?.en === 'string' && isDate(a.from)).map((a) => ({ en: a.en.slice(0, 200), from: a.from })), hit: num(x.hit, 99), tried: num(x.tried, 99) };
  return out;
}
export const mergeTrain = (now, old) => { const bank = [...now.bank]; for (const x of old.bank) if (!findIn(bank, x.en)) bank.push(x); return { v: 1, bank: bank.slice(0, KEEP), days: { ...old.days, ...now.days } }; };
/** 최근 다섯 번에서 바로 나온 비율로 단계를 권합니다. 여섯 문장이 모이기 전에는 말하지 않습니다. */
export function suggest(days, n) {
  const five = Object.entries(days).filter(([, d]) => d.level === n && d.tried).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5).map(([, d]) => d), tried = five.reduce((a, d) => a + d.tried, 0), rate = tried ? five.reduce((a, d) => a + d.hit, 0) / tried : 0;
  if (five.length < 3 || tried < 6) return null; return rate >= 0.8 && n < 5 ? { to: n + 1, rate } : rate < 0.5 && n > 1 ? { to: n - 1, rate } : null;
}
export function monthStats(days, month) { const list = Object.entries(days).filter(([d]) => d.startsWith(month)).map(([, x]) => x), tried = list.reduce((a, d) => a + d.tried, 0); return { days: list.length, again: list.filter((d) => d.again.length).length, tried, hit: list.reduce((a, d) => a + d.hit, 0) }; }
export const mmdd = (d) => `${+d.slice(5, 7)}/${+d.slice(8)}`;

/** 녹음에서 말한 시간과 1초 넘게 멈춘 횟수를 어림합니다. samples: -1~1 사이 소리값 */
export function speech(samples, rate) {
  const step = Math.floor(rate / 20), v = []; for (let i = 0; i + step <= samples.length; i += step) { let e = 0; for (let j = i; j < i + step; j++) e += samples[j] * samples[j]; v.push(Math.sqrt(e / step)); }
  if (!v.length) return { secs: 0, talk: 0, pauses: 0 }; const s = [...v].sort((a, b) => a - b), floor = s[Math.floor(s.length * 0.1)], top = s[Math.floor(s.length * 0.95)], cut = Math.max(0.004, Math.min(floor * 3, floor + (top - floor) * 0.2));
  const on = v.map((x) => x > cut), a = on.indexOf(true), b = on.lastIndexOf(true); if (a < 0) return { secs: v.length / 20, talk: 0, pauses: 0 };
  let talk = 0, pauses = 0, run = 0; for (let i = a; i <= b; i++) { if (on[i]) { if (run >= 20) pauses++; else talk += run; run = 0; talk++; } else run++; }
  return { secs: Math.round(v.length / 20), talk: Math.round(talk / 20), pauses };
}
/** 말의 리듬: 앞뒤 빈 소리를 뺀 길이, 중간 멈춤, 24칸의 크기, 가장 힘준 곳. 발음의 맞고 틀림은 알 수 없습니다. */
export function rhythm(samples, rate) {
  const step = Math.max(1, Math.floor(rate / 50)), e = []; for (let i = 0; i + step <= samples.length; i += step) { let s = 0; for (let j = i; j < i + step; j++) s += samples[j] * samples[j]; e.push(Math.sqrt(s / step)); }
  if (e.length < 5) return null; const o = [...e].sort((a, b) => a - b), floor = o[Math.floor(o.length * 0.1)], top = o[Math.floor(o.length * 0.97)]; if (top < 0.006) return null; const cut = Math.min(top * 0.35, Math.max(top * 0.09, floor * 2.2)), a = e.findIndex((v) => v > cut), b = e.findLastIndex((v) => v > cut); if (b - a < 4) return null;
  const v = e.slice(a, b + 1), bars = Array.from({ length: 24 }, (_, i) => { const p = v.slice(Math.floor((i * v.length) / 24), Math.max(Math.floor((i * v.length) / 24) + 1, Math.floor(((i + 1) * v.length) / 24))); return Math.min(1, p.reduce((x, y) => x + y, 0) / p.length / top); }); let stops = 0, run = 0; for (const x of v) { if (x <= cut) run++; else { if (run >= 18) stops++; run = 0; } }
  return { secs: +(v.length / 50).toFixed(1), stops, bars: bars.map((x) => +x.toFixed(2)), peak: bars.indexOf(Math.max(...bars)) / 23 };
}
/** 두 리듬을 보고 한 가지만 짚어 주는 말 */
export function rhythmTip(model, mine) {
  if (!model || !mine) return ''; const r = mine.secs / model.secs; if (mine.stops > model.stops) return '중간에 한 번 쉬었어요. 이번에는 한숨에 이어서 말해 볼까요?'; if (r > 1.6) return '또박또박 말했어요. 조금만 더 이어 붙이면 자연스러워요.'; if (r < 0.65) return '빠르게 말했어요. 끝소리까지 천천히 들려주면 더 잘 전해져요.';
  const flat = (b) => b.filter((x) => x > 0.55).length / b.length; if (flat(mine.bars) > 0.8 && flat(model.bars) < 0.6) return '고르게 말했어요. 중요한 낱말 하나만 골라 더 크게 말해 볼까요?';
  if (Math.abs(model.peak - mine.peak) > 0.35) return `본보기는 문장 ${model.peak < 0.34 ? '앞쪽' : model.peak > 0.66 ? '뒤쪽' : '가운데'}에 힘을 줬어요. 그곳을 조금 더 크게 말해 보세요.`; return '빠르기와 힘주는 곳이 본보기와 비슷해요.';
}
