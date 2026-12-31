// 오늘 한 화면: 듣고 → 채우고 → 말하고 → 끝.
import { $, h, fillEl, S, act, btn, toast, speak, share, saveLog, refresh, api, local, sheet, closeSheet, field, formatDay, holidays, dayTitle, isRestful } from './core.js';
import { cardFor, fill } from '../shared/content.js';
import { MODES, minFor, weekProgress, makeupDays, isWeekend, lines, sceneForDate, addDays } from '../shared/rules.js';
import { scramble } from '../shared/coach.js';
import { recorderBox } from './recorder.js';
import { noteBox } from './note.js';
import { trainCard, afterCard, shareLines } from './train.js';
let form = null, date = null, extra = false, light = false, go = () => {};
export const setGo = (f) => { go = f; };
const blank = (d) => ({ words: [], voice: false, own: '', mode: S.me.mode, d });
function load(d) { const v = local.get('today:' + d); form = v && v.d === d ? { ...blank(d), ...v } : blank(d); }
const sentencesOf = (card, min) => card.rows.slice(0, min).map((r, i) => (form.words[i]?.trim() ? fill(r.en, form.words[i]) : '')).filter(Boolean);
export const shareText = (l) => `📘 EN Club | ${l.date} ${S.me.name}\n${l.topic || l.category}\n\n${shareLines(l) || lines(l.sentences).map((x, i) => `${i + 1}. ${x}`).join('\n')}${l.question ? `\n\n💬 ${l.question}` : ''}\n${l.voice ? '🎙 말하기 완료(스스로 표시)' : '🎙 음성은 따로 올릴게요'}`;

export function renderToday() {
  if (!S.data) return; date ??= S.today; if (date > S.today) date = S.today; if (!form || form.d !== date) load(date); form.mode = S.me.mode;
  const root = $('todayCard'), log = S.logs[date], w = weekProgress(S.logs, holidays(), S.today), st = Object.values(S.logs).filter((l) => l.status === 'done').length;
  $('hello').textContent = `${S.me.name}님, ${hello()}`; $('todayLabel').textContent = formatDay(S.today) + (dayTitle(S.today) ? ' · ' + dayTitle(S.today).title : '');
  $('notice').classList.toggle('hidden', !S.data.club.notice); $('notice').textContent = S.data.club.notice;
  fillEl($('weekDots'), w.days.map((d) => h('button', { type: 'button', class: 'day-dot ' + d.state, disabled: !['done', 'open', 'today'].includes(d.state), 'aria-label': `${d.name}요일 ${LABEL[d.state]}`, 'aria-pressed': String(d.date === date), onclick: () => { date = d.date; extra = light = false; renderToday(); } }, h('span', {}, d.name), h('i', {}, MARK[d.state]))));
  $('weekText').textContent = w.target ? (w.done >= w.target ? '이번 주를 다 채웠어요!' : `이번 주 ${w.done}/${w.target}일`) : '이번 주는 쉬는 주예요'; $('streakText').textContent = st > 1 ? `모두 ${st}일 함께했어요` : '';
  if (log?.status === 'done' && !extra) return doneCard(root, log);
  if (log?.status === 'rest' && !extra) return calm(root, '오늘은 쉬는 날로 해 두었어요', '푹 쉬고, 내일 한 문장으로 다시 만나요.');
  if (log?.status === 'rest_review' && !extra) return calm(root, '휴식을 확인하고 있어요', '운영진이 확인하면 목표에서 빠져요. 그동안 연습해도 괜찮아요.');
  if (date === S.today && isRestful(date) && !extra) { const mk = makeupDays(S.logs, holidays(), S.today); return calm(root, isWeekend(date) ? '주말은 쉬어도 좋아요' : `${dayTitle(date)?.title || '공휴일'}, 푹 쉬세요`, mk.length ? `못 한 날은 일요일 밤까지 채울 수 있어요.` : '하고 싶을 때만 한 문장 해요.', mk.map((d) => btn(`${formatDay(d)} 채우기`, () => { date = d; renderToday(); }, 'primary'))); }
  if (light) return breath(root); const back = date !== S.today && btn('오늘로 돌아가기', () => { date = S.today; renderToday(); }, 'linkbtn');
  trainCard(root, date, { light: () => { light = true; renderToday(); $('todayCard').scrollIntoView({ block: 'start' }); }, more: [btn('내 문장 직접 쓰기', () => go('learn', { date }), 'linkbtn'), btn('카톡 글 붙여넣기', () => go('sync'), 'linkbtn')], rest: [btn('오늘은 쉴래요', restSheet, 'linkbtn'), back] });
}
const MARK = { done: '✓', rest: '–', review: '…', holiday: '휴', future: '', today: '', open: '' };
const LABEL = { done: '완료', rest: '휴식', review: '휴식 확인 중', holiday: '공휴일', future: '아직', today: '오늘', open: '채울 수 있어요' };
const hello = () => { const hr = +new Intl.DateTimeFormat('en', { hour: 'numeric', hour12: false, timeZone: 'Asia/Seoul' }).format(new Date()) % 24; return hr < 5 ? '늦은 시간이네요' : hr < 12 ? '좋은 아침이에요' : hr < 18 ? '오늘도 반가워요' : '하루 고생했어요'; };
function calm(root, title, text, more = []) { fillEl(root, h('div', { class: 'breath calm' }, ring(1, '쉼'), h('h1', {}, title), h('p', {}, text), h('div', { class: 'actions center' }, more, btn('그래도 한 문장 할래요', () => { extra = true; renderToday(); }, more.length ? 'secondary' : 'primary')))); }
function ring(p, label) { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 72 72'); s.setAttribute('class', 'ring'); s.setAttribute('aria-hidden', 'true'); const L = 2 * Math.PI * 31; for (const c of ['r0', 'r1']) { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', 36); e.setAttribute('cy', 36); e.setAttribute('r', 31); e.setAttribute('class', c); if (c === 'r1') { e.setAttribute('stroke-dasharray', L); e.setAttribute('stroke-dashoffset', L * (1 - p)); } s.append(e); } return h('div', { class: 'ringwrap' }, s, h('span', {}, label)); }

