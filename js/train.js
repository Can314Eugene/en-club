// 말하기 훈련: 지난 문장 꺼내기 → 오늘 훈련 → 내 문장 남기기 → 덮고 말하기. 진행은 이 기기에 저장합니다.
import { $, h, fillEl, S, btn, toast, speak, hush, share, saveLog, local, field, formatDay } from './core.js';
import { SCENES, KINDS, DAY, level, planFor, judge, compare, hasFrag, emptyTrain, addToBank, pickDue, graded, seedFrom, cleanTrain, mergeTrain, suggest, monthStats, mmdd } from '../shared/train.js';
import { GUIDE, hint } from '../shared/game.js';
import { minFor, lines, addDays } from '../shared/rules.js';
import { coachLine } from '../shared/coach.js';
import { myLevel, setLevel } from './game.js';
import { startVoice, measure, factText } from './voice.js';
import { markDue } from './marks.js';
let go = () => {}, ses = null, tick = null, live = null, urls = [], look = null;
export const setGo = (f) => { go = f; };
const T = () => { const v = local.get('train'); return v && Array.isArray(v.bank) && v.days ? v : emptyTrain(); };
const put = (fn) => { const t = T(); fn(t); local.set('train', t); };
export const bankNow = () => T().bank;
export const bankAdd = (items) => put((t) => { t.bank = addToBank(t.bank, items, S.today); });
/** 기록에서 온 문장도 다시 만날 수 있게 넣습니다. 너무 짧거나 긴 문장, 두 달이 넘은 문장은 뺍니다. */
export const bankSeed = (rows) => put((t) => { const old = addDays(S.today, -60); for (const x of rows) { const n = x.en.split(/\s+/).length; if (n >= 3 && n <= 18 && x.from >= old) t.bank = addToBank(t.bank, [{ en: x.en, ko: x.ko, own: x.cat === 'mine' }], x.from); } });
export const bankGrade = (en, ok) => put((t) => { t.bank = graded(t.bank, en, ok, S.today); });
export const trainData = () => local.get('train') || undefined;
export function restoreTrain(v) { if (v) local.set('train', mergeTrain(T(), cleanTrain(v))); }
function still() { clearInterval(tick); tick = null; const v = live; live = null; v?.stop(); hush(); }
export function leave() { still(); urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; if (ses) keep(); ses = null; }
const keep = () => { if (ses && !ses.practice) local.set('ses', { ...ses, voices: undefined }); };
const saved = (date) => { const v = local.get('ses'); return v?.date === date && v.day === S.today ? v : null; };

/* 오늘 화면의 카드 */
export function trainCard(root, date, { light, rest, more }) {
  const p = planFor(date), sc = SCENES[p.scene], k = KINDS[p.kind], old = saved(date), lv = myLevel();
  fillEl(root, h('div', { class: 'breath traincard' }, h('p', { class: 'breath-kick' }, `${p.label} · ${date === S.today ? '오늘은' : formatDay(date)} ${k.name}`), h('h1', {}, sc.title), h('p', { class: 'trainlong' }, k.long),
    btn(old ? '하던 훈련 이어서 하기' : `오늘 훈련 시작 · ${GUIDE[lv - 1].time}`, () => (old ? resume(old) : begin({ date })), 'primary big'), h('div', { class: 'sayrow' }, btn('바쁜 날 1분', () => begin({ date, quick: true }), 'secondary'), btn('빈칸으로 가볍게', light, 'secondary')),
    h('div', { class: 'breath-more' }, btn(`내 단계 ${lv} · ${GUIDE[lv - 1].name}`, () => go('guide'), 'linkbtn'), rest), h('details', { class: 'othermenu' }, h('summary', {}, '다른 방법'), h('div', { class: 'breath-more' }, btn('이번 주 훈련 보기', () => go('train'), 'linkbtn'), more))));
}
/** 오늘을 마친 카드에 붙일 것: 단계 권하기, 목소리 남기기 */
export function afterCard(date) {
  const box = h('div', { class: 'aftertrain' }), t = T(), n = myLevel(), s = t.days[date] ? suggest(t.days, n) : null;
  if (s) box.append(h('div', { class: 'note' }, h('p', {}, s.to > n ? `보기 없이도 ${Math.round(s.rate * 100)}%가 바로 나왔어요. ${s.to}단계에 도전해 볼까요?` : `요즘 조금 어려우셨죠? ${s.to}단계에서 자신감을 채워도 좋아요.`), btn(`${s.to}단계로 바꾸기`, async () => { await setLevel(s.to); toast(`${s.to}단계로 바꿨어요.`); box.firstChild.remove(); }, 'primary')));
  if (date === S.today && !t.days[date]) box.append(btn('오늘 훈련도 해 보기', () => begin({ date }), 'secondary'));
  if (date === S.today) markDue().then((m) => m && box.append(btn(m, () => go('records', { marks: true }), 'linkbtn'))); return box;
}
export const againOf = (date) => T().days[date]?.again || [];
export function statLine(month) { const m = monthStats(T().days, month); return m.days ? { again: `${m.again}일`, hit: m.tried ? `${m.hit}/${m.tried}` : '기록 전' } : null; }

