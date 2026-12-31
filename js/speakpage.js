// 회화: 모은 문장을 꺼내 쓰는 곳. 역할극은 미리 써 둔 대화이고, 인공지능이 답하는 것이 아닙니다.
import { $, h, fillEl, S, btn, toast, speak, hush, copy, saveLog, local } from './core.js';
import { PLAYS, MODES } from '../shared/plays.js';
import { fitting, inLib, askTalk, LIB, weekly } from '../shared/stars.js';
import { pickDue, plain } from '../shared/train.js';
import { minFor, monday } from '../shared/rules.js';
import { hint } from '../shared/game.js';
import { stars, starOf, collect, shine } from './sky.js';
import { bankNow, bankGrade } from './train.js';
import { sayBox, quiet } from './voices.js';
let go = () => {}, mode = '', timer = null, run = 0; export const setGo = (f) => { go = f; };
export function leave() { clearTimeout(timer); run++; hush(); quiet(); }
const saved = () => (MODES.some((m) => m.id === local.get('playMode')) ? local.get('playMode') : 'hint');
export function renderSpeak(p = {}) {
  leave(); if (p.mode) mode = p.mode; mode ||= saved(); if (p.play) return play(PLAYS.find((x) => x.id === p.play)); const due = pickDue(bankNow(), S.today, 5), n = stars().length;
  const pickMode = h('div', { class: 'catchips modechips', role: 'group', 'aria-label': '연습 방법' }, MODES.map((m) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(m.id === mode), onclick: () => { mode = m.id; local.set('playMode', mode); renderSpeak(); } }, m.name)));
  fillEl($('speakBody'),
    h('article', { class: 'panel duepanel' }, h('div', {}, h('h2', {}, '다시 만날 문장'), h('p', { class: 'muted' }, due.length ? `오늘은 ${due.length}문장이 기다리고 있어요.` : '오늘 다시 볼 문장은 없어요. 푹 쉬게 두면 더 오래 남아요.')), due.length > 0 && btn('만나러 가기', () => review(due), 'primary')),
    h('article', { class: 'panel' }, h('h2', {}, '이번 주 추천 표현'), h('p', { class: 'muted' }, stars().length ? '모은 문장과 이어지는 세 문장이에요. 마음에 드는 것만 담아도 충분해요.' : '마음에 드는 것만 담아 보세요. 다음 주부터는 모은 문장과 이어지는 말로 골라 드려요.'), h('ul', { class: 'walklist weekly' }, weekly(stars(), monday(S.today)).map((x) => h('li', {}, h('span', {}, h('b', { lang: 'en' }, x.en), h('small', {}, x.ko), h('small', { class: 'why' }, x.why)), h('button', { type: 'button', class: 'hear', 'aria-label': `${x.en} 듣기`, onclick: () => speak(x.en) }, '🔊'), starOf(x.en) ? h('span', { class: 'pill' }, '내 별') : h('button', { type: 'button', class: 'quiet small', 'aria-label': `${x.en} 담기`, onclick: (e) => { if (collect({ en: x.en, ko: x.ko, cat: x.cat, src: '기본 표현' })) { e.currentTarget.disabled = true; e.currentTarget.textContent = '✓'; toast('새 별이 떴어요.'); } } }, '담기'))))),
    h('article', { class: 'panel' }, h('h2', {}, '상황 속에서 말하기'), h('p', { class: 'muted' }, n ? '내가 모은 문장이 어울리는 자리에서 다시 나와요.' : '문장을 담으면 어울리는 자리에서 다시 나와요.'), pickMode, h('p', { class: 'modeline' }, MODES.find((m) => m.id === mode).does), h('div', { class: 'places plays' }, PLAYS.map((x) => { const mine = x.turns.reduce((a, t) => a + (fitting(t, stars(), 1).length ? 1 : 0), 0); return h('button', { type: 'button', class: 'place', onclick: () => play(x) }, h('span', { 'aria-hidden': 'true' }, x.icon), h('b', {}, x.name), h('small', {}, x.intro), mine > 0 && h('em', {}, `내 문장을 쓸 자리 ${mine}곳`)); }))),
    h('article', { class: 'panel' }, h('h2', {}, '자유롭게 이야기하기'), h('p', { class: 'muted' }, '이 앱에는 대답하는 AI가 없어요. 쓰시는 AI 앱에 아래 글을 붙여 넣으면 내 문장으로 대화할 수 있어요. 복사한 문장만 그 앱으로 가요.'), btn('내 문장으로 대화 부탁하는 글 복사', () => { const list = stars().filter((x) => x.cat !== 'mine' || !/\d{3}/.test(x.en)).slice(-6); copy(askTalk(list.length ? list : LIB.slice(0, 5)), '복사했어요. 쓰시는 AI에 붙여 넣어 주세요.'); })),
    h('h2', { class: 'listtitle' }, '함께 연습하기'), h('div', { class: 'menulist' }, [['steps', '매일 한 걸음', '첫마디부터 고급까지 한 줄로'], ['village', '별빛 마을 3D', '걸어 다니며 점원과 친구에게 말 걸기'], ['train', '말하기 훈련', '이번 주 장면과 다섯 가지 훈련'], ['talk', '영어 원투원', '짝과 20분, 오늘의 질문'], ['quest', '영어 퀘스트', '짝 맞추기부터 보스까지, 카드 복습'], ['game', '말하기 계단', '내 문장과 팝송으로 하는 1분 게임'], ['up', 'UP 챌린지', '장면, 어순 퀘스트']].map(([id, a, b]) => h('a', { href: '#' + id }, h('b', {}, a), h('small', {}, b)))));
}
const frame = (kick, part, tip, body, foot) => { const bar = h('div'), k = h('p', { class: 'breath-kick', tabindex: '-1' }, kick); bar.style.width = `${Math.max(4, part * 100)}%`; fillEl($('speakBody'), h('article', { class: 'panel gamepanel play' }, h('div', { class: 'ghead' }, h('button', { type: 'button', class: 'xbtn', 'aria-label': '그만하기', onclick: () => renderSpeak() }, '✕'), h('div', { class: 'bar' }, bar)), k, tip && h('p', { class: 'gtip' }, tip), h('div', { class: 'gq' }, body), h('div', { class: 'gfoot' }, foot))); k.focus({ preventScroll: true }); if ($('speak').getBoundingClientRect().top < 0) $('speak').scrollIntoView({ block: 'start' }); };

