// 말하기 계단: 고르기 → 빈칸 → 순서 → 안 보고 말하기 → 내 이야기. 진행은 이 기기에 저장합니다.
import { GMP, $, h, fillEl, S, btn, toast, speak, share, saveLog, api, local, field, sheet, closeSheet, confirmSheet, formatDay } from './core.js';
import { STEPS, BASIC, GUIDE, parseDeck, packs, nextStep, isOpen, starsFor, question, hint, parseGmp, byHardness, uniq, shuffle, norm } from '../shared/game.js';
import { lines, minFor } from '../shared/rules.js';
import { coachLine, scramble } from '../shared/coach.js';
import { shareText } from './today.js';
import { noteBox } from './note.js';
let go = () => {}, cur = '', floor = null, play = null, songs = null, song = null, songErr = '';
export const setGo = (f) => { go = f; };
const G = () => { const g = local.get('game') || {}; return { done: g.done || {}, mine: g.mine || [], level: g.level || 0, last: g.last || '' }; };
const put = (fn) => { const g = G(); fn(g); local.set('game', g); };
export function restoreGame(g) {
  if (!g || typeof g !== 'object') return; const mine = (Array.isArray(g.mine) ? g.mine : []).slice(0, 200).filter((x) => typeof x?.en === 'string').map((x) => ({ en: x.en.slice(0, 160), ko: String(x.ko || '').slice(0, 120) }));
  put((n) => { if (!n.mine.length) n.mine = mine; if (!n.level && GUIDE.some((x) => x.n === g.level)) n.level = g.level; for (const [d, v] of Object.entries(g.done || {})) { if (!/^[\w:-]{1,120}$/.test(d) || !v || typeof v !== 'object') continue; n.done[d] ||= {}; for (const [k, s] of Object.entries(v)) if (/^\d{1,2}-[1-5]$/.test(k)) n.done[d][k] = Math.max(n.done[d][k] || 0, Math.min(3, Math.max(1, Math.floor(+s) || 1))); } });
}
const written = () => uniq(Object.values(S.logs).filter((l) => l.status === 'done').sort((a, b) => a.date.localeCompare(b.date)).flatMap((l) => lines(l.sentences)).filter((s) => { const n = s.split(/\s+/).length; return /[A-Za-z]{2}/.test(s) && n >= 3 && n <= 16; }).map((en) => ({ en, ko: '' })));
function decks() {
  const mine = G().mine, log = written(), out = [];
  if (mine.length >= 3) out.push({ id: 'mine', tab: '맞춤 문장', title: '나에게 맞춘 문장', items: mine });
  out.push({ id: 'gmp', tab: '오늘의 팝송', title: song ? song.song : '굿모닝팝스', items: song?.items || [] });
  if (log.length >= 3) out.push({ id: 'log', tab: '내가 쓴 문장', title: '지금까지 내가 쓴 문장', items: log });
  out.push({ id: 'basic', tab: '기본 문장', title: '처음 만나는 회화', items: BASIC }); return out;
}
const keyOf = (d) => (d.id === 'gmp' ? 'gmp:' + (song?.id || '') : d.id);
const total = () => Object.values(G().done).reduce((n, d) => n + Object.keys(d).length, 0);
export function homeStrip() {
  const el = $('gameNext'); if (!el) return; const list = decks().filter((d) => d.id !== 'gmp'), d = list.find((x) => x.id === G().last) || list[0], n = nextStep(packs(d.items).length, G().done[d.id]); el.textContent = `${d.tab} ${n.p + 1}층 · ${STEPS[n.s - 1].name}`;
}
export function openGame(p = {}) {
  const ds = decks(); if (p.deck) { cur = p.deck; floor = null; } if (!ds.some((d) => d.id === cur)) cur = ds.some((d) => d.id === G().last) ? G().last : ds[0].id;
  if (cur === 'gmp' && !songs) loadSongs(); play ? drawPlay() : drawStairs();
}
export function leave() { play = null; try { speechSynthesis.cancel(); } catch { /* 지원하지 않는 브라우저 */ } }