/* 훈련 안내 */
export function openTrain() { ses ? draw() : overview(); }
function overview() {
  const p = planFor(S.today), i = look ?? p.scene, sc = SCENES[i], lv = myLevel(), done = S.logs[S.today]?.status === 'done';
  fillEl($('trainBody'), h('article', { class: 'panel gamepanel' }, h('div', { class: 'decktabs weektabs', role: 'group', 'aria-label': '장면 고르기' }, SCENES.map((x, j) => h('button', { type: 'button', 'aria-label': `${j + 1}주 ${x.title}`, 'aria-pressed': String(j === i), onclick: () => { look = j; overview(); } }, `${j + 1}주`))),
    h('h2', {}, sc.title), h('p', { class: 'muted' }, sc.goal), h('ul', { class: 'keylist' }, sc.keys.map((k) => h('li', {}, h('div', {}, h('b', { lang: 'en' }, k.pat), h('span', {}, k.ko)), h('button', { type: 'button', class: 'hear', 'aria-label': `${k.ex} 듣기`, onclick: () => speak(k.ex) }, '🔊')))),
    h('h3', {}, `다섯 가지 훈련 · ${lv}단계`), h('ol', { class: 'daylist' }, KINDS.map((k, j) => h('li', { class: i === p.scene && j === p.kind ? 'now' : '' }, h('span', { class: 'dayname' }, DAY[j]), h('div', {}, h('b', {}, k.name), h('small', {}, k.does)), btn('연습', () => begin({ date: S.today, scene: i, kind: j, practice: true }), 'quiet small', { 'aria-label': `${DAY[j]} ${k.name} 연습` })))),
    h('p', { class: 'muted small-text' }, '‘연습’은 기록에 남지 않아요. 마음껏 눌러 보세요.'), h('div', { class: 'actions' }, btn(done ? '오늘 화면으로' : '오늘 훈련 하러 가기', () => go('home'), 'primary'), btn('내 단계 바꾸기', () => go('guide')))));
}