/* 다시 만날 문장: 우리말을 보고 떠올리기 */
function review(list, i = 0, ok = 0) {
  leave(); const x = list[i]; if (!x) return frame('다시 만나기 끝', 1, '', [h('p', { class: 'gko big' }, `${list.length}문장을 다시 만났어요.`), h('p', { class: 'muted center' }, ok === list.length ? '모두 바로 나왔어요. 한참 뒤에 다시 만나요.' : '막힌 문장은 내일 다시 찾아올게요.')], btn('돌아가기', () => renderSpeak(), 'primary big'));
  const s = starOf(x.en), ko = x.ko || s?.ko, out = h('div', { class: 'judged', 'aria-live': 'polite' }), foot = h('div', { class: 'gfoot inner' }), end = (v) => { bankGrade(x.en, v); if (v) shine(x.en, 'said'); review(list, i + 1, ok + (v ? 1 : 0)); };
  fillEl(foot, btn('정답 보기', () => { speak(x.en); fillEl(out, h('p', { class: 'gen model', lang: 'en' }, x.en), h('div', { class: 'ghear' }, btn('🔊 다시 듣기', () => speak(x.en)))); fillEl(foot, btn('바로 나왔어요', () => end(true), 'primary'), btn('막혔어요', () => end(false))); foot.firstChild.focus({ preventScroll: true }); }, 'primary big'));
  frame(`다시 만나기 ${i + 1}/${list.length}`, i / list.length, '영어로 말해 보세요.', [h('p', { class: 'gko big' }, ko || '첫 글자를 보고 떠올려 보세요.'), !ko && h('p', { class: 'ghint', lang: 'en' }, hint(x.en)), out], foot);
}

