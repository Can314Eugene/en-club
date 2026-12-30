// 레벨 테스트 화면. 점수는 남기지 않고, 정한 단계만 저장합니다.
import { $, h, fillEl, S, local, btn, toast, speak } from './core.js';
import { ROUNDS, MOST, newTest, current, answer } from '../shared/level.js';
import { GUIDE } from '../shared/game.js';
import { scramble } from '../shared/coach.js';
import { setLevel } from './game.js';
let go = () => {}, t = null;
export const setGo = (f) => { go = f; };
const hush = () => { try { speechSynthesis.cancel(); } catch { /* 지원하지 않는 브라우저 */ } };
export function leave() { t = null; hush(); }
export function openLevel() { t ? draw() : intro(); }
function intro() {
  fillEl($('levelBody'), h('article', { class: 'panel gamepanel' }, h('ul', { class: 'simple' }, ['생활 영어와 사업 영어가 함께 나오고, 갈수록 어려워져요.', `많아야 ${MOST}문제이고, 두 번 막히면 바로 끝나요.`, '모르면 ‘잘 모르겠어요’를 눌러 주세요. 그래야 꼭 맞는 단계가 나와요.', '점수는 남기지 않고, 정한 단계만 저장해요.'].map((x) => h('li', {}, x))), btn('테스트 시작', () => { t = newTest(); draw(); }, 'primary big'), h('div', { class: 'breath-more' }, local.get('game')?.level || Object.keys(S.logs).length ? btn('지금 단계 그대로 두기', () => go('guide'), 'linkbtn') : btn('건너뛰고 쉬운 단계로 시작', () => go('home'), 'linkbtn'))));
}
function pick(a) { hush(); t = answer(t, a); draw(); }
function draw() {
  if (t.level) return result(t.level); const q = current(t), r = ROUNDS[t.round], bar = h('div'), body = h('div', { class: 'gq' }), foot = h('div', { class: 'gfoot' }); bar.style.width = (t.asked / MOST) * 100 + '%';
  const opts = (list, lang) => h('div', { class: 'gopts' }, list.map((o) => h('button', { type: 'button', class: 'gopt', lang, onclick: () => pick(o) }, o))), hear = (label) => btn('🔊 ' + label, () => speak(q.en), 'secondary'); let dunno = btn('잘 모르겠어요', () => pick(null), 'linkbtn dontknow');
  if (q.kind === 'mean') fillEl(body, h('p', { class: 'gen', lang: 'en' }, q.en), h('div', { class: 'ghear' }, hear('듣기')), opts(q.options, 'ko'));
  else if (q.kind === 'order') {
    const ws = scramble(q.en), picked = [], ans = h('p', { class: 'answer', lang: 'en', 'aria-live': 'polite' }), toks = h('div', { class: 'tokens' }), done = btn('다음', () => pick(picked.map((i) => ws[i]).join(' ')), 'primary');
    const put = () => { ans.textContent = picked.map((i) => ws[i]).join(' ') || '첫 단어부터 눌러 주세요.'; done.disabled = picked.length < ws.length; fillEl(toks, ws.map((w, i) => h('button', { type: 'button', class: 'token', lang: 'en', disabled: picked.includes(i), onclick: () => { picked.push(i); put(); } }, w))); };
    put(); fillEl(body, h('p', { class: 'gko' }, q.ko), ans, toks); fillEl(foot, btn('하나 지우기', () => { picked.pop(); put(); }), done);
  } else if (q.kind === 'situ') fillEl(body, h('p', { class: 'gko' }, q.ko), opts(q.options, 'en'));
  else if (q.kind === 'reply') { const text = h('p', { class: 'gen hidden', lang: 'en' }, q.en); fillEl(body, h('div', { class: 'ghear' }, hear('다시 듣기'), btn('글자로 보기', () => text.classList.remove('hidden'), 'secondary')), text, opts(q.options, 'en')); }
  else { fillEl(body, h('p', { class: 'gen', lang: 'en' }, q.en), h('p', { class: 'gko' }, q.ko), h('div', { class: 'ghear' }, hear('듣기')), h('p', { class: 'muted' }, '말해 보니 어떠셨어요?'), h('div', { class: 'gopts' }, q.options.map((o, i) => h('button', { type: 'button', class: 'gopt', onclick: () => pick(i) }, o)))); dunno = null; }
  const kick = h('p', { class: 'breath-kick', tabindex: '-1' }, r ? r.name : '스스로 말해 보기');
  fillEl($('levelBody'), h('article', { class: 'panel gamepanel play' }, h('div', { class: 'ghead' }, h('button', { type: 'button', class: 'xbtn', 'aria-label': '그만하기', onclick: () => { leave(); intro(); } }, '✕'), h('div', { class: 'bar' }, bar)), kick, h('p', { class: 'muted gtip' }, `${q.biz ? '사업 영어' : '생활 영어'} · ` + (r ? r.tip : '질문에 영어로 소리 내어 대답해 보세요. 녹음하지 않아요.')), body, foot, dunno));
  kick.focus({ preventScroll: true }); if (q.kind === 'reply') speak(q.en);
}
function result(n) {
  const g = GUIDE[n - 1], use = async (k) => { try { await setLevel(k); } catch (e) { return toast(e.message); } t = null; go('home'); toast(`${k}단계로 정했어요.`); };
  fillEl($('levelBody'), h('article', { class: 'panel gamepanel gresult' }, h('p', { class: 'muted' }, '지금 나에게 맞는 단계는'), h('p', { class: 'levelnum' }, `${n}단계`), h('h2', {}, g.name), h('p', { class: 'gtoday' }, g.today), h('p', { class: 'small-text' }, `하루 ${g.time} · 인증 ${g.cert}`), btn(`${n}단계로 시작하기`, () => use(n), 'primary big'),
    h('div', { class: 'breath-more' }, n > 1 && btn('한 단계 쉽게 시작', () => use(n - 1), 'linkbtn'), btn('다섯 단계 보기', () => { t = null; go('guide'); }, 'linkbtn'), btn('다시 해 보기', () => { t = newTest(); draw(); }, 'linkbtn')), h('p', { class: 'muted small-text' }, '실력을 매기는 점수가 아니라 시작할 곳이에요. 언제든 바꿀 수 있어요.')));
}