/* 굿모닝팝스 */
let loading = false;
async function loadSongs() {
  if (loading) return; loading = true; songErr = ''; const old = local.get('gmp');
  try { const r = await fetch(GMP + 'talk/songs.js', { credentials: 'omit' }); if (!r.ok) throw new Error(); songs = parseGmp(await r.text(), S.today); if (!songs.length) throw new Error(); local.set('gmp', songs); }
  catch { songs = Array.isArray(old) && old.length ? old : null; songErr = songs ? '' : '팝송 자료를 받지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; }
  loading = false; song = songs?.[0] || null; if (!$('game').classList.contains('hidden') && cur === 'gmp' && !play) drawStairs();
}
const cardUrl = (s) => `${GMP}cards/${s.id}.html`;

/* 계단 화면 */
function drawStairs() {
  const ds = decks(), d = ds.find((x) => x.id === cur) || ds[0], done = G().done[keyOf(d)] || {}, ps = packs(d.items), n = nextStep(ps.length, done); if (floor === null || floor >= ps.length) floor = n.p;
  const root = $('gameBody'), tabs = h('div', { class: 'decktabs', role: 'group', 'aria-label': '문장 묶음' }, ds.map((x) => h('button', { type: 'button', 'aria-pressed': String(x.id === d.id), onclick: () => { cur = x.id; floor = null; openGame(); } }, x.tab)));
  const paste = btn(G().mine.length ? '맞춤 문장 바꾸기' : '받은 문장 붙여넣기', pasteSheet, 'linkbtn');
  if (!ps.length) return void fillEl(root, h('article', { class: 'panel gamepanel' }, tabs, h('p', { class: 'empty' }, songErr || '오늘의 팝송을 받아 오는 중이에요.'), songErr && btn('다시 받기', () => { songErr = ''; drawStairs(); loadSongs(); }, 'primary')));
  const here = n.p === floor && !n.all ? n.s : 0, start = here || STEPS.find((s) => isOpen(floor, s.n, done) && !done[`${floor}-${s.n}`])?.n || (isOpen(floor, 1, done) ? 1 : 0);
  fillEl(root, h('article', { class: 'panel gamepanel' }, tabs,
    h('div', { class: 'rowhead deckhead' }, h('div', {}, h('h2', {}, d.title), h('p', { class: 'muted' }, d.id === 'gmp' ? `${song.artist} · ${formatDay(song.date)}` : `${d.items.length}문장 · ${ps.length}층`)), d.id === 'gmp' && h('a', { class: 'secondary linkbutton', href: cardUrl(song), target: '_blank', rel: 'noopener noreferrer' }, '수업 카드 열기')),
    ps.length > 1 && h('div', { class: 'floors', role: 'group', 'aria-label': '층 고르기' }, ps.map((_, i) => { const c = STEPS.filter((s) => done[`${i}-${s.n}`]).length, open = isOpen(i, 1, done); return h('button', { type: 'button', 'aria-pressed': String(i === floor), class: c === 5 ? 'full' : '', disabled: !open, 'aria-label': `${i + 1}층 ${open ? c + '단계 완료' : '잠김'}`, onclick: () => { floor = i; drawStairs(); } }, `${i + 1}층`); })),
    h('div', { class: 'stairs' }, STEPS.map((s) => { const v = done[`${floor}-${s.n}`] || 0, open = isOpen(floor, s.n, done); return h('button', { type: 'button', class: `step st${s.n}${v ? ' ok' : ''}${s.n === here ? ' here' : ''}`, disabled: !open, onclick: () => begin(d, floor, s.n) }, h('b', {}, s.n), h('span', {}, s.name), h('small', { 'aria-label': v ? `별 ${v}개` : open ? '도전 가능' : '잠김' }, v ? '★'.repeat(v) + '☆'.repeat(3 - v) : open ? '도전' : '잠김')); })),
    start > 0 && btn(`${start}단계 ${STEPS[start - 1].name} 시작`, () => begin(d, floor, start), 'primary big'),
    h('p', { class: 'muted center' }, n.all ? '모든 계단을 올랐어요. 별을 더 모아 보세요.' : `지금까지 ${total()}계단을 올랐어요.`),
    h('div', { class: 'breath-more' }, btn('문장 뜻 미리 보기', () => studySheet(d, ps[floor]), 'linkbtn'), paste, d.id === 'gmp' && songs.length > 1 && btn('다른 노래 고르기', songSheet, 'linkbtn'), btn('내 단계 보기', () => go('guide'), 'linkbtn'))));
}
function songSheet() { sheet('다른 노래 고르기', h('div', { class: 'songlist' }, songs.map((s) => h('button', { type: 'button', onclick: () => { song = s; floor = null; closeSheet(); drawStairs(); } }, h('b', {}, s.song), h('small', {}, `${s.artist} · ${formatDay(s.date)}`))))); }
function pasteSheet() {
  const area = h('textarea', { rows: 7, 'aria-label': '받은 문장', placeholder: 'I got your message. | 메시지 받았어요.' });
  sheet('받은 문장 붙여넣기', h('p', {}, '카톡으로 받은 글을 통째로 붙여 넣으세요. 영어 문장만 골라 쉬운 것부터 계단으로 만들어요.'), area, h('p', { class: 'muted small-text' }, '문장은 이 기기에만 저장돼요.'), h('div', { class: 'actions' }, btn('계단 만들기', async () => {
    const items = byHardness(parseDeck(area.value)); if (items.length < 3) return toast('영어 문장이 세 개 이상 필요해요.');
    const same = JSON.stringify(items) === JSON.stringify(G().mine); if (!same && G().mine.length && !(await confirmSheet('맞춤 문장을 바꿀까요?', '지금 있는 맞춤 문장과 그 계단의 별이 새 문장으로 바뀌어요.', '바꾸기'))) return;
    if (!same) put((g) => { g.mine = items; delete g.done.mine; }); closeSheet(); cur = 'mine'; floor = null; drawStairs(); toast(`${items.length}문장으로 계단을 만들었어요.`);
  }, 'primary'), btn('붙여넣기', async () => { try { area.value = await navigator.clipboard.readText(); } catch { area.focus(); toast('칸을 길게 눌러 붙여 넣어 주세요.'); } })));
}

/** 이 층에서 만날 문장을 뜻, 단어, 응용 문장과 함께 미리 봅니다. */
const boxOf = (x, id, open) => noteBox(x.en, { open, mate: x.mate, card: id === 'gmp' && song ? cardUrl(song) : '' });
function studySheet(d, items) { sheet(`${floor + 1}층 문장 미리 보기`, h('ol', { class: 'studylist' }, items.map((x) => h('li', {}, h('div', { class: 'study-en' }, h('b', { lang: 'en' }, x.en), h('button', { type: 'button', class: 'hear', 'aria-label': `${x.en} 듣기`, onclick: () => speak(x.en) }, '🔊')), x.ko && h('p', { class: 'muted' }, x.ko), boxOf(x, d.id))))); }

/* 한 판 */
function begin(d, p, step) {
  const items = packs(d.items)[p]; put((g) => { g.last = d.id; });
  play = { deck: d.id, key: keyOf(d), title: d.title, p, step, pool: d.items.length >= 6 ? d.items : uniq([...d.items, ...BASIC]), queue: shuffle(items), size: items.length, right: 0, wrong: 0, combo: 0, best: 0, said: [], made: 0, missed: new Set(), q: null, saved: false };
  next(); $('game').scrollIntoView({ block: 'start' });
}
function next() { const x = play.queue[0]; if (!x) return finish(); play.q = question(play.step, x, play.pool); play.open = false; drawPlay(); if (play.step === 1) speak(x.en); }
function settle(ok) {
  const x = play.queue.shift(); if (ok) { play.right++; play.combo++; play.best = Math.max(play.best, play.combo); } else { play.combo = 0; if (!play.missed.has(x.en)) { play.missed.add(x.en); play.wrong++; } play.queue.push(x); }
}
function drawPlay() {
  const { q, step } = play, st = STEPS[step - 1], fb = h('p', { class: 'feedback gamefb', 'aria-live': 'polite' }), body = h('div', { class: 'gq' }), foot = h('div', { class: 'gfoot' }), bar = h('div'); bar.style.width = (play.right / play.size) * 100 + '%';
  const hear = (label = '듣기') => btn('🔊 ' + label, () => speak(q.en), 'secondary'), ko = q.ko && h('p', { class: 'gko' }, q.ko);
  const after = (ok, msg) => { settle(ok); fb.textContent = msg; fb.classList.toggle('error', !ok); learnMore(); bar.style.width = (play.right / play.size) * 100 + '%'; fillEl(foot, btn(play.queue.length ? '다음' : '결과 보기', next, 'primary big')); foot.firstChild.focus({ preventScroll: true }); };
  const learnMore = () => { const n = boxOf(q, play.deck); if (n) fb.after(n); };
  const praise = () => (play.combo + 1 >= 3 ? `맞았어요! ${play.combo + 1}번 연속이에요.` : '맞았어요!');
  if (step <= 2) {
    const slot = h('span', { class: 'gslot' }, '\u00a0'), opts = q.options.map((o) => h('button', { type: 'button', class: 'gopt', lang: 'en', onclick: (e) => { const ok = o === q.answer; opts.forEach((b) => { b.disabled = true; if (b.textContent === q.answer) b.classList.add('right'); }); if (!ok) e.currentTarget.classList.add('miss'); if (step === 2) slot.textContent = q.answer; speak(q.en); after(ok, ok ? praise() : '괜찮아요. 조금 뒤에 한 번 더 나와요.'); } }, o));
    fillEl(body, step === 1 ? [h('div', { class: 'ghear' }, hear('다시 듣기'), btn('천천히', () => speak(q.en, 0.55), 'secondary')), q.ko && h('details', {}, h('summary', {}, '뜻 보기'), ko)] : [h('p', { class: 'gen', lang: 'en' }, q.before, q.before && !/(^|\s)["'(]$/.test(q.before) ? ' ' : '', slot, /^[\w]/.test(q.after) ? ' ' : '', q.after), ko, h('div', { class: 'ghear' }, hear())], h('div', { class: 'gopts' + (step === 2 ? ' short' : '') }, opts));
  } else if (step === 3) {
    const ws = scramble(q.en), picked = [], ans = h('p', { class: 'answer', lang: 'en', 'aria-live': 'polite' }), toks = h('div', { class: 'tokens' }); let ended = false;
    const draw = () => { ans.textContent = picked.map((i) => ws[i]).join(' ') || '첫 단어부터 눌러 주세요.'; fillEl(toks, ws.map((w, i) => h('button', { type: 'button', class: 'token', lang: 'en', disabled: ended || picked.includes(i), onclick: () => { picked.push(i); if (picked.length === ws.length) { ended = true; const ok = norm(picked.map((j) => ws[j]).join(' ')) === norm(q.en); draw(); speak(q.en); after(ok, ok ? praise() : `정답: ${q.en}`); } else draw(); } }, w))); };
    draw(); fillEl(body, ko, ans, toks); fillEl(foot, hear(), btn('하나 지우기', () => { if (!ended) { picked.pop(); draw(); } }));
  } else if (step === 4) {
    fillEl(body, ko || h('p', { class: 'gko' }, '첫 글자를 보고 떠올려 보세요.'), h('p', { class: 'ghint', lang: 'en' }, q.ko ? '' : hint(q.en)));
    const h1 = body.querySelector('.ghint'), reveal = () => { h1.textContent = q.en; h1.className = 'gen'; learnMore(); speak(q.en); fillEl(foot, btn('말했어요', () => { play.said.push(q.en); settle(true); next(); }, 'primary'), btn('한 번 더', () => { settle(false); next(); })); };
    fillEl(foot, btn('정답 보기', reveal, 'primary'), q.ko && btn('첫 글자 힌트', () => { h1.textContent = hint(q.en); }));
  } else {
    const input = h('input', { maxlength: 160, lang: 'en', value: q.en, 'aria-label': '내 문장', autocapitalize: 'sentences', autocomplete: 'off' });
    fillEl(body, h('p', { class: 'gen', lang: 'en' }, q.en), ko, field('한 군데만 내 이야기로 바꿔 보세요', input), h('div', { class: 'ghear' }, btn('🔊 내 문장 듣기', () => speak(input.value))));
    fillEl(foot, btn('소리 내어 말했어요', () => { const s = input.value.trim(); if (s.split(/\s+/).length < 3 || !/[A-Za-z]{2}/.test(s)) return toast('영어 단어 세 개 이상으로 써 주세요.'); if (norm(s) === norm(q.en)) return toast('한 단어만 바꿔 볼까요?'); const c = coachLine(s); play.made++; play.said.push(c.improved); input.disabled = true; after(true, c.changed ? `이렇게 다듬었어요: ${c.improved}` : '내 문장이 하나 생겼어요!'); }, 'primary'), btn('이번엔 넘기기', () => { settle(true); next(); }));
  }
  fillEl($('gameBody'), h('article', { class: 'panel gamepanel play' }, h('div', { class: 'ghead' }, h('button', { type: 'button', class: 'xbtn', 'aria-label': '그만하기', onclick: () => { leave(); drawStairs(); } }, '✕'), h('div', { class: 'bar' }, bar), h('span', { class: 'gcombo' }, play.combo >= 2 ? `${play.combo}연속` : '')), h('p', { class: 'breath-kick' }, `${step}단계 · ${st.name}`), h('p', { class: 'muted gtip' }, st.tip), body, fb, foot));
}
function finish() {
  const r = play, stars = starsFor(r.step, r.wrong, r.made), k = `${r.p}-${r.step}`; put((g) => { g.done[r.key] ||= {}; g.done[r.key][k] = Math.max(g.done[r.key][k] || 0, stars); });
  const d = decks().find((x) => x.id === r.deck), ps = packs(d.items), up = r.step < 5 ? [r.p, r.step + 1] : r.p + 1 < ps.length ? [r.p + 1, 1] : null, said = [...new Set(r.said)], can = said.length >= 2 && S.logs[S.today]?.status !== 'done';
  const draw = () => fillEl($('gameBody'), h('article', { class: 'panel gamepanel gresult' }, h('p', { class: 'gstars', role: 'img', 'aria-label': `별 ${stars}개` }, [1, 2, 3].map((i) => h('span', { class: i <= stars ? 'on' : '' }, '★'))), h('h2', {}, r.step === 5 ? `${r.p + 1}층을 다 올랐어요!` : `${r.step}단계를 올랐어요!`), h('p', { class: 'muted' }, r.step === 5 ? (r.made ? `내 문장 ${r.made}개를 새로 만들었어요.` : '다음에는 한 문장만 바꿔 보세요.') : r.wrong ? '헷갈린 문장도 끝까지 맞혔어요.' : '한 번에 다 맞혔어요.'),
    play?.saved ? h('div', { class: 'note' }, h('p', {}, '오늘 영어로 기록했어요.'), btn('카톡에 올리기', () => share(shareText(S.logs[S.today])), 'primary')) : can && h('div', { class: 'note' }, h('p', {}, '방금 말한 문장으로 오늘 영어를 끝낼 수 있어요.'), btn('오늘 영어로 기록', record, 'primary')),
    h('div', { class: 'actions center' }, up && btn(`다음: ${up[0] !== r.p ? `${up[0] + 1}층 ` : ''}${STEPS[up[1] - 1].name}`, () => { floor = up[0]; begin(d, up[0], up[1]); }, can ? 'secondary' : 'primary'), btn('한 번 더', () => begin(d, r.p, r.step)), btn('계단 보기', () => { play = null; floor = null; drawStairs(); }))));
  const record = async () => {
    const full = said.length >= minFor(S.me.mode), log = { status: 'done', mode: full ? S.me.mode : 'starter', category: r.deck === 'gmp' ? '팝송 · GMP' : '생활 영어', topic: (r.deck === 'gmp' ? `Good Morning Pops · ${r.title}` : `말하기 계단 ${r.p + 1}층`).slice(0, 120), sentences: said.slice(0, 6).join('\n'), voice: true, shared: !!local.get('shareDefault') };
    const a = await saveLog(S.today, log); r.saved = true; toast(a === 'queued' ? '인터넷이 연결되면 자동으로 저장할게요.' : '오늘 영어, 끝! 잘하셨어요.'); draw();
  };
  draw();
}

/* 5단계 안내 */
export const myLevel = () => G().level || { starter: 1, builder: 3, challenger: 5 }[S.me.mode] || 1;
export async function setLevel(n) { const g = GUIDE[n - 1], r = await api('PUT', '/me', { mode: g.mode }); S.me = { ...S.me, ...r.me }; put((x) => { x.level = n; }); }
export function renderGuide(nav) {
  const mine = myLevel();
  fillEl($('guideBody'), h('article', { class: 'panel levelcall' }, h('p', {}, h('b', {}, '어느 단계인지 모르겠다면'), h('small', {}, '생활 영어와 사업 영어로 알아봐요.')), btn('레벨 테스트', () => nav('level'), 'primary')), h('ol', { class: 'guide' }, GUIDE.map((g) => h('li', { class: g.n === mine ? 'me' : '' }, h('div', { class: 'gnum', 'aria-hidden': 'true' }, g.n), h('div', {}, h('h2', {}, `${g.n}단계 ${g.name}`, g.n === mine && h('span', { class: 'pill' }, '내 단계')), h('p', { class: 'muted' }, g.who), h('p', { class: 'gtoday' }, g.today), h('p', { class: 'small-text' }, `하루 ${g.time} · 인증 ${g.cert}`), h('p', { class: 'small-text muted' }, g.n < 5 ? `${g.up} 다음 단계로` : g.up), g.n !== mine && btn('이 단계로 하기', async () => { await setLevel(g.n); renderGuide(nav); toast(`${g.n}단계로 바꿨어요. 오늘 화면의 문장 수도 맞췄어요.`); }))))),
    h('article', { class: 'panel' }, h('h2', {}, '모두에게 같은 약속'), h('ul', { class: 'simple' }, ['월요일부터 금요일까지, 하루 한 번 올려요. 주말과 공휴일은 자율이에요.', '맨 위에 날짜와 영어 이름을 적어요.', '기준은 네 문장이에요. 1·2단계는 두 문장도 인정해요.', '못 한 날은 그 주 일요일 밤까지 채울 수 있어요.', '끝내 못 한 평일은 하루 2,000원을 기여금으로 내요. 쉰다고 알린 날은 빼요.', '월회비는 2027년 1월부터 한 달 10,000원이에요.', '틀려도 괜찮아요. 고쳐 주기는 상대가 원할 때 한 가지씩만 해요.'].map((x) => h('li', {}, x))), h('div', { class: 'actions' }, btn('오늘 영어 하러 가기', () => nav('home'), 'primary'), btn('게임으로 연습하기', () => nav('game')))));
}