/* 역할극 */
function play(p) { leave(); const st = { p, i: 0, used: [], mode }; if (mode === 'listen') return listen(p); turn(st); }
const bubble = (who, en, ko, me) => h('div', { class: 'saybub' + (me ? ' me' : '') }, h('small', {}, who), h('p', { lang: 'en' }, en), ko && h('span', {}, ko));
function listen(p) {
  const my = ++run, rows = p.turns.flatMap((t) => [[p.who, t.en, t.ko, false], ['나', t.ex, inLib(t.ex)?.ko, true]]), box = h('div', { class: 'chatlines' }); let i = 0;
  const next = () => { if (my !== run) return; const r = rows[i++]; if (!r) { fillEl(foot, btn('다시 듣기', () => listen(p)), btn('이제 직접 말해 보기', () => { mode = 'hint'; local.set('playMode', mode); play(p); }, 'primary')); return; } const b = bubble(...r); box.append(b); b.scrollIntoView({ block: 'nearest' }); const words = r[1].split(' ').length; timer = setTimeout(next, 3000 + words * 700); speak(r[1]).then(() => { if (my !== run) return; clearTimeout(timer); timer = setTimeout(next, 700); }); }; const foot = h('div', { class: 'gfoot inner' }, btn('그만 듣기', () => renderSpeak()));
  frame(p.name, 0.05, p.intro, [box], foot); next();
}
function turn(st) {
  leave(); const { p, i } = st, t = p.turns[i], m = st.mode; if (!t) return finish(st); const mine = fitting(t, stars(), 3), model = h('div', { class: 'judged' }), foot = h('div', { class: 'gfoot inner' }), kick = `${p.name} ${i + 1}/${p.turns.length}`; let chose = null;
  const line = h('div', { class: 'chatlines' }, bubble(p.who, t.en, t.ko)), hear = h('div', { class: 'ghear' }, btn('🔊 다시 듣기', () => speak(t.en)), btn('천천히', () => speak(t.en, 0.6))), next = () => { st.i++; turn(st); };
  if (m === 'shadow') { let part = 0; const steps = [[p.who, t.en, t.ko, false], ['나', t.ex, inLib(t.ex)?.ko, true]], show = () => { quiet(); const s = steps[part]; fillEl(line, bubble(...s)); fillEl(hear, btn('🔊 다시 듣기', () => speak(s[1])), btn('천천히', () => speak(s[1], 0.6))); fillEl(model, sayBox(s[1], { past: false, onSaid: () => { if (s[3] && !st.used.includes(s[1])) st.used.push(s[1]); } })); speak(s[1]); }; show(); return frame(kick, i / p.turns.length, i ? '듣고 바로 따라 말해 보세요.' : p.intro, [line, hear, model], btn('다음', () => { if (!part) { part = 1; show(); $('speakBody').querySelector('.breath-kick').focus({ preventScroll: true }); } else next(); }, 'primary big')); }
  const chips = h('div', { class: 'mychips' }, mine.map((x) => h('button', { type: 'button', class: 'mychip', 'aria-pressed': 'false', onclick: (e) => { chose = chose === x.en ? null : x.en; [...chips.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget && !!chose))); if (chose) speak(x.en); } }, h('b', { lang: 'en' }, '✨ ' + x.en), h('small', {}, x.ko)))), help = h('div', { class: 'helpbox' }, mine.length > 0 && [h('p', { class: 'flabel' }, '내가 모은 문장을 써 볼까요? 쓴 문장을 눌러 주세요.'), chips]);
  const reveal = () => { const same = mine.some((x) => plain(x.en) === plain(t.ex)); if (chose) { shine(chose, 'talk'); st.used.push(chose); } fillEl(model, h('p', { class: 'flabel' }, chose ? '내 문장이 대화 속에서 빛났어요.' : '이렇게 말할 수도 있어요'), bubble('나', chose || t.ex, starOf(chose || t.ex)?.ko || inLib(t.ex)?.ko, true), !chose && !same && !starOf(t.ex) && btn('＋ 이 문장 담기', (e) => { const l = inLib(t.ex); if (collect({ en: t.ex, ko: l?.ko || '', src: '기본 표현' })) { toast('새 별이 떴어요.'); e.currentTarget?.remove(); } }, 'quiet small')); if (!chose) speak(t.ex); fillEl(foot, btn(i + 1 < p.turns.length ? '다음' : '대화 마치기', () => { if (!chose && !st.used.includes(t.ex)) st.used.push(t.ex); next(); }, 'primary big')); help.remove(); foot.firstChild.focus({ preventScroll: true }); };
  const hidden = m === 'real'; if (hidden) line.classList.add('hidden'); const showBtn = hidden && btn('글자와 힌트 보기', () => { line.classList.remove('hidden'); help.classList.remove('hidden'); showBtn.remove(); }, 'secondary'); if (hidden) help.classList.add('hidden');
  fillEl(foot, btn('말했어요', reveal, 'primary'), showBtn); frame(kick, i / p.turns.length, i ? '' : p.intro, [line, hear, h('p', { class: 'gko' }, hidden ? '듣고 바로 답해 보세요.' : t.say), help, model], foot); speak(t.en);
}
function finish(st) {
  const used = [...new Set(st.used)], mine = used.filter((x) => starOf(x)?.talk), open = S.logs[S.today]?.status !== 'done' && used.length >= minFor('starter');
  frame('대화를 마쳤어요', 1, '', [h('p', { class: 'gko big' }, mine.length ? `내 문장 ${mine.length}개가 대화 속에서 빛났어요.` : '끝까지 이야기했어요.'), h('ul', { class: 'mylines' }, used.map((x) => h('li', {}, h('span', { lang: 'en' }, x), h('button', { type: 'button', class: 'hear', 'aria-label': `${x} 듣기`, onclick: () => speak(x) }, '🔊'))))], [open && btn('오늘 영어로 기록하기', async () => { await saveLog(S.today, { status: 'done', mode: used.length >= minFor(S.me.mode) ? S.me.mode : 'starter', category: '생활 영어', topic: `상황 대화 · ${st.p.name}`, sentences: used.join('\n'), voice: true, shared: !!local.get('shareDefault') }); toast('오늘 영어, 끝! 잘하셨어요.'); go('home'); }, 'primary'), btn('다른 상황 고르기', () => renderSpeak(), open ? 'secondary' : 'primary')]);
}
