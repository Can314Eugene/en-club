import { LOCAL, $, h, fillEl, S, btn, act, toast, api, field, formatDay, confirmSheet } from './core.js';
import { extractEnglish, voiceMark, selfVoice, studyDateIn, parseChat, groupChat, decodeBytes } from '../shared/kakao.js';
import { addDays, canComplete } from '../shared/rules.js';
let go, onAdmin; export const setGo = (f) => { go = f; }; export const setAfterImport = (f) => { onAdmin = f; };
export function renderSync() {
  const area = h('textarea', { rows: 6, placeholder: '카톡에 올린 내 인증 글을 붙여 넣어 주세요.', 'aria-label': '카톡 인증 글' });
  const take = () => { const t = area.value, s = extractEnglish(t); if (!s.length) return toast('영어 문장을 찾지 못했어요. 한 줄에 한 문장씩 넣어 주세요.'); const d = studyDateIn(t, S.today) || S.today; go('learn', { date: canComplete(d, S.today) ? d : S.today, sentences: s.slice(0, 20).join('\n'), topic: '카톡 학습 인증', voice: selfVoice(t) || undefined }); toast(voiceMark(t) || selfVoice(t) ? '문장을 가져왔어요. 확인하고 완료해 주세요.' : '문장을 가져왔어요. 말하기를 확인하고 완료해 주세요.'); };
  const LB = { applied: '반영됨', rejected: '반영 안 함', pending: '확인 중' };
  fillEl($('syncSelf'), h('h2', {}, '내 카톡 글 가져오기'), area, h('div', { class: 'actions' }, navigator.clipboard?.readText && btn('붙여넣기', async () => { try { area.value = await navigator.clipboard.readText(); } catch { return toast('글 상자를 길게 눌러 붙여 넣어 주세요.'); } }, 'secondary'), btn('내 기록으로 가져오기', take, 'primary')),
    !LOCAL && h('details', {}, h('summary', {}, '카톡에만 올려도 되나요?'), h('p', {}, '네. 평소처럼 올리면 운영진이 일주일에 한 번 모아서 반영해요. 영어 문장을 한 줄에 하나씩 쓰고 음성을 이어서 올리면 자동으로 정리돼요.'), h('p', { class: 'muted' }, S.me.consentKakao ? '카톡 기록 반영에 동의한 상태예요. 설정에서 바꿀 수 있어요.' : '아직 카톡 기록 반영에 동의하지 않아서 운영진이 반영할 수 없어요. 설정에서 켤 수 있어요.')),
    S.data.imported.length > 0 && h('div', {}, h('h3', {}, '카톡에서 반영된 기록'), S.data.imported.slice(0, 8).map((x) => h('div', { class: 'listrow' }, h('span', {}, formatDay(x.date)), h('span', { class: 'tag' + (x.status === 'applied' ? ' done' : '') }, LB[x.status]), btn('기록이 달라요', () => issue(x.date), 'linkbtn')))), S.data.issues.length > 0 && h('div', {}, h('h3', {}, '확인 요청'), S.data.issues.slice(0, 5).map((i) => h('p', {}, `${formatDay(i.date)} · ${i.body}`, h('br'), h('small', {}, i.answer ? '답변: ' + i.answer : '운영진이 확인하고 있어요.')))));
}
export async function issue(date) { const t = h('textarea', { rows: 3, maxlength: 300, placeholder: '예: 음성을 따로 올렸는데 빠졌어요.' }), d = h('input', { type: 'date', value: date || S.today, max: S.today }); const { sheet, closeSheet, refresh } = await import('./core.js'); sheet('기록 확인 요청', field('날짜', d), field('내용', t), btn('운영진에게 보내기', async () => { await api('POST', '/issues', { date: d.value, body: t.value }); closeSheet(); await refresh(); toast('요청했어요. 답이 오면 알려 드릴게요.'); }, 'primary')); }