/* 한 번의 훈련 */
let tries = 0;
function begin({ date, quick = false, practice = false, scene, kind }) {
  const t = T(), p = planFor(date), n = myLevel(), si = scene ?? p.scene, { news, again } = level(n), need = news + again;
  if (!t.bank.length && !practice) { put((x) => { for (const s of seedFrom(Object.values(S.logs), S.today)) x.bank = addToBank(x.bank, [{ en: s.en, own: true }], s.from); }); }
  const recall = practice ? [] : pickDue(T().bank, S.today, quick ? need : again, true).map((x) => ({ en: x.en, ko: x.ko, own: x.own, from: x.from }));
  if (quick) recall.push(...spare(SCENES[si], n, recall, need - recall.length));
  ses = { day: S.today, date, quick, practice, scene: si, kind: kind ?? p.kind, level: n, turn: practice ? tries++ : p.turn, step: 'recall', recall, got: [], items: [], news: [], text: [], pick: [], hit: 0, tried: 0, round: 0, paired: false, need };
  if (location.hash !== '#train') go('train'); if (!recall.length) ses.step = 'main'; keep(); draw();
}
function resume(v) { ses = { ...v, pick: v.pick || [] }; go('train'); }
/** 지난 문장이 모자란 날에 채울 이번 주 문장. 이미 말한 것과 겹치지 않게 고릅니다. */
function spare(scene, n, have, count) { const out = [], used = (en) => [...have, ...out].some((y) => compare(y.en, en).ratio > 0.95), keys = scene.keys.filter((k) => !have.some((y) => hasFrag(y.en, k.frag))); for (const x of [...keys.map((k) => ({ en: k.ex, ko: k.exko })), ...scene.say[n - 1]]) if (out.length < count && !used(x.en)) out.push({ en: x.en, ko: x.ko, fresh: true }); return out; }
const sc = () => SCENES[ses.scene], lv = () => level(ses.level), take = (all, n) => Array.from({ length: n }, (_, i) => all[(ses.turn * n + i) % all.length]);
const to = (step) => { ses.step = step; keep(); draw(); };
function draw() { still(); if (!$('trainBody')) return; ({ recall: recallStep, main: [keyStep, sayStep, roundStep, pairStep, askStep][ses.kind], write: writeStep, final: finalStep })[ses.step](); }
function frame(kick, tip, body, foot, part = 0) {
  const list = ses.quick ? ['recall', 'final'] : ['recall', 'main', 'final'], i = list.indexOf(ses.step === 'write' ? 'main' : ses.step), bar = h('div'); bar.style.width = ((i + Math.min(0.95, part)) / list.length) * 100 + '%'; const k = h('p', { class: 'breath-kick', tabindex: '-1' }, kick);
  fillEl($('trainBody'), h('article', { class: 'panel gamepanel play' }, h('div', { class: 'ghead' }, h('button', { type: 'button', class: 'xbtn', 'aria-label': '그만하기', onclick: () => { const home = !ses.practice; leave(); home ? go('home') : overview(); } }, '✕'), h('div', { class: 'bar' }, bar), ses.practice && h('span', { class: 'pill' }, '연습')), k, tip && h('p', { class: 'gtip' }, tip), h('div', { class: 'gq' }, body), h('div', { class: 'gfoot' }, foot)));
  k.focus({ preventScroll: true }); if ($('train').getBoundingClientRect().top < 0) $('train').scrollIntoView({ block: 'start' });
}
const dictate = (value, label, oninput) => h('textarea', { rows: 2, maxlength: 200, lang: 'en', value: value || '', 'aria-label': label, autocapitalize: 'sentences', autocomplete: 'off', placeholder: '자판의 🎤로 말해도 돼요', oninput });

/** 우리말만 보고 말하기. done(바로 나왔는지, 적은 문장, 판정) */
function promptCard({ kick, tip, item, keys, part, done }) {
  const wait = lv().wait, easy = ses.level <= 2, byHead = !item.ko || item.own, first = item.en.split(/\s+/).slice(0, 2).join(' ') + ' …', clock = h('p', { class: 'bigtime small', role: 'timer', 'aria-label': '생각할 시간' }, String(wait)), hintBox = h('p', { class: 'ghint', lang: 'en' }, byHead ? hint(item.en) : easy ? first : ''), area = dictate('', '말한 문장'), box = h('details', { class: 'typed' }, h('summary', {}, '적어서 맞춰 보기'), area), out = h('div', { class: 'judged', 'aria-live': 'polite' }), foot = h('div', { class: 'gfoot inner' });
  let used = byHead ? 2 : easy ? 1 : 0; const tipBtn = btn('힌트', () => { used++; hintBox.textContent = used === 1 ? first : hint(item.en); if (used > 1) tipBtn.disabled = true; }); tipBtn.disabled = byHead;
  const reveal = () => {
    clearInterval(tick); clock.remove(); hintBox.remove(); const said = area.value.trim(), j = said ? judge(said, item, keys) : null; area.disabled = true; if (!said) box.remove(); speak(item.en);
    fillEl(out, said && h('p', { class: 'feedback gamefb' + (j.ok ? '' : ' error') }, j.ok ? '좋아요, 통했어요!' : '밑줄 친 말만 더하면 돼요.'), h('p', { class: 'gen model', lang: 'en' }, said && !j.own ? j.words.map((x) => [h('span', { class: x.ok ? 'hit' : 'miss' }, x.w), ' ']) : item.en), h('div', { class: 'ghear' }, btn('🔊 다시 듣기', () => speak(item.en), 'secondary')));
    const end = (ok) => done(ok, said, j); fillEl(foot, j?.ok ? btn('다음', () => end(true), 'primary big') : [btn('바로 나왔어요', () => end(true), j ? 'secondary' : 'primary'), btn('막혔어요', () => end(false), j ? 'primary' : 'secondary')]); foot.querySelector('button').focus({ preventScroll: true });
  };
  fillEl(foot, btn('정답 보기', reveal, 'primary'), tipBtn);
  frame(kick, tip, [item.q && h('div', { class: 'ghear' }, btn('🔊 ' + item.q, () => speak(item.q), 'secondary')), h('p', { class: 'gko big' }, item.ko || '예전에 내가 쓴 문장이에요.'), hintBox, clock, box, out], foot, part);
  if (item.q) speak(item.q); const t0 = Date.now(); tick = setInterval(() => { const n = wait - Math.floor((Date.now() - t0) / 1000); clock.textContent = n > 0 ? n : '지금 말해 보세요'; clock.classList.toggle('go', n <= 0); if (n <= 0) clearInterval(tick); }, 200);
}
function recallStep() {
  const i = ses.got.length, x = ses.recall[i]; if (!x) return to(ses.quick ? 'final' : 'main');
  promptCard({ kick: `${x.fresh ? '이번 주 문장' : '지난 문장'} ${i + 1}/${ses.recall.length}`, tip: x.fresh ? '영어로 말해 보세요.' : `${mmdd(x.from)}에 쓴 문장이에요. 영어로 말해 보세요.`, item: x, keys: [], part: i / ses.recall.length, done: (ok) => {
    ses.tried++; if (ok) ses.hit++; ses.got.push({ ...x, from: x.from || ses.date, ok }); if (!x.fresh && !ses.practice) put((t) => { t.bank = graded(t.bank, x.en, ok, S.today); }); keep(); draw();
  } });
}

