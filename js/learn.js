import { LOCAL, $, h, fillEl, S, act, btn, toast, speak, share, saveLog, api, local, field, formatDay, confirmSheet, refresh } from './core.js';
import { MODES, CATEGORIES, minFor, englishLines, isDate, canComplete, studyProblem, lines, addDays } from '../shared/rules.js';
import { localCoach } from '../shared/coach.js';
import { recorderBox } from './recorder.js';
import { shareText } from './today.js';
let f = {}, date = null, timer, el = {};
const empty = () => ({ mode: S.me.mode, category: CATEGORIES[0], topic: '', sentences: '', question: '', voice: false, paired: false, brave: false, giver: false, shared: !!local.get('shareDefault') });
export function openLearn(preset = {}) {
  date = isDate(preset.date) ? preset.date : date || S.today; if (date > S.today) date = S.today;
  const log = S.logs[date], d = S.drafts[date]; f = { ...empty(), ...(log ? pick(log) : {}), ...(d || {}) };
  for (const k of ['sentences', 'mode', 'topic', 'category', 'voice']) if (preset[k] !== undefined && preset[k] !== '') f[k] = preset[k];
  draw(); if (preset.sentences || preset.category) autosave();
}
const pick = (l) => ({ mode: l.mode, category: l.category || CATEGORIES[0], topic: l.topic, sentences: l.sentences, question: l.question, voice: !!l.voice, paired: !!l.paired, brave: !!l.brave, giver: !!l.giver, shared: !!l.shared });
function autosave() { clearTimeout(timer); const d = date, body = { ...f }; local.set('draft:' + d, body); S.drafts[d] = body; timer = setTimeout(async () => { try { await api('PUT', '/drafts/' + d, body); if (el.saved && d === date) el.saved.textContent = '자동 저장됨'; } catch { if (el.saved) el.saved.textContent = '이 기기에 임시 저장됨'; } }, 900); }
const set = (k, v) => { f[k] = v; if (el.saved) el.saved.textContent = ''; autosave(); sync(); };
function sync() { const n = englishLines(f.sentences).length, m = minFor(f.mode); el.count.textContent = `${n} / ${m}문장`; const why = studyProblem({ ...f, date }, { today: S.today, alreadyDone: S.logs[date]?.status === 'done' }); el.why.textContent = why; el.done.disabled = !!why; el.say.setAttribute('aria-pressed', String(f.voice)); el.say.textContent = (f.voice ? '✓ ' : '') + '소리 내어 말했어요'; }
function draw() {
  const check = (k, label) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: f[k], onchange: (e) => set(k, e.target.checked) }), label);
  el = { count: h('span', { class: 'fieldhint' }), why: h('p', { class: 'muted', 'aria-live': 'polite' }), saved: h('small', {}), coach: h('div') };
  const area = h('textarea', { rows: 6, maxlength: 1600, lang: 'en', value: f.sentences, placeholder: '한 줄에 한 문장씩\nI need to reschedule our meeting.', oninput: (e) => set('sentences', e.target.value) });
  el.area = area; el.say = h('button', { type: 'button', class: 'saybtn', onclick: () => set('voice', !f.voice) });
  el.done = btn(S.logs[date]?.status === 'done' ? '고친 내용 저장' : '오늘 완료', async () => { const r = await saveLog(date, { ...f, topic: f.topic || f.category, status: 'done' }); local.set('draft:' + date, null); clearTimeout(timer); toast(r === 'queued' ? '인터넷이 연결되면 자동으로 저장할게요.' : `${formatDay(date)} 학습을 기록했어요.`); draw(); window.dispatchEvent(new Event('state')); }, 'primary big');
  const log = S.logs[date], st = log?.status === 'done' ? '완료한 날이에요. 고쳐서 다시 저장할 수 있어요.' : log?.status === 'rest' ? '쉬는 날로 해 둔 날이에요.' : canComplete(date, S.today) ? '' : '보충 기간이 지난 날이라 연습 기록으로만 남길 수 있어요.';
  fillEl($('learnForm'),
    h('div', { class: 'modes', role: 'group', 'aria-label': '학습 모드' }, Object.entries(MODES).map(([k, m]) => h('button', { type: 'button', 'aria-pressed': String(f.mode === k), onclick: act(async () => { f.mode = k; await api('PUT', '/me', { mode: k }); S.me.mode = k; autosave(); draw(); }) }, h('b', {}, `${m.minutes}분`), `${m.name} · ${m.min}문장`))),
    h('div', { class: 'formrow' }, field('날짜', h('input', { type: 'date', value: date, max: S.today, onchange: (e) => { if (isDate(e.target.value) && e.target.value <= S.today) openLearn({ date: e.target.value }); else { e.target.value = date; toast('오늘 또는 지난 날짜를 골라 주세요.'); } } })), field('분야', h('select', { onchange: (e) => set('category', e.target.value) }, CATEGORIES.map((c) => h('option', { selected: c === f.category }, c))))), st && h('p', { class: 'note' }, st),
    h('label', {}, '내 영어 문장', el.count, area), h('div', { class: 'actions tight' }, btn('듣기', () => speak(f.sentences), 'quiet small'), btn('기본 점검', () => showCoach(), 'quiet small'), S.boot.ai.connected && btn('AI 코칭', askAI, 'quiet small'), el.saved), el.coach,
    h('div', { class: 'sayrow' }, el.say), h('details', { class: 'recwrap' }, h('summary', {}, '내 목소리 녹음해서 들어보기'), recorderBox(() => date, () => set('voice', true))),
    h('details', { class: 'more', ...(f.topic || f.question || f.paired || f.brave || f.giver ? { open: true } : {}) }, h('summary', {}, '더 적기 (선택)'), field('주제', h('input', { maxlength: 120, value: f.topic, placeholder: '예: 고객 일정 변경', oninput: (e) => set('topic', e.target.value) })), field('짝에게 할 질문', h('input', { maxlength: 180, value: f.question, placeholder: 'What works best for you?', oninput: (e) => set('question', e.target.value) })), check('paired', '파트너와 영어로 대화했어요'), check('brave', '대본 없이 30초 말했어요'), check('giver', '다른 회원의 영어를 도왔어요')),
    !LOCAL && h('label', { class: 'check share' }, h('input', { type: 'checkbox', checked: f.shared, onchange: (e) => { local.set('shareDefault', e.target.checked); set('shared', e.target.checked); } }), '클럽 회원에게 이 문장 보여주기'), el.why, el.done,
    h('div', { class: 'actions' }, btn('카톡에 올리기', () => { if (!englishLines(f.sentences).length) return toast('영어 문장을 먼저 써 주세요.'); return share(shareText({ ...f, date, topic: f.topic || f.category })); }), btn('연습 기록으로 저장', async () => { await api('PUT', '/logs/' + date, { ...f, topic: f.topic || f.category, status: 'draft' }); clearTimeout(timer); local.set('draft:' + date, null); await refresh(); toast('연습 기록으로 저장했어요.'); }), (log || S.drafts[date]) && btn('이날 기록 지우기', async () => { if (!(await confirmSheet(`${formatDay(date)} 기록을 지울까요?`, '문장과 보관한 녹음이 함께 지워지고 되돌릴 수 없어요.', '지우기', true))) return; clearTimeout(timer); await api('DELETE', '/logs/' + date); local.set('draft:' + date, null); await refresh(); openLearn({ date }); toast('지웠어요.'); }, 'linkbtn')));
  sync();
}
function applyLine(from, to) { const next = f.sentences.split('\n').map((l) => (l.trim() === from ? to : l)).join('\n'); el.area.value = next; set('sentences', next); }
function coachList(items, foot) { fillEl(el.coach, h('div', { class: 'coach' }, items, h('p', { class: 'muted small-text' }, foot))); }
function showCoach() {
  if (!englishLines(f.sentences).length) return toast('영어 문장을 먼저 써 주세요.');
  coachList(localCoach(f.sentences).map((r) => h('div', { class: 'coachline' + (r.changed ? '' : ' fine') }, r.changed ? [h('del', { lang: 'en' }, r.original), h('b', { lang: 'en' }, r.improved), r.notes.map((n) => h('p', {}, n.why)), btn('이렇게 고치기', () => { applyLine(r.original, r.improved); showCoach(); }, 'quiet small')] : [h('b', { lang: 'en' }, r.original), h('p', {}, '기본 점검에서 고칠 곳을 찾지 못했어요.')])), '자주 틀리는 규칙만 이 기기에서 확인해요. 문법이 완벽하다는 뜻은 아니에요.');
}
async function askAI() {
  if (!englishLines(f.sentences).length) return toast('영어 문장을 먼저 써 주세요.');
  if (!S.me.consentAI) { if (!(await confirmSheet('AI 코칭을 쓸까요?', '‘내 영어 문장’에 쓴 글만 미국 Anthropic의 AI로 보내 고칠 점을 받아요. 이름·이메일·녹음은 보내지 않아요. 문장에 고객 이름이나 연락처는 쓰지 말아 주세요. 설정에서 언제든 끌 수 있어요.', '동의하고 쓰기'))) return; const r = await api('PUT', '/me', { consentAI: true }); S.me = r.me; }
  fillEl(el.coach, h('p', { class: 'muted' }, 'AI가 읽고 있어요…')); let r; try { r = await api('POST', '/coach', { sentences: f.sentences }); } catch (e) { el.coach.replaceChildren(); throw e; }
  coachList([r.lines.map((l) => h('div', { class: 'coachline' + (l.original === l.improved ? ' fine' : '') }, l.original !== l.improved && h('del', { lang: 'en' }, l.original), h('b', { lang: 'en' }, l.improved), h('p', {}, l.why, !l.sure && ' (취향에 따라 원래 문장도 괜찮아요)'), l.original !== l.improved && btn('이렇게 고치기', () => applyLine(l.original, l.improved), 'quiet small'))), h('p', {}, r.praise), r.question && h('p', { class: 'conversation-prompt', lang: 'en' }, r.question)], `AI 답은 틀릴 수 있어요. 이번 달 ${r.left}번 더 쓸 수 있어요.`);
}