function breath(root) {
  const card = cardFor(date), min = minFor(form.mode), makeup = date !== S.today;
  const save = () => { local.set('today:' + date, form); update(); };
  const say = h('button', { type: 'button', class: 'saybtn', onclick: () => { form.voice = !form.voice; save(); } });
  const finish = h('button', { type: 'button', class: 'primary big', id: 'finish' });
  const ringBox = h('div');
  const rows = card.rows.slice(0, min).map((r, i) => {
    const [a, b] = r.en.split('___'); const input = h('input', { type: 'text', maxlength: 80, value: form.words[i] || '', 'aria-label': `${r.ko} 빈칸`, placeholder: '눌러서 채우기', autocapitalize: 'off', autocomplete: 'off', enterkeyhint: 'next', lang: 'en', oninput: (e) => { form.words[i] = e.target.value; save(); } });
    const picks = r.picks.map((p) => h('button', { type: 'button', class: 'pick', onclick: () => { form.words[i] = p; input.value = p; save(); } }, p));
    const li = h('li', { class: 'line' }, h('div', { class: 'line-en' }, h('span', {}, a), input, h('span', {}, b)), h('div', { class: 'line-ko' }, h('small', {}, r.ko), h('button', { type: 'button', class: 'hear', 'aria-label': '듣기', onclick: () => speak(fill(r.en, form.words[i] || r.picks[0])) }, '🔊')), h('div', { class: 'picks' }, picks), noteBox(r.en));
    li.sync = () => { li.classList.toggle('ok', !!form.words[i]?.trim()); picks.forEach((p) => p.setAttribute('aria-pressed', String(p.textContent === form.words[i]?.trim()))); input.size = Math.min(26, Math.max(9, (form.words[i] || '').length + 1)); }; return li;
  });
  function update() {
    rows.forEach((r) => r.sync()); const got = sentencesOf(card, min).length, left = min - got; say.setAttribute('aria-pressed', String(form.voice)); say.textContent = form.voice ? '✓ 소리 내어 말했어요' : '소리 내어 말했어요';
    fillEl(ringBox, ring((got + (form.voice ? 1 : 0)) / (min + 1), left ? `${got}/${min}` : form.voice ? '완료!' : '말하기')); finish.disabled = !!left || !form.voice; finish.textContent = left ? `빈칸 ${left}개만 채우면 돼요` : form.voice ? '오늘 완료' : '이제 소리 내어 말해 보세요';
  }
  finish.onclick = act(async () => {
    const l = { status: 'done', mode: form.mode, category: '생활 영어', topic: card.title, sentences: sentencesOf(card, min).join('\n'), voice: true, shared: !!local.get('shareDefault') };
    const r = await saveLog(date, l); extra = false; toast(r === 'queued' ? '인터넷이 연결되면 자동으로 저장할게요.' : '오늘 영어, 끝! 잘하셨어요.'); renderToday(); $('todayCard').scrollIntoView({ block: 'start' });
  });
  fillEl(root, h('div', { class: 'breath' },
    h('div', { class: 'breath-head' }, ringBox, h('div', {}, h('p', { class: 'breath-kick' }, makeup ? `${formatDay(date)} 채우기` : `오늘의 영어 · 약 ${form.mode === 'starter' ? 1 : 2}분`), h('h1', {}, card.title))),
    h('ol', { class: 'linelist' }, rows), h('div', { class: 'sayrow' }, btn('전체 듣기', () => speak(card.rows.slice(0, min).map((r, i) => fill(r.en, form.words[i] || r.picks[0])).join(' ')), 'secondary'), say),
    h('details', { class: 'recwrap' }, h('summary', {}, '내 목소리 녹음해서 들어보기'), recorderBox(() => date, () => { form.voice = true; save(); })), finish,
    h('div', { class: 'breath-more' }, btn('훈련으로 돌아가기', () => { light = false; renderToday(); }, 'linkbtn'), btn('내 문장 직접 쓰기', () => go('learn', { date, sentences: sentencesOf(card, min).join('\n'), mode: form.mode, topic: card.title }), 'linkbtn'), btn('카톡 글 붙여넣기', () => go('sync'), 'linkbtn'), btn('오늘은 쉴래요', restSheet, 'linkbtn'), makeup && btn('오늘로 돌아가기', () => { date = S.today; renderToday(); }, 'linkbtn'))));
  update();
}
function doneCard(root, log) {
  const mk = makeupDays(S.logs, holidays(), S.today).filter((d) => d !== date), rv = S.data.reviews[0], sc = sceneForDate(date);
  fillEl(root, h('div', { class: 'breath done' }, h('div', { class: 'breath-head' }, ring(1, '✓'), h('div', {}, h('p', { class: 'breath-kick' }, date === S.today ? '오늘의 영어' : formatDay(date)), h('h1', {}, date === S.today ? '오늘 영어, 끝!' : '채웠어요!'))),
    log.waiting && h('p', { class: 'feedback' }, '인터넷이 연결되면 자동으로 저장돼요.'), h('ul', { class: 'mylines' }, lines(log.sentences).map((s) => h('li', {}, h('span', { lang: 'en' }, s), h('button', { type: 'button', class: 'hear', 'aria-label': '듣기', onclick: () => speak(s) }, '🔊'), noteBox(s)))),
    h('div', { class: 'actions' }, btn('카톡에 올리기', () => share(shareText(log)), 'primary'), btn('고치기', () => go('learn', { date }), 'secondary')), afterCard(date),
    (rv || mk.length > 0 || (sc > 0 && !S.up.has(sc))) && h('div', { class: 'breath-more' }, !!rv && btn('30초 복습하기', () => reviewSheet(), 'linkbtn'), sc > 0 && !S.up.has(sc) && btn(`UP 장면 ${sc}도 봤어요`, async () => { await api('PUT', '/up/' + sc, { done: true }); S.up.add(sc); toast('UP 장면을 체크했어요.'); renderToday(); }, 'linkbtn'), mk.map((d) => btn(`${formatDay(d)}도 채우기`, () => { date = d; renderToday(); }, 'linkbtn')))));
}
export function restSheet() {
  const from = h('input', { type: 'date', value: S.today, max: addDays(S.today, 60) }), to = h('input', { type: 'date', value: S.today, max: addDays(S.today, 60) }), why = h('select', {}, ['업무 · 출장', '가족', '건강', '개인 사정'].map((x) => h('option', {}, x)));
  from.onchange = () => { if (to.value < from.value) to.value = from.value; };
  const send = async (a, b) => { const r = await api('POST', '/rest', { from: a, to: b, reason: why.value }); closeSheet(); await refresh(); toast(r.saved.some((x) => x.status === 'rest_review') ? '늦게 알린 날은 운영진이 확인해요.' : '쉬는 날로 해 두었어요. 편히 쉬세요.'); };
  sheet('쉬어가기', h('p', {}, '쉬는 날은 목표에서 빠져요. 기여금과도 상관없어요.'), field('이유', why), h('div', { class: 'actions' }, btn('오늘 하루 쉬기', () => send(S.today, S.today), 'primary')), h('details', {}, h('summary', {}, '출장처럼 여러 날 쉬기'), h('div', { class: 'formrow' }, field('첫날', from), field('마지막 날', to)), btn('이 기간 쉬기', () => send(from.value, to.value), 'secondary')));
}
export function reviewSheet() {
  const r = S.data.reviews[0]; if (!r) { closeSheet(); return toast('오늘 복습은 모두 끝났어요.'); }
  const words = scramble(r.sentence), picked = []; const ans = h('p', { class: 'answer', 'aria-live': 'polite' }), toks = h('div', { class: 'tokens' }), fb = h('p', { class: 'feedback', 'aria-live': 'polite' });
  const draw = () => { ans.textContent = picked.map((i) => words[i]).join(' ') || '단어를 순서대로 눌러 주세요.'; fillEl(toks, words.map((w, i) => h('button', { type: 'button', class: 'token', disabled: picked.includes(i), onclick: () => { picked.push(i); draw(); if (picked.length === words.length) check(); } }, w))); };
  let first = true; const check = async () => { const ok = ans.textContent === r.sentence; fb.classList.toggle('error', !ok); fb.textContent = ok ? '맞았어요!' : '순서가 조금 달라요. 다시 해 볼까요?'; try { if (first) { first = false; await api('POST', '/reviews/' + r.id, { correct: ok }); } if (ok) { speak(r.sentence); S.data.reviews.shift(); next.classList.remove('hidden'); } } catch (e) { toast(e.message); } };
  const next = btn('다음', () => (S.data.reviews.length ? reviewSheet() : (closeSheet(), renderToday())), 'primary hidden'); draw();
  sheet('내가 썼던 문장', ans, toks, fb, h('div', { class: 'actions' }, btn('처음부터', () => { picked.length = 0; fb.textContent = ''; draw(); }, 'secondary'), btn('정답 듣기', () => speak(r.sentence), 'secondary'), next));
}
export const resetDay = () => { light = false; if (date !== S.today) { date = S.today; extra = false; } };