/** 적은 문장을 살펴 오늘 문장으로 받습니다. 고칠 것이 있으면 그 말을 돌려줍니다. */
function accept(rows, need) {
  const got = rows.map((x) => ({ ...x, said: String(x.said || '').trim().replace(/\s+/g, ' ') })).filter((x) => x.said); if (got.length < need) return `${need - got.length}문장만 더 적어 주세요.`;
  if (got.some((x) => /[가-힣]/.test(x.said) || x.said.split(' ').length < 3)) return '영어 단어 세 개 이상으로 적어 주세요.'; const off = got.find((x) => x.frag && !hasFrag(x.said, x.frag)); if (off) return `‘${off.en}’ 표현을 넣어 주세요.`; if (got.some((x) => x.eg && compare(x.said, x.eg).ratio === 1)) return '예문과 똑같아요. 한 군데만 바꿔 보세요.';
  ses.news = got.map((x) => { const c = coachLine(x.said); return { en: c.improved, ko: x.cue, own: true, why: c.changed ? c.notes[0]?.why : '' }; }); to('final'); return '';
}
const errorLine = () => h('p', { class: 'feedback error', 'aria-live': 'polite' });
/* 월: 담기. 표현을 골라 뒷말만 바꿉니다. */
function keyStep() {
  const need = lv().news, fb = errorLine(), areas = [];
  const cards = sc().keys.map((k, i) => { const on = ses.pick.includes(i), area = on && dictate(ses.text[i] ?? k.pre, k.pat, (e) => { ses.text[i] = e.target.value; keep(); }); areas[i] = area; return h('li', { class: on ? 'on' : '' }, h('div', { class: 'study-en' }, h('b', { lang: 'en' }, k.pat), h('button', { type: 'button', class: 'hear', 'aria-label': `${k.ex} 듣기`, onclick: () => speak(k.ex) }, '🔊')), h('p', {}, k.ko), h('p', { class: 'eg', lang: 'en' }, k.ex), on ? area : btn('이 표현으로 말하기', () => { ses.pick = [...ses.pick, i].slice(-need); keep(); draw(); [...$('trainBody').querySelectorAll('textarea')].find((a) => a.getAttribute('aria-label') === k.pat)?.focus(); }, 'secondary')); });
  frame('핵심 표현', `듣고 따라 말한 뒤, ${need === 1 ? '하나' : '둘'}를 골라 뒷말을 내 일로 바꿔요.`, [h('ul', { class: 'keycards' }, cards), fb], ses.pick.length > 0 && btn('다 적었어요', () => { fb.textContent = accept(ses.pick.map((i) => { const k = sc().keys[i]; return { en: k.pat, said: areas[i].value.trim() === k.pre.trim() ? '' : areas[i].value, cue: `${k.ko} (내 문장)`, frag: k.frag, eg: k.ex }; }), need); }, 'primary big'));
}
/* 화: 꺼내기 */
function sayStep() {
  const all = take(sc().say[ses.level - 1], lv().says), i = ses.items.length; if (i >= all.length) { ses.news = [...ses.items].sort((a, b) => b.ok - a.ok).slice(0, lv().news).map(({ en, ko }) => ({ en, ko })); return to('final'); }
  const x = all[i];
  promptCard({ kick: `꺼내기 ${i + 1}/${all.length}`, tip: x.q ? '질문을 듣고 영어로 답해 보세요.' : '영어로 말해 보세요.', item: x, keys: sc().keys, part: i / all.length, done: (ok, said, j) => { ses.tried++; if (ok) ses.hit++; ses.items.push({ en: j?.own ? coachLine(said).improved : x.en, ko: x.ko, ok }); if (!ses.practice) put((t) => { t.bank = addToBank(t.bank, [{ en: x.en, ko: x.ko }], S.today); }); keep(); draw(); } });
}
/* 수: 세 번 말하기 */
const heard = () => (ses.voices || []).some(Boolean) && h('div', { class: 'roundlist' }, ses.voices.map((v, i) => v && h('div', { class: 'mark-card' }, h('b', {}, `${i + 1}번째 · ${lv().rounds[i]}초`), h('audio', { controls: true, src: v.url }), h('small', {}, factText(v.fact)))));
function roundStep() {
  const t = sc().talk, secs = lv().rounds, r = ses.round, n = ses.level, voices = (ses.voices ||= []); if (r >= 3) return to('write'); const twist = r && n === 4 ? '끝에 질문을 하나 붙이세요.' : r && n === 5 ? ['', '바쁜 사람에게 말하듯 결론부터 말하세요.', '망설이는 사람을 설득하듯 말하세요.'][r] : '';
  const clue = h('ul', { class: 'clues' }, t.points.map((p, i) => h('li', {}, h('b', {}, p), n <= 3 && h('span', { lang: 'en' }, t.starts[i])))), clock = h('p', { class: 'bigtime', role: 'timer' }, secs[r]), foot = h('div', { class: 'gfoot inner' }), rec = h('input', { type: 'checkbox', checked: !!local.get('trainRec'), onchange: (e) => local.set('trainRec', e.target.checked) });
  const start = async () => {
    hush(); if (rec.checked) { live = await startVoice(); if (!live) toast('마이크를 쓸 수 없어 녹음 없이 시작할게요.'); if (!ses) return; } rec.disabled = true; const t0 = Date.now(); let over = false;
    const stop = async () => { if (over) return; over = true; clearInterval(tick); const v = live; live = null; if (v) { const blob = await v.stop(), url = URL.createObjectURL(blob); urls.push(url); const fact = await measure(blob); if (!ses) return; voices[r] = { url, fact }; } ses.round = r + 1; keep(); draw(); };
    tick = setInterval(() => { const left = secs[r] - Math.floor((Date.now() - t0) / 1000); clock.textContent = Math.max(0, left); clock.classList.toggle('go', left <= 5); if (left <= 0) stop(); }, 250); fillEl(foot, btn('여기까지', stop, 'primary big'));
  };
  fillEl(foot, btn(`${secs[r]}초 말하기 시작`, start, 'primary big'));
  frame(`${r + 1}번째 · ${secs[r]}초`, r ? '같은 이야기를 더 짧게 해 봐요.' : '틀려도 멈추지 말고 말해 봐요.', [h('p', { class: 'gko big' }, t.topic), twist && h('p', { class: 'note' }, twist), clue, clock, h('label', { class: 'check' }, rec, '녹음해서 견줘 보기')], foot, r / 4);
}
/* 목: 짝 통화 */
function pairStep() {
  const p = sc().pair, side = ses.side, pick = (s) => { ses.side = s; keep(); draw(); }, other = side === 'a' ? 'B' : 'A';
  if (!side) return frame('짝 통화', '짝과 카드를 하나씩 나눠요. 서로 자기 카드만 봐요.', [h('p', { class: 'gko big' }, p.goal), h('div', { class: 'sides' }, ['a', 'b'].map((s) => h('button', { type: 'button', class: 'side', onclick: () => pick(s) }, `${s.toUpperCase()} 카드 보기`)))], [], 0.1);
  const invite = () => share(`☎️ EN Club 짝 통화 | ${sc().title}\n저는 ${side.toUpperCase()} 카드를 볼게요. 대표님은 ${other} 카드를 골라 주세요.\n목표: ${p.goal}\n3분만 영어로 이야기해요!\n${location.origin}${location.pathname}#train`);
  const clock = h('p', { class: 'bigtime small', role: 'timer' }, '3:00'), run = btn('3분 재기', () => { run.disabled = true; const t0 = Date.now(); tick = setInterval(() => { const left = Math.max(0, 180 - Math.floor((Date.now() - t0) / 1000)); clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (!left) { clearInterval(tick); toast('3분이 지났어요. 마무리해 보세요.'); } }, 250); }), end = (paired) => { ses.paired = paired; to('write'); };
  frame('짝 통화', `목표: ${p.goal}`, [h('div', { class: 'sidecard' }, h('b', {}, `나는 ${side.toUpperCase()}`), h('ul', { class: 'simple' }, p[side].map((x) => h('li', {}, x)))), h('ul', { class: 'clues' }, sc().keys.map((k) => h('li', {}, h('b', { lang: 'en' }, k.pat), h('span', {}, k.ko)))), clock, h('div', { class: 'actions center' }, run, btn('짝에게 보낼 글', invite)), h('p', { class: 'muted center' }, '짝이 없으면 혼자 두 사람 역할을 해 보세요.')], [btn('짝과 했어요', () => end(true), 'primary'), btn('혼자 했어요', () => end(false))], 0.5);
}
/* 금: 실전 */
function askStep() {
  const all = take(sc().ask[ses.level - 1], lv().asks), i = ses.items.length; if (i >= all.length) { const ready = ses.items.filter((x) => x.said).slice(0, lv().news).map((x) => ({ said: x.said, cue: `질문에 답하기: ${x.q}` })); if (accept(ready, lv().news)) to('write'); return; }
  const x = all[i], text = h('div', { class: 'hidden' }, h('p', { class: 'gen', lang: 'en' }, x.q), h('p', { class: 'muted' }, x.ko)), out = h('div', { class: 'judged' }), foot = h('div', { class: 'gfoot inner' }), show = () => text.classList.remove('hidden');
  const answered = () => { show(); const area = dictate('', '내 대답'), end = (ok) => { ses.tried++; if (ok) ses.hit++; const said = area.value.trim(); ses.items.push({ q: x.q, said, ok }); if (said) ses.text.push(said); keep(); draw(); }; fillEl(out, h('p', { class: 'flabel' }, '이렇게 답해도 돼요'), h('div', { class: 'study-en' }, h('p', { class: 'gen model', lang: 'en' }, x.a), h('button', { type: 'button', class: 'hear', 'aria-label': '답 듣기', onclick: () => speak(x.a) }, '🔊')), field('내 대답 적기 (선택)', area)); fillEl(foot, btn('바로 답했어요', () => end(true), 'primary'), btn('막혔어요', () => end(false))); foot.firstChild.focus({ preventScroll: true }); };
  fillEl(foot, btn('대답했어요', answered, 'primary'), btn('글자로 보기', show));
  frame(`돌발 질문 ${i + 1}/${all.length}`, '듣고 바로 영어로 답해 보세요.', [h('div', { class: 'ghear' }, btn('🔊 다시 듣기', () => speak(x.q), 'secondary'), btn('천천히', () => speak(x.q, 0.6), 'secondary')), text, out], foot, i / all.length); speak(x.q);
}