// ── 운영진: 대화 파일은 이 브라우저 안에서만 읽습니다 ──
let rows = [], sum = '';
export function importBox(members) {
  const out = h('div'), agree = h('input', { type: 'checkbox' }), file = h('input', { type: 'file', accept: '.csv,.txt,text/csv,text/plain' });
  const modeOf = (n) => members.find((m) => m.aliases.includes(n))?.mode || 'starter';
  file.onchange = act(async () => {
    const f = file.files[0]; if (!f) return; const clear = (m) => { file.value = ''; rows = []; out.replaceChildren(); toast(m); };
    if (!agree.checked) return clear('회원 동의를 먼저 확인해 주세요.'); if (f.size > 25 * 1024 * 1024) return clear('25MB보다 작은 파일을 골라 주세요.');
    const bytes = new Uint8Array(await f.arrayBuffer()); try { rows = parseChat(decodeBytes(bytes), /\.csv$/i.test(f.name) ? 'csv' : 'txt'); } catch (e) { return clear(e.message); }
    if (!rows.length) return clear('대화 형식을 알아보지 못했어요. 카카오톡의 ‘대화 내보내기’ 파일인지 확인해 주세요.');
    sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map((x) => x.toString(16).padStart(2, '0')).join(''); preview();
  });
  function preview() {
    const last = rows.reduce((m, r) => (r.date > m ? r.date : m), ''), first = rows.reduce((m, r) => (r.date < m ? r.date : m), last); const wk = addDays(last, -6);
    const a = h('input', { type: 'date', value: wk < first ? first : wk, min: first, max: last }), b = h('input', { type: 'date', value: last, min: first, max: last }), stat = h('div', { class: 'import-stats' }); let groups = [];
    const calc = () => { groups = groupChat(rows, { from: a.value, to: b.value, modeOf }); const n = (k) => groups.filter((g) => g.kind === k).length; fillEl(stat, [['바로 반영할 수 있어요', n('ready')], ['확인이 필요해요', n('check')], ['휴식 알림', n('rest')]].map(([l, v]) => h('div', {}, h('small', {}, l), h('strong', {}, v)))); }; a.onchange = b.onchange = calc; calc();
    fillEl(out, h('p', { class: 'feedback' }, `메시지 ${rows.length.toLocaleString()}건을 읽었어요.`), h('div', { class: 'formrow' }, field('첫날', a), field('마지막 날', b)), stat, h('div', { class: 'actions' }, btn('검토함에 넣기', async () => { if (!groups.length) return toast('이 기간에는 영어 인증이 없어요.'); const r = await api('POST', '/admin/imports', { consent: agree.checked, checksum: sum, from: a.value, to: b.value, messages: rows.length, items: groups.map(({ date, posted, name, kind, reason, sentences, voice }) => ({ date, posted, name, kind, reason, sentences, voice })) }); toast(`새 후보 ${r.added}건${r.updated ? `, 바뀐 후보 ${r.updated}건` : ''}${r.same ? `, 이미 있는 ${r.same}건은 건너뜀` : ''}`); rows = []; file.value = ''; out.replaceChildren(); onAdmin?.(); }, 'primary'), btn('읽은 내용 지우기', () => { rows = []; file.value = ''; out.replaceChildren(); }, 'secondary')));
  }
  return h('div', {}, h('p', {}, '카톡방 → 대화 내보내기 → CSV 또는 TXT 파일을 골라 주세요.'), h('label', { class: 'check' }, agree, '회원에게 알리고 동의받은 대화방이에요.'), h('label', { class: 'upload-zone' }, '대화 파일 고르기', file), h('p', { class: 'muted small-text' }, '파일 원문은 이 브라우저를 벗어나지 않아요. 영어 문장과 음성 여부만 우리 서버의 검토함에 들어가고, 반영하거나 30일이 지나면 지워져요.'), out);
}
const STATE = { unmapped: '회원 연결 필요', inactive: '활성 회원 아님', no_consent: '카톡 반영 동의 전', future: '미래 날짜', late: '보충 기간 지남', already: '이미 기록 있음', ok: '' };
export function reviewBox(o, reload) {
  const act1 = async (ids, action, checked) => { const r = await api('POST', '/admin/candidates', { ids, action, checked }); toast(action === 'reject' ? `${r.rejected}건을 뺐어요.` : `${r.applied}건 반영${r.already ? `, ${r.already}건은 이미 있음` : ''}${r.held ? `, ${r.held}건은 확인이 더 필요해요` : ''}`); reload(); };
  const senders = [...new Set(o.candidates.filter((c) => !c.member_id).map((c) => c.sender))], ready = o.candidates.filter((c) => c.kind === 'ready' && ['ok', 'already'].includes(c.state)), rest = o.candidates.filter((c) => !ready.includes(c)); const active = o.members.filter((m) => m.status === 'active');
  const item = (c, one) => h('div', { class: 'cand' }, h('div', {}, h('b', {}, `${formatDay(c.date)} ${c.sender}`), h('small', {}, [STATE[c.state], c.reason, c.posted !== c.date && `${formatDay(c.posted)}에 올림`].filter(Boolean).join(' · ')), c.sentences.length > 0 && h('details', {}, h('summary', {}, `문장 ${c.sentences.length}개`), c.sentences.map((s) => h('p', { lang: 'en' }, s)))), h('div', { class: 'actions tight' }, one && (c.state === 'ok' && (c.kind === 'rest' || c.sentences.length >= 2)) && btn(c.kind === 'rest' ? '휴식으로' : '확인했어요, 반영', () => act1([c.id], 'apply', true), 'primary'), btn('빼기', () => act1([c.id], 'reject'), 'linkbtn')));
  return h('div', {}, senders.length > 0 && h('div', { class: 'note' }, h('b', {}, '카톡 이름을 회원과 한 번만 연결해 주세요'), senders.map((s) => { const sel = h('select', { 'aria-label': `${s} 회원 연결` }, h('option', { value: '' }, '회원 고르기'), active.map((m) => h('option', { value: m.id, selected: m.name === s }, m.name))); return h('div', { class: 'listrow' }, h('span', {}, s), sel, btn('연결', async () => { if (!sel.value) return toast('회원을 골라 주세요.'); await api('PUT', '/admin/aliases', { sender: s, memberId: +sel.value }); reload(); }, 'secondary')); })),
    ready.length > 0 && h('div', { class: 'readybox' }, h('p', {}, h('b', {}, `${ready.length}건`), '은 문장과 음성이 모두 있어요.'), btn(`${ready.length}건 한 번에 반영`, () => act1(ready.map((c) => c.id), 'apply'), 'primary big'), h('details', {}, h('summary', {}, '하나씩 보기'), ready.map((c) => item(c, false)))),
    rest.length > 0 && h('div', {}, h('h3', {}, `확인이 필요한 ${rest.length}건`), rest.map((c) => item(c, true))), !o.candidates.length && h('p', { class: 'empty' }, '검토할 카톡 인증이 없어요.'),
    o.applied.length > 0 && h('details', {}, h('summary', {}, '최근 반영한 기록'), o.applied.map((c) => h('div', { class: 'listrow' }, h('span', {}, `${formatDay(c.date)} ${c.name}`), btn('되돌리기', async () => { if (await confirmSheet('반영을 되돌릴까요?', `${c.name}님의 ${formatDay(c.date)} 기록이 지워지고 검토함으로 돌아가요.`, '되돌리기')) { await api('POST', `/admin/candidates/${c.id}/undo`); reload(); } }, 'linkbtn')))));
}
