// 말하기 계단: 같은 문장을 다섯 단계로 올라가며 익힙니다. 화면과 무관한 규칙만 둡니다.
import { extractEnglish } from './kakao.js';
export const STEPS = [
  { n: 1, name: '듣고 고르기', tip: '들은 문장을 골라요.' },
  { n: 2, name: '빈칸 채우기', tip: '빠진 단어를 골라요.' },
  { n: 3, name: '순서 맞추기', tip: '단어를 누르거나 끌어서 문장을 만들어요.' },
  { n: 4, name: '안 보고 말하기', tip: '뜻만 보고 소리 내어 말해요.' },
  { n: 5, name: '내 이야기로', tip: '한 군데를 바꿔 내 문장으로 만들어요.' },
];
export const PACK = 5;
export const norm = (s) => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => String(s).trim().split(/\s+/);
/** 짧고 쉬운 문장부터: 단어 수, 그다음 긴 단어 수 */
export const hardness = (s) => words(s).length * 10 + words(s).filter((w) => w.replace(/\W/g, '').length > 7).length * 4;
export const byHardness = (items) => items.map((x, i) => [x, i]).sort((a, b) => hardness(a[0].en) - hardness(b[0].en) || a[1] - b[1]).map(([x]) => x);
export function uniq(items) { const seen = new Set(); return items.filter((x) => { const k = norm(x.en); if (!k || seen.has(k)) return false; seen.add(k); return true; }); }

/** 받은 글에서 "영어 | 우리말" 줄을 읽습니다. 뜻이 없으면 영어 문장만 골라 담습니다. */
export function parseDeck(text) {
  const src = String(text || '').slice(0, 40000), out = [];
  for (const raw of src.split(/\r?\n/)) { const m = raw.match(/^\s*(?:\d+[.)]\s*)?([^|\t]+?)\s*[|\t]\s*(.+?)\s*$/); if (m && /[A-Za-z]{2}/.test(m[1]) && !/[가-힣]/.test(m[1]) && words(m[1]).length >= 2) out.push({ en: m[1].slice(0, 160), ko: m[2].slice(0, 120) }); }
  const items = out.length ? out : extractEnglish(src).filter((s) => words(s).length >= 3 && words(s).length <= 16).map((en) => ({ en, ko: '' }));
  return uniq(items).slice(0, 200);
}
/** 다섯 문장씩 한 층. 마지막에 한두 개만 남으면 앞 층에 붙입니다. */
export function packs(items) {
  const out = []; for (let i = 0; i < items.length; i += PACK) out.push(items.slice(i, i + PACK));
  if (out.length > 1 && out.at(-1).length < 3) out.at(-2).push(...out.pop()); return out;
}
export const starsFor = (step, wrong, made = 0) => (step === 5 ? Math.min(3, Math.max(1, made)) : wrong === 0 ? 3 : wrong <= 2 ? 2 : 1);
/** 다음에 할 곳: 아직 못 오른 첫 계단. 모두 올랐으면 별이 가장 적은 계단. */
export function nextStep(count, done = {}) {
  for (let p = 0; p < count; p++) for (let s = 1; s <= 5; s++) if (!done[`${p}-${s}`]) return { p, s, all: false };
  let best = { p: 0, s: 1, v: 9 }; for (let p = 0; p < count; p++) for (let s = 1; s <= 5; s++) { const v = done[`${p}-${s}`]; if (v < best.v) best = { p, s, v }; } return { p: best.p, s: best.s, all: true };
}
export const isOpen = (p, s, done = {}) => (s === 1 ? p === 0 || !!done[`${p - 1}-3`] : !!done[`${p}-${s - 1}`]);