/* 내 문장 남기기 */
function writeStep() {
  const need = lv().news, about = [, , sc().talk.topic, sc().pair.goal, sc().title][ses.kind], fb = errorLine(), areas = Array.from({ length: need }, (_, i) => dictate(ses.text[i], `내 문장 ${i + 1}`, (e) => { ses.text[i] = e.target.value; keep(); }));
  frame('내 문장 남기기', `방금 말한 것 중 ${need === 1 ? '한' : '두'} 문장만 적어요.${lv().ask ? ' ' + lv().ask : ''}`, [heard(), h('div', { class: 'writes' }, areas), h('details', {}, h('summary', {}, '표현 보기'), h('ul', { class: 'clues' }, sc().keys.map((k) => h('li', {}, h('b', { lang: 'en' }, k.pat), h('span', {}, k.ko))))), fb], btn('다 적었어요', () => { fb.textContent = accept(areas.map((a) => ({ said: a.value, cue: `${about}: 내가 한 말` })), need); }, 'primary big'), 0.9);
}

/* 덮고 말하기 */
function picked() { if (ses.quick) return ses.got.map((x) => ({ ...x, again: !x.fresh })); const list = [...ses.news, ...ses.got.map((x) => ({ ...x, again: true }))]; return [...list, ...spare(sc(), ses.level, list, ses.need - list.length)]; }
function finalStep() {
  const list = picked(), ask = h('input', { maxlength: 180, lang: 'en', value: ses.ask ?? sc().share[ses.kind % 3], 'aria-label': '모임에 던질 질문', oninput: (e) => { ses.ask = e.target.value; } }); let open = false;
  const rows = list.map((x) => h('li', {}, h('span', { class: 'en', lang: 'en' }), h('small', {}, x.again ? `${mmdd(x.from)} 문장 다시` : x.fresh ? x.ko : x.why ? `다듬었어요: ${x.why}` : ''))), peek = btn('글자 보기', () => { open = !open; paint(); }, 'secondary');
  const paint = () => { rows.forEach((r, i) => { r.firstChild.textContent = open ? list[i].en : hint(list[i].en); }); peek.textContent = open ? '다시 덮기' : '글자 보기'; };
  paint(); frame('덮고 말하기', '첫 글자만 보고 소리 내어 말해 보세요.', [h('ol', { class: 'finallist' }, rows), h('div', { class: 'ghear' }, peek), !ses.practice && h('details', { class: 'typed' }, h('summary', {}, '카톡 글에 넣을 질문'), ask)], btn(ses.practice ? '말했어요, 연습 끝' : '말했어요, 오늘 완료', finish, 'primary big'), 0.5);
}
async function finish() {
  const s = ses, list = picked(), scene = sc(); if (s.practice) { leave(); overview(); return toast('연습을 마쳤어요. 기록에는 남기지 않았어요.'); }
  const sentences = [...new Set(list.map((x) => x.en))], had = S.logs[s.date]?.status === 'done', mode = sentences.length >= minFor(S.me.mode) ? S.me.mode : 'starter';
  let r = ''; if (!had) r = await saveLog(s.date, { status: 'done', mode, category: '비즈니스 영어', topic: `${scene.title} · ${s.quick ? '2분 훈련' : KINDS[s.kind].name} · ${s.level}단계`, sentences: sentences.join('\n'), question: (s.ask ?? scene.share[s.kind % 3]).trim().slice(0, 180), voice: true, paired: !!s.paired, brave: !s.quick && (s.kind === 2 || s.kind === 4), shared: !!local.get('shareDefault') });
  put((t) => { t.bank = addToBank(t.bank, [...s.news, ...list.filter((x) => x.fresh)], S.today); t.days[s.date] = { kind: s.kind, quick: s.quick, level: s.level, again: had ? againOf(s.date) : list.filter((x) => x.again).map((x) => ({ en: x.en, from: x.from })), hit: s.hit, tried: s.tried }; });
  local.set('ses', null); ses = null; leave(); toast(had ? '훈련을 마쳤어요. 오늘 기록은 그대로 두었어요.' : r === 'queued' ? '인터넷이 연결되면 자동으로 저장할게요.' : s.quick ? '바쁜 날에도 해내셨네요!' : '오늘 훈련, 끝! 잘하셨어요.'); go('home');
}
/** 카톡에 올릴 글에서 지난 문장을 따로 묶어 보여 줍니다. */
export function shareLines(l) {
  const again = againOf(l.date), all = lines(l.sentences), old = all.filter((x) => again.some((a) => a.en === x)), fresh = all.filter((x) => !old.includes(x)); if (!old.length) return null; let n = 0; const num = (x) => `${++n}. ${x}`, from = [...new Set(old.map((x) => mmdd(again.find((a) => a.en === x).from)))].join(', ');
  return [...(fresh.length ? [['✨ New', ...fresh.map(num)].join('\n')] : []), [`🔁 Again (${from})`, ...old.map(num)].join('\n')].join('\n\n');
}
