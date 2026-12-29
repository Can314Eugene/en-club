// 개인 성장 리포트. 모든 숫자는 학습 기록만으로 다시 계산할 수 있습니다.
import { englishLines, isWeekend, weekDates, addDays, DAY_NAMES, dow, MODES } from './rules.js';
import { localCoach } from './coach.js';
const STOP = new Set('a an the i you he she it we they me him her us them my your his its our their is am are was were be been being do does did have has had will would can could should may might must to of in on at for from with by as and or but so if that this these those not no yes there here what when where who how why about after again all also any back because before big come day every first get give going good got great has let like little look lot make many more much need new next now old one other our out over own really right say see some something take than then thing think time today tomorrow too two use very want way week well went work year yesterday'.split(' '));
const wordsOf = (t) => (t.toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || []).map((w) => w.replace(/'s$/, '')).filter((w) => !w.includes("'") && w.length > 2 && !STOP.has(w));
export function buildReport(logs, month, holidays, today, reviews = []) {
  const hs = new Set(holidays);
  const done = logs.filter((l) => l.status === 'done').sort((a, b) => a.date.localeCompare(b.date));
  const cur = done.filter((l) => l.date.startsWith(month));
  const [y, m] = month.split('-').map(Number);
  const prevMonth = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
  const prev = done.filter((l) => l.date.startsWith(prevMonth));
  const text = (ls) => ls.flatMap((l) => englishLines(l.sentences));
  const before = new Set(done.filter((l) => l.date < month + '-01').flatMap((l) => englishLines(l.sentences).flatMap(wordsOf)));
  const freq = {}; for (const w of text(cur).flatMap(wordsOf)) freq[w] = (freq[w] || 0) + 1;
  const fresh = Object.keys(freq).filter((w) => !before.has(w));
  // 목표일: 그 달 평일 - 공휴일 - 휴식, 아직 오지 않은 날 제외
  const rest = new Set(logs.filter((l) => l.status === 'rest').map((l) => l.date));
  let target = 0; for (let d = month + '-01'; d.startsWith(month) && d <= today; d = addDays(d, 1)) if (!isWeekend(d) && !hs.has(d) && !rest.has(d)) target++;
  const weekday = cur.filter((l) => !isWeekend(l.date) && !hs.has(l.date)).length;
  const issues = {}; for (const r of text(cur).flatMap((s) => localCoach(s))) for (const n of r.notes) if (!['첫 글자', '끝맺음'].includes(n.name)) issues[n.name] = { count: (issues[n.name]?.count || 0) + 1, why: n.why };
  const top = Object.entries(issues).sort((a, b) => b[1].count - a[1].count)[0];
  const sents = text(cur); const len = sents.length ? sents.reduce((n, s) => n + s.split(/\s+/).length, 0) / sents.length : 0;
  const psents = text(prev); const plen = psents.length ? psents.reduce((n, s) => n + s.split(/\s+/).length, 0) / psents.length : 0;
  const byDow = {}; for (const l of cur) byDow[dow(l.date)] = (byDow[dow(l.date)] || 0) + 1;
  const best = Object.entries(byDow).sort((a, b) => b[1] - a[1])[0];
  const weeks = []; const seen = new Set();
  for (let d = month + '-01'; d.startsWith(month); d = addDays(d, 1)) { const k = weekDates(d)[0]; if (seen.has(k)) continue; seen.add(k); const end = addDays(k, 6); weeks.push({ start: k, sentences: text(done.filter((l) => l.date >= k && l.date <= end)).length }); }
  const tried = reviews.reduce((n, r) => n + r.tries, 0), right = reviews.reduce((n, r) => n + r.correct, 0);
  let next;
  if (!cur.length) next = '이번 달 첫 기록부터 가볍게 시작해요. 2문장이면 충분해요.';
  else if (top) next = `자주 나온 고칠 점은 ‘${top[0]}’이에요. ${top[1].why}`;
  else if (!cur.some((l) => l.paired)) next = '이번 달에는 원투원 한 번에 도전해 보세요. 쓴 문장을 그대로 말하면 돼요.';
  else if (len && len < 6) next = '문장 끝에 because나 when을 붙여 한 마디만 더 길게 말해 보세요.';
  else next = '지금 속도가 좋아요. 이번 주에는 대본 없이 30초 말하기를 한 번 해 보세요.';
  return {
    month, days: cur.length, target, rate: target ? Math.min(100, Math.round((weekday / target) * 100)) : null,
    sentences: sents.length, prevSentences: psents.length, speaking: cur.filter((l) => l.voice).length, paired: cur.filter((l) => l.paired).length,
    brave: cur.filter((l) => l.brave).length, words: Object.keys(freq).length, newWords: fresh.length, newWordList: fresh.slice(0, 12),
    avgLength: Math.round(len * 10) / 10, prevAvgLength: Math.round(plen * 10) / 10,
    bestDay: best && cur.length >= 4 ? DAY_NAMES[best[0]] + '요일' : '', focus: top ? { name: top[0], why: top[1].why, count: top[1].count } : null,
    modes: Object.fromEntries(Object.keys(MODES).map((k) => [k, cur.filter((l) => l.mode === k).length])),
    review: { tried, right, rate: tried ? Math.round((right / tried) * 100) : null }, weeks, next,
  };
}