const EASY = new Set("a an the to of in on at is it i we and if you he she they my your our his her for with be am are was were do did does don't i'm it's that this so as by or but not have has had me us them will can i'll".split(' '));
export function shuffle(a, rnd = Math.random) { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
const bare = (w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '');
export function keyWord(en) { const c = words(en).map(bare).filter((w) => w && !EASY.has(w.toLowerCase().replace(/’/g, "'"))); return c.sort((a, b) => b.length - a.length)[0] || bare(words(en).at(-1)); }
const FILL = ['ready', 'later', 'maybe', 'always', 'together', 'morning', 'ticket', 'garden'];
export function question(step, item, pool, rnd = Math.random) {
  const others = shuffle(pool.filter((x) => norm(x.en) !== norm(item.en)), rnd), len = words(item.en).length;
  if (step === 1) { const near = others.sort((a, b) => Math.abs(words(a.en).length - len) - Math.abs(words(b.en).length - len)).slice(0, 2).map((x) => x.en); return { ...item, options: shuffle([item.en, ...near], rnd), answer: item.en }; }
  if (step === 2) {
    const answer = keyWord(item.en), ws = words(item.en), at = ws.findIndex((w) => bare(w) === answer), used = new Set(ws.map((w) => bare(w).toLowerCase())), cand = [];
    for (const w of [...others.map((x) => keyWord(x.en)), ...shuffle(FILL, rnd)]) { const k = w.toLowerCase(); if (!used.has(k)) { used.add(k); cand.push(k); } }
    const low = at === 0 || /^[A-Z]/.test(answer) ? answer : answer.toLowerCase(); return { ...item, options: shuffle([low, ...cand.slice(0, 2)], rnd), answer: low, before: [...ws.slice(0, at), ws[at].slice(0, ws[at].indexOf(answer))].join(' '), after: [ws[at].slice(ws[at].indexOf(answer) + answer.length), ...ws.slice(at + 1)].join(' ') };
  }
  return { ...item, answer: item.en };
}
export const hint = (en) => words(en).map((w) => w.replace(/[A-Za-z']+/, (x) => x[0] + '·'.repeat(Math.max(0, x.length - 1)))).join(' ');

/** 굿모닝팝스 자료 파일에서 일상 예문만 꺼냅니다. 노랫말(items)과 같은 문장은 쓰지 않습니다. */
export function parseGmp(js, today, keep = 40) {
  const a = js.indexOf('['), b = js.indexOf('];', a); if (a < 0 || b < 0) throw new Error('자료 형식이 달라졌어요.');
  const list = JSON.parse(js.slice(a, b + 1)), str = (v, n) => String(v ?? '').slice(0, n), out = [];
  for (const x of list) {
    if (!/^[A-Za-z0-9_-]+$/.test(x?.id || '') || !/^20\d{2}-\d{2}-\d{2}$/.test(x.date || '') || x.date > today) continue;
    const lyric = (x.items || []).map((i) => norm(i?.[1])), ex = (x.examples || []).flat().filter((e) => Array.isArray(e) && /[A-Za-z]{2}/.test(e[0]) && words(e[0]).length >= 3);
    const all = uniq(ex.map(([en, ko]) => ({ en: str(en, 160), ko: str(ko, 120) }))).filter((e) => { const k = norm(e.en); return !lyric.some((l) => l && (l === k || l.includes(k) || k.includes(l))); });
    // 수업 카드에서 한 표현에 묶인 두 문장을 서로 이어 둡니다.
    const items = all.map((e) => { const g = (x.examples || []).find((p) => Array.isArray(p) && p.some((v) => norm(v?.[0]) === norm(e.en))), m = all.find((o) => o !== e && g?.some((v) => norm(v?.[0]) === norm(o.en))); return m ? { ...e, mate: { en: m.en, ko: m.ko } } : e; });
    if (items.length >= 3) out.push({ id: x.id, date: x.date, song: str(x.song, 80), artist: str(x.artist, 80), quest: /^[\w-]{1,120}\.html$/.test(x.quest || '') ? x.quest : '', items: byHardness(items) });
  }
  return out.sort((p, q) => q.date.localeCompare(p.date)).slice(0, keep);
}

// 처음 오신 분을 위한 기본 문장. 새로 지은 문장입니다.
export const BASIC = byHardness([
  ['Nice to see you.', '만나서 반가워요.'], ['How was your day?', '오늘 하루 어땠어요?'], ["I'm on my way.", '가는 길이에요.'], ['Take your time.', '천천히 하세요.'], ['That makes sense.', '이해가 돼요.'],
  ["I'll be right back.", '금방 돌아올게요.'], ['Can I sit here?', '여기 앉아도 돼요?'], ["Let's take a short break.", '잠깐 쉬어요.'], ['What time works for you?', '몇 시가 괜찮으세요?'], ['I forgot my phone at home.', '집에 휴대폰을 두고 왔어요.'],
  ['Could you say that one more time?', '한 번만 더 말씀해 주시겠어요?'], ["I'm still learning, so please speak slowly.", '아직 배우는 중이니 천천히 말해 주세요.'], ['What do you do for a living?', '어떤 일을 하세요?'], ['I run a small business in Seoul.', '서울에서 작은 사업을 해요.'], ['I usually get up at six.', '보통 여섯 시에 일어나요.'],
  ['Would you like something to drink?', '마실 것 좀 드릴까요?'], ["I'm looking for a quiet cafe near here.", '근처에 조용한 카페를 찾고 있어요.'], ['My schedule is a little tight today.', '오늘은 일정이 좀 빠듯해요.'], ["Let me check and get back to you.", '확인하고 다시 연락드릴게요.'], ['Thank you for making time for me.', '시간 내 주셔서 고마워요.'],
  ['I got a little lost on the way here.', '여기 오는 길에 조금 헤맸어요.'], ['Is it okay if I join you for lunch?', '점심 같이 먹어도 될까요?'], ["I haven't decided what to do this weekend.", '이번 주말에 뭘 할지 아직 못 정했어요.'], ['It took me longer than I expected.', '생각보다 오래 걸렸어요.'], ['The best part of my day is my morning walk.', '하루 중 가장 좋은 때는 아침 산책이에요.'],
  ["I'd like to introduce a friend who can help you.", '도움을 드릴 수 있는 친구를 소개하고 싶어요.'], ['If you have any questions, feel free to call me.', '궁금한 게 있으면 편하게 전화 주세요.'], ['I used to be shy about speaking English.', '예전에는 영어로 말하는 게 부끄러웠어요.'], ["Even if I make mistakes, I'll keep talking.", '실수해도 계속 말할 거예요.'], ["What's one thing you want to try this year?", '올해 해 보고 싶은 것 한 가지는 뭐예요?'],
].map(([en, ko]) => ({ en, ko })));

/** 말하기 5단계 안내. 화면과 문서가 같은 내용을 씁니다. */
export const GUIDE = [
  { n: 1, name: '바로 답하기', mode: 'starter', who: '영어가 아직 낯설어요', today: '짧은 질문을 듣고, 짧게 답해요.', time: '5분', cert: '2문장', up: '열 번 가운데 여덟 번 바로 답한다면' },
  { n: 2, name: '바꿔 말하기', mode: 'starter', who: '읽는 건 괜찮아요', today: '표현 하나에서 뒷말만 내 일로 바꿔요.', time: '5분', cert: '2문장', up: '새 상황 세 개를 막힘없이 말한다면' },
  { n: 3, name: '이유 붙이기', mode: 'builder', who: '짧은 문장은 만들 수 있어요', today: 'because로 이유를 붙여 45초 말해요.', time: '6분', cert: '4문장', up: '안 보고 45초를 이어 말한다면' },
  { n: 4, name: '되묻고 풀기', mode: 'builder', who: '준비한 말은 할 수 있어요', today: '질문에 답하고, 상대에게 되물어요.', time: '7분', cert: '4문장 + 음성 1분', up: '돌발 질문 두 개에 답하고 되묻는다면' },
  { n: 5, name: '합의하기', mode: 'challenger', who: '대화를 이어 가고 싶어요', today: 'if와 but으로 조건을 주고받아요.', time: '8분', cert: '4문장 + 질문 1개 + 음성 2분', up: '새 회원의 짝이 되어 주세요' },
];
