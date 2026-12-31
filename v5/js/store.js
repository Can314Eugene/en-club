// 깃허브판의 저장과 규칙. 서버판 server/app.mjs 와 같은 규칙을 기기 안에서 지킵니다. 네트워크를 쓰지 않습니다.
import * as R from '../shared/rules.js';
import { buildReport } from '../shared/report.js';
import { canQuiz } from '../shared/coach.js';
const KEY = 'enclub5p:db', KINDS = ['학습 자료 또는 표현 공유', '짝의 말하기 돕기', '신입 회원 돕기', '정모 진행 돕기', '재능기부', '미수행 기여금', '이번엔 쉬어가기'];
const bad = (m, status = 400, code = '') => Object.assign(new Error(m), { status, code });
const str = (v, max, label) => { const s = v == null ? '' : String(v).trim(); if (s.length > max) throw bad(`${label}은 ${max}자까지 쓸 수 있어요.`); return s; };
const need = (v, max, label) => { const s = str(v, max, label); if (!s) throw bad(`${label}을(를) 입력해 주세요.`); return s; };
const holidays = () => R.HOLIDAYS_2027.map(([d]) => d);
export function createStore(storage, { now = () => new Date(), notice = () => '' } = {}) {
  const today = () => R.todayKST(now()), t = () => now().toISOString();
  const read = () => { let s; try { s = storage.getItem(KEY); } catch { throw bad('이 브라우저가 저장을 막고 있어요. 비공개 창이 아닌 보통 창에서 열어 주세요.', 507); } if (!s) return null; try { return JSON.parse(s); } catch { throw bad('저장된 기록을 읽지 못했어요. 설정의 백업 파일이 있으면 불러와 주세요.', 500); } };
  const write = (d) => { try { storage.setItem(KEY, JSON.stringify(d)); } catch { throw bad('이 기기에 저장하지 못했어요. 저장 공간을 확인하거나 보통 창에서 열어 주세요.', 507); } };
  const clean = (b, date) => ({ date, mode: R.MODES[b.mode] ? b.mode : 'starter', category: R.CATEGORIES.includes(b.category) ? b.category : R.CATEGORIES[0], topic: str(b.topic, 120, '주제'), sentences: R.lines(str(b.sentences, 1600, '영어 문장')).slice(0, 20).join('\n'), question: str(b.question, 180, '질문'), ...Object.fromEntries(['voice', 'paired', 'brave', 'giver'].map((k) => [k, b[k] ? 1 : 0])), shared: 0 });
  function put(d, l) {
    d.logs[l.date] = { reason: '', source: 'web', ...l, updated_at: t() }; if (l.status !== 'done') return;
    for (const s of R.englishLines(l.sentences).filter(canQuiz).slice(0, 2).map((x) => x.slice(0, 200))) if (!d.reviews.some((r) => r.sentence === s)) d.reviews.push({ id: ++d.seq, sentence: s, box: 0, due: R.addDays(today(), 1), tries: 0, correct: 0 });
    const sc = l.category === R.UP_CATEGORY ? R.sceneForDate(l.date) : 0; if (sc && !d.up.includes(sc)) d.up.push(sc);
  }
  const me = (d) => ({ id: 1, email: '', role: 'member', hasPassword: false, consentKakao: false, consentAI: false, ...d.me });
  const pastDate = (d) => { if (!R.isDate(d) || d > today()) throw bad('오늘 또는 지난 날짜를 골라 주세요.'); return d; };
  const logs = (d) => Object.values(d.logs).sort((a, b) => b.date.localeCompare(a.date));
  const team = { goal: 1, hidden: true, people: 0, sentences: 0 };
  const edit = (fn) => { const d = read(); if (!d) throw bad('처음 화면에서 다시 시작해 주세요.', 401, 'login'); const r = fn(d); write(d); return r; };
  const routes = {
    'GET /boot': () => { const d = read(); return { version: R.VERSION, today: today(), demo: false, setup: false, me: d ? me(d) : null, ai: { connected: false }, ice: [] }; },
    'POST /start': (b) => { if (read()) throw bad('이미 시작한 기기예요.', 409); write({ v: 1, seq: 0, me: { name: need(b.name, 30, '이름'), mode: 'starter', slots: [], strength: '', goal: '', reminder: '08:00', color: 0, joined: today() }, logs: {}, drafts: {}, up: [], reviews: [], contributions: [] }); return { ok: true }; },
    'GET /state': () => { const d = read(); if (!d) throw bad('처음 화면에서 다시 시작해 주세요.', 401, 'login'); const day = today(); return { today: day, me: me(d), logs: logs(d), drafts: d.drafts, voices: [], up: d.up, scenes: {}, schedule: R.HOLIDAYS_2027.map(([date, title]) => ({ date, kind: 'holiday', title })), reviews: d.reviews.filter((r) => r.due <= day).sort((a, b) => a.due.localeCompare(b.due) || a.id - b.id).slice(0, 5), contributions: [...d.contributions].reverse(), club: { zep: '', notice: notice() }, team, imported: [], issues: [], pairAsks: 0, online: 0, todo: 0 }; },
    'PUT /me': (b) => edit((d) => {
      const m = d.me; if (b.slots !== undefined) { if (!Array.isArray(b.slots) || b.slots.length > 28 || !b.slots.every(R.isSlot)) throw bad('가능한 시간을 다시 골라 주세요.'); m.slots = [...new Set(b.slots)]; }
      if (b.reminder !== undefined) { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.reminder)) throw bad('알림 시간을 확인해 주세요.'); m.reminder = b.reminder; }
      if (b.mode !== undefined) { if (!R.MODES[b.mode]) throw bad('학습 모드를 다시 골라 주세요.'); m.mode = b.mode; }
      if (b.name !== undefined) m.name = need(b.name, 30, '이름'); if (b.strength !== undefined) m.strength = str(b.strength, 120, '강점'); if (b.goal !== undefined) m.goal = str(b.goal, 120, '목표'); if (Number.isInteger(b.color) && b.color >= 0 && b.color < 8) m.color = b.color; return { me: me(d) };
    }),
    'PUT /logs/:': (b, date) => edit((d) => {
      pastDate(date); const old = d.logs[date], l = clean(b, date), done = b.status === 'done' || old?.status === 'done';
      if (done) { const why = R.studyProblem(l, { today: today(), alreadyDone: old?.status === 'done' }); if (why) throw bad(why); } else if (!l.sentences && !l.topic) throw bad('저장할 내용을 먼저 써 주세요.');
      put(d, { ...l, status: done ? 'done' : 'draft' }); delete d.drafts[date]; return { log: d.logs[date], team };
    }),
    'DELETE /logs/:': (_, date) => edit((d) => { delete d.logs[date]; delete d.drafts[date]; return { ok: true }; }),
    'PUT /drafts/:': (b, date) => edit((d) => { pastDate(date); if (JSON.stringify(b).length > 6000) throw bad('초안이 너무 길어요.'); d.drafts[date] = b; return { ok: true }; }),
    'POST /rest': (b) => edit((d) => {
      const day = today(), from = b.from, to = b.to || b.from; if (!R.isDate(from) || !R.isDate(to) || to < from || to > R.addDays(day, 60) || from < R.addDays(day, -30) || R.dateNum(to) - R.dateNum(from) > 31 * 86400000) throw bad('쉬는 날짜를 확인해 주세요.');
      const hs = new Set(holidays()), saved = []; for (let x = from; x <= to; x = R.addDays(x, 1)) { if (R.isWeekend(x) || hs.has(x) || d.logs[x]?.status === 'done') continue; put(d, { ...(d.logs[x] || clean({ mode: d.me.mode }, x)), date: x, status: 'rest', reason: str(b.reason, 60, '이유') }); saved.push({ date: x, status: 'rest' }); }
      if (!saved.length) throw bad('쉬는 날로 바꿀 평일이 없어요.'); return { saved };
    }),
    'PUT /up/:': (b, n) => edit((d) => { n = Number(n); if (!Number.isInteger(n) || n < 1 || n > 30) throw bad('장면 값을 확인해 주세요.'); d.up = d.up.filter((x) => x !== n); if (b.done) d.up.push(n); return { ok: true }; }),
    'POST /reviews/:': (b, id) => edit((d) => { const r = d.reviews.find((x) => x.id === Number(id)); if (!r) throw bad('복습 문장을 찾지 못했어요.', 404); r.box = b.correct ? Math.min(4, r.box + 1) : 0; r.due = R.addDays(today(), [1, 3, 7, 14, 30][r.box]); r.tries++; if (b.correct) r.correct++; return { ok: true }; }),
    'GET /report': (_, __, q) => { const d = read(), m = q.get('month') || today().slice(0, 7); if (!R.isMonth(m)) throw bad('달을 다시 골라 주세요.'); return buildReport(logs(d), m, holidays(), today(), d.reviews); },
    'GET /giving': () => ({ kinds: KINDS }),
    'POST /contributions': (b) => edit((d) => { if (!KINDS.includes(b.kind)) throw bad('기여 방법을 골라 주세요.'); const money = R.MONEY_KINDS.includes(b.kind), amount = money ? Number(b.amount) : 0; if (money && (!Number.isInteger(amount) || amount < 1 || amount > R.MONEY_MAX)) throw bad('금액은 1원부터 100,000원까지 적을 수 있어요.'); d.contributions.push({ id: ++d.seq, month: today().slice(0, 7), kind: b.kind, note: str(b.note, 120, '메모'), amount, received: 0 }); return { ok: true }; }),
    'DELETE /contributions/:': (_, id) => edit((d) => { d.contributions = d.contributions.filter((c) => c.id !== Number(id)); return { ok: true }; }),
    'GET /me/export': () => { const d = read(); return { format: 'EN-CLUB-WORLD-4', exportedAt: t(), me: me(d), logs: logs(d), up: d.up.map((scene) => ({ scene })), contributions: d.contributions, reviews: d.reviews }; },
    'POST /me/import': (b) => edit((d) => {
      const day = today(), v3 = b?.format === 'EN-CLUB-WORLD-3', v4 = b?.format === 'EN-CLUB-WORLD-4'; if (!v3 && !v4) throw bad('EN Club 백업 파일이 아니에요.'); const src = v3 ? b.data || {} : b, n = { added: 0, kept: 0, skipped: 0 };
      const list = v3 ? Object.entries(src.records || {}).map(([date, r]) => ({ ...r, date, mode: r?.starter ? 'starter' : 'builder' })) : Array.isArray(src.logs) ? src.logs : [];
      for (const r of list.slice(0, 2000)) {
        const rest = ['rest', 'rest_review'].includes(r?.status); if (!r || !R.isDate(r.date) || r.date > (rest ? R.addDays(day, 60) : day)) { n.skipped++; continue; } if (d.logs[r.date]) { n.kept++; continue; }
        let l; try { l = clean(r, r.date); } catch { n.skipped++; continue; } put(d, { ...l, status: rest ? 'rest' : r.status === 'done' && !R.studyProblem(l, { today: day, alreadyDone: true }) ? 'done' : 'draft', reason: rest ? String(r.reason || '').slice(0, 60) : '', source: 'restore' }); n.added++;
      }
      const scenes = v3 ? Object.entries(src.up || {}).filter(([, x]) => x).map(([k]) => +k) : (Array.isArray(src.up) ? src.up : []).map((x) => x?.scene); for (const s of scenes) if (Number.isInteger(s) && s >= 1 && s <= 30 && !d.up.includes(s)) d.up.push(s);
      if (v4 && !d.contributions.length && Array.isArray(src.contributions)) for (const c of src.contributions.slice(0, 200)) if ((KINDS.includes(c?.kind) || R.MONEY_KINDS.includes(c?.kind)) && R.isMonth(c.month)) d.contributions.push({ id: ++d.seq, month: c.month, kind: c.kind, note: String(c.note || '').slice(0, 120), amount: Math.min(R.MONEY_MAX, Math.max(0, Math.floor(Number(c.amount) || 0))), received: 0 });
      const p = v3 ? { strength: src.myStrength, goal: src.myGoal } : src.me || {}; for (const k of ['strength', 'goal']) if (!d.me[k]) d.me[k] = String(p[k] || '').slice(0, 120); return n;
    }),
    'POST /me/delete': (b) => { const d = read(); if (b.confirm !== d?.me.name) throw bad('확인을 위해 내 이름을 똑같이 입력해 주세요.'); storage.removeItem(KEY); return { ok: true }; },
  };
  return { call(method, path, body = {}) { const [p, q] = path.split('?'); let f = routes[`${method} ${p}`], arg; if (!f) { const i = p.lastIndexOf('/'); f = routes[`${method} ${p.slice(0, i)}/:`]; arg = p.slice(i + 1); } if (!f) throw bad('이 판에는 없는 기능이에요.', 404); return JSON.parse(JSON.stringify(f(body || {}, arg, new URLSearchParams(q)) ?? {})); } };
}
