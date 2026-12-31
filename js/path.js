// 매일 한 걸음 화면. 첫 화면의 카드 하나에서 시작해 복습, 새 문장, 말하기, 인증까지 이어집니다. 진행은 이 기기에만 저장합니다.
import { $, h, fillEl, S, btn, toast, speak, hush, saveLog, local, copy } from './core.js';
import { STAGES, SIZES, emptyPath, stageNow, sizeNow, openStage, inStage, left, duePath, learned, plan, short, lineOf, blank, options, meanings, check, peek, mark, finish, advice, move, cleanPath, mergePath } from '../shared/path.js';
import { pickDue } from '../shared/train.js'; import { norm } from '../shared/game.js'; import { MODES, minFor } from '../shared/rules.js'; import { NEED, wordOf } from '../shared/proof.js'; import { scramble } from '../shared/coach.js'; import { inLib, askTalk } from '../shared/stars.js'; import { TOPICS } from '../shared/topic.js'; import { sayName } from '../shared/say.js';
import { orderBox } from './order.js'; import { noteBox } from './note.js'; import { sayBox, quiet } from './voices.js'; import { bankNow, bankAdd, bankGrade } from './train.js'; import { collect, starOf } from './sky.js'; import { myLevel } from './game.js'; import { proofNow } from './proof.js'; import { sfx } from './sound.js';
let go = () => {}, turn = 0; export const setGo = (f) => { go = f; };
const P = () => { const v = local.get('path'); return v?.seen ? { ...emptyPath(), ...v } : emptyPath(); }, put = (p) => { local.set('path', p); return p; };
export const pathData = () => { const p = P(); return p.steps || Object.keys(p.seen).length ? { ...p, now: undefined } : undefined; };
export const restorePath = (v) => { if (v) put(mergePath(P(), cleanPath(v))); };
/** 레벨 테스트로 단계를 다시 정하면 길도 그 자리에서 시작합니다. */
export const placeAt = (n) => put(move(P(), Math.min(5, n)));
export function leave() { turn++; hush(); quiet(); }
const root = () => $('stepsBody'), doneToday = (p) => p.done[S.today] || 0, half = (p) => (p.now?.date === S.today && p.now.i > 0 ? p.now : null);
/** 길 밖에서 내가 모은 문장도 때가 되면 같은 자리에서 다시 봅니다. */
const mineDue = (p) => pickDue(bankNow(), S.today, 20).filter((x) => x.ko && x.en.split(/\s+/).length <= 14 && !p.seen[sayName(x.en)]).slice(0, 2);
const today = (p) => { const lv = myLevel(), mode = MODES[S.me.mode] ? S.me.mode : 'starter'; return plan(p, { today: S.today, level: lv, mode, mine: mineDue(p) }); };
const bar = (part, label) => { const i = h('div'); i.style.width = Math.min(100, part * 100) + '%'; return h('div', { class: 'bar', role: 'img', 'aria-label': label }, i); };

/* 첫 화면 카드: 오늘 할 일 세 가지와 버튼 하나 */
export async function pathCard() {
  const el = $('pathCard'); if (!el || !S.me) return; const p = P(), lv = myLevel(), st = openStage(p, stageNow(p, lv)) || 6, now = half(p), did = doneToday(p), q = now || today(p), again = q.list.filter((x) => !x.neu && x.t !== 'say' && !x.redo).length, news = q.list.filter((x) => x.neu && !x.redo).length, talk = q.list.filter((x) => x.t === 'say').length, w = wordOf(S.today).word;
  const draw = (pr) => {
    const sent = local.get('sent') === S.today, ready = !!pr?.ready, solved = (did > 0 && p.quick !== S.today) || (now && !now.quick && now.i >= now.list.findIndex((x) => x.t === 'say')), spoke = did > 0 || ready, all = spoke && ready && sent, row = (ok, a, b) => h('li', { class: ok ? 'ok' : '' }, h('i', { 'aria-hidden': 'true' }, ok ? '✓' : ''), h('span', {}, h('b', {}, a), h('small', {}, b)), h('span', { class: 'sr' }, ok ? '마침' : '아직'));
    const main = !did ? btn(now ? '이어서 하기' : '시작하기', () => go('steps', { start: true }), 'gold big') : btn(ready ? (sent ? '한 걸음 더 하기' : '인증 카드 올리기') : '녹음하고 인증하기', () => (ready && sent ? go('steps', { start: true }) : go('proof')), 'gold big');
    fillEl(el, h('div', { class: 'steptop' }, h('p', { class: 'breath-kick' }, did ? '오늘의 한 걸음' : now ? `오늘의 한 걸음 · ${now.list.length - now.i}문제 남음` : `오늘의 한 걸음 · ${q.list.length}문제`), h('a', { href: '#steps' }, `${st}단계 ${STAGES[st - 1].name}`)), h('h1', {}, all ? '오늘 할 일을 다 했어요!' : did ? '이제 인증만 남았어요' : now ? '하던 곳부터 이어서 해요' : '이 버튼 하나면 돼요'),
      h('ol', { class: 'steplist' }, row(solved, '문제 풀기', did && p.quick === S.today ? '바쁜 날이라 쉬었어요. 인증에는 괜찮아요' : [again && `다시 볼 문장 ${again}개`, news && `새 문장 ${news}개`].filter(Boolean).join(' · ') || '오늘은 말하기만 해요'), row(spoke, '소리 내어 말하기', `${talk}문장 · 하나는 오늘의 단어 ${w}`), row(ready && sent, '카톡에 인증 올리기', ready ? '인증 카드가 준비됐어요' : `녹음 ${Math.min(NEED, pr?.good || 0)}/${NEED} · 카드는 앱이 만들어요`)), main, !did && !now && btn('바쁜 날은 말하기 3문장만', () => go('steps', { start: true, quick: true }), 'linkbtn quickstep'));
  };
  draw(null); const my = ++cardRun; const pr = await proofNow().catch(() => null); if (my === cardRun) draw(pr);
}
let cardRun = 0;

/* 길 */
/** 분량이나 주제를 바꿉니다. 하던 걸음이 있으면 그대로 두고 다음 걸음부터 바뀝니다. */
const change = (v) => { const p = P(), on = half(p); put({ ...p, ...v, now: on ? p.now : null }); if (on) toast('하던 걸음은 그대로 두고, 다음 걸음부터 바꿀게요.'); };
const topics = (after) => h('div', { class: 'catchips topicchips', role: 'group', 'aria-label': '먼저 배울 주제' }, TOPICS.map(([v, t]) => btn(t, () => { change({ topic: v }); after(t); }, 'pick', { 'aria-pressed': String(v === P().topic) })));
export function openSteps(o = {}) { leave(); if (o.start) return begin(o.quick); overview(); }
function overview() {
  const p = P(), lv = myLevel(), cur = stageNow(p, lv), st = openStage(p, cur) || 6, n = sizeNow(p, lv), total = inStage(st).length, got = total - left(p, st), due = duePath(p, S.today).length;
  fillEl(root(), h('article', { class: 'panel stepnow' }, h('p', { class: 'breath-kick' }, `지금 ${st}단계`), h('h2', {}, STAGES[st - 1].name), bar(got / total, `${total}문장 가운데 ${got}문장`), h('p', { class: 'muted' }, `${got} / ${total}문장 · 다시 볼 문장 ${due}개 · 오래 기억하는 문장 ${learned(p)}개`), btn(half(p) ? '이어서 하기' : doneToday(p) ? '한 걸음 더 하기' : '오늘의 한 걸음 시작', begin, 'gold big'),
    h('p', { class: 'flabel' }, '하루에 만날 새 문장'), h('div', { class: 'catchips', role: 'group', 'aria-label': '하루 분량' }, SIZES.map(([v, t]) => btn(`${t} ${v}개`, () => { change({ size: v }); overview(); }, 'pick', { 'aria-pressed': String(v === n) }))), h('p', { class: 'muted small-text' }, '다시 볼 문장은 이 수의 두 배까지만 나와요. 밀리면 새 문장을 줄여 드려요.'),
    h('p', { class: 'flabel' }, '먼저 배울 주제'), topics(() => overview()), h('p', { class: 'muted small-text' }, '고른 주제의 문장이 먼저 나오고, 다 배우면 나머지가 이어져요.')),
    h('h2', { class: 'listtitle' }, '첫마디부터 고급까지'), h('ol', { class: 'stagemap' }, STAGES.map((s) => { const all = inStage(s.n), g = all.length - left(p, s.n), x = all[Math.floor(all.length / 2)]; return h('li', { class: s.n === st ? 'now' : g === all.length ? 'ok' : '' }, h('i', { 'aria-hidden': 'true' }, g === all.length ? '✓' : String(s.n)), h('div', {}, h('b', {}, s.name), h('small', {}, s.does), h('p', { lang: 'en' }, x.en), h('small', {}, `${g} / ${all.length}문장`)), s.n !== st && left(p, s.n) > 0 && btn('여기부터', () => { put(move(P(), s.n)); overview(); scrollTo({ top: 0, behavior: 'smooth' }); }, 'secondary', { 'aria-label': `${s.n}단계 ${s.name}부터 하기` })); })),
    h('p', { class: 'muted center small-text' }, '같은 문장이 새 문장으로 두 번 나오지 않아요. 단계를 옮겨도 지금까지 한 것은 그대로 남아요.'), h('div', { class: 'breath-more' }, btn('레벨 테스트로 자리 찾기', () => go('level'), 'linkbtn')));
}

/* 한 걸음 */
function begin(quick) { let p = P(); if (!half(p)) { const q = today(p); p = put({ ...p, now: quick === true ? short(q) : q }); } step(); }
const SPEAK = ['say', 'recall'];
function step() {
  quiet(); hush(); const my = ++turn, p = P(), r = p.now, q = r?.list[r.i]; if (!r) return overview(); if (!q) return end(); const x = lineOf(q); if (!x) { r.i++; put(p); return step(); }
  const lamp = bar(r.i / r.list.length, `${r.list.length}문제 가운데 ${r.i}문제`), fb = h('p', { class: 'feedback gamefb', 'aria-live': 'polite' }), body = h('div', { class: 'gq' }), foot = h('div', { class: 'gfoot' }), hear = (t = '듣기', v) => btn(`${v ? '🐢' : '🔊'} ${t}`, () => speak(x.en, v), 'secondary');
  const part = q.t === 'say' ? '말하기' : q.redo ? '한 번 더' : q.neu ? '새 문장' : '다시 만난 문장', head = (t) => [h('p', { class: 'breath-kick', tabindex: '-1' }, part), h('h2', { class: 'qask' }, t)];
  let hinted = false; const next = () => { if (my === turn) step(); }, save = (fn) => { const v = P(); if (!v.now) return; fn(v.now); v.now.i++; put(v); };
  /** 채점: 처음 답한 결과만 기록하고, 틀린 문장은 이번 걸음 끝에 한 번 더 냅니다. */
  const settle = (ok, msg) => {
    if (my !== turn) return; let v = P(); if (!v.now) return; if (!q.redo) { if (q.k) v = mark(v, q.k, ok, S.today, q.neu && q.t === 'type' && !hinted); bankGrade(x.en, ok); v.now.first++; if (ok) v.now.right++; }
    if (!ok) { const at = v.now.list.findIndex((y, i) => i > v.now.i && y.t === 'say'), z = { ...q, redo: true, t: q.t === 'recall' ? 'blank' : q.t }; v.now.list.splice(at < 0 ? v.now.list.length : at, 0, z); } v.now.i++; put(v);
    sfx(ok ? 'ok' : 'no'); fb.textContent = msg || (ok ? '맞았어요!' : '괜찮아요. 조금 뒤에 한 번 더 나와요.'); fb.classList.toggle('error', !ok);
    const more = h('div', { class: 'stepmore' }, x.word && h('p', { class: 'wordline' }, h('b', { lang: 'en' }, x.word), ' ', x.wordko), h('div', { class: 'ghear' }, hear('다시 듣기'), hear('천천히', 0.55), !starOf(x.en) && btn('＋ 별로 담기', (e) => { const l = inLib(x.en); if (collect({ en: x.en, ko: x.ko, cat: l?.cat, src: '기본 표현' })) { const b = e.currentTarget; toast('새 별이 떴어요.'); b.disabled = true; b.textContent = '✓ 담았어요'; } }, 'secondary')), noteBox(x.en)); fb.after(more);
    fillEl(foot, btn('다음', next, 'primary big')); foot.firstChild.focus({ preventScroll: true });
  };
  if (q.t === 'pick' || q.t === 'type' || q.t === 'blank' || q.t === 'other') {
    const b = blank(x, q.t === 'other'), slot = h('span', { class: 'gslot' }, '\u00a0'), line = h('p', { class: 'gen', lang: 'en' }, b.before, slot, b.after), easy = q.t === 'pick' || (q.t !== 'type' && (x.s || 1) <= 2);
    if (easy && q.t !== 'other') { const os = options(x).map((o) => h('button', { type: 'button', class: 'gopt', lang: 'en', onclick: (e) => { const ok = o === b.answer; os.forEach((z) => { z.disabled = true; if (z.textContent === b.answer) z.classList.add('right'); }); if (!ok) e.currentTarget.classList.add('miss'); slot.textContent = b.answer; speak(x.en); settle(ok); } }, o)); fillEl(body, head('빈칸에 들어갈 말은?'), h('p', { class: 'gko' }, x.ko), line, h('div', { class: 'gopts short' }, os)); }
    else {
      const input = h('input', { maxlength: 40, lang: 'en', 'aria-label': `빈칸에 들어갈 말. 첫 글자는 ${b.answer[0]}`, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' }), clue = h('p', { class: 'ghint', lang: 'en' }, peek(b.answer)); let tried = false;
      const close = (ok, msg) => { input.disabled = true; clue.remove(); slot.textContent = b.answer; speak(x.en); settle(ok, msg); }, sub = (e) => { e?.preventDefault?.(); if (input.disabled || !input.value.trim()) return; const g = check(input.value, b.answer); if (g === 'ok') return close(true); if (g === 'spell') return close(true, `맞았어요. 철자만 살펴보세요: ${b.answer}`); if (g === 'form' && !tried) { tried = true; fb.textContent = '말은 맞았어요. 여기서는 모양이 조금 달라요. 한 번 더 써 보세요.'; input.select(); return; } close(false, g === 'form' ? `말은 맞고 모양만 달라요: ${b.answer}` : `정답은 ${b.answer}. 조금 뒤에 한 번 더 나와요.`); };
      fillEl(body, head('빈칸을 떠올려 써 보세요'), h('p', { class: 'gko' }, x.ko), line, clue, h('form', { class: 'stepform', onsubmit: sub }, input)); fillEl(foot, btn('힌트', (e) => { hinted = true; clue.textContent = peek(b.answer, true); e.currentTarget.disabled = true; input.focus({ preventScroll: true }); }), btn('모르겠어요', () => close(false, `정답은 ${b.answer}. 조금 뒤에 한 번 더 나와요.`)), btn('확인', sub, 'primary'));
    }
  } else if (q.t === 'tiles') {
    const ok = btn('확인', () => { const good = norm(box.text()) === norm(x.en); box.lock(); speak(x.en); settle(good, good ? '' : `정답: ${x.en}`); }, 'primary'), box = orderBox(scramble(x.en), { onChange: (_, full) => { ok.disabled = !full; } }); ok.disabled = true; fillEl(body, head('문장을 만들어 보세요'), h('p', { class: 'gko' }, x.ko), box.el); fillEl(foot, btn('처음부터', () => box.reset()), ok);
  } else if (q.t === 'hear') {
    const text = h('p', { class: 'gen hidden', lang: 'en' }, x.en), os = meanings(x).map((o) => h('button', { type: 'button', class: 'gopt', lang: 'ko', onclick: (e) => { const ok = o === x.ko; os.forEach((z) => { z.disabled = true; if (z.textContent === x.ko) z.classList.add('right'); }); if (!ok) e.currentTarget.classList.add('miss'); text.classList.remove('hidden'); settle(ok); } }, o)); fillEl(body, head('들리는 문장의 뜻은?'), text, h('div', { class: 'ghear' }, hear('다시 듣기'), hear('천천히', 0.55), btn('지금은 못 들어요', (e) => { text.classList.remove('hidden'); e.currentTarget.remove(); }, 'linkbtn')), h('div', { class: 'gopts' }, os)); speak(x.en);
  } else if (q.t === 'recall') {
    const model = h('p', { class: 'gen hidden', lang: 'en' }, x.en); fillEl(body, head('영어로 말해 보세요'), h('p', { class: 'gko big' }, x.ko), model); fillEl(foot, btn('정답 보기', () => { model.classList.remove('hidden'); speak(x.en); fillEl(foot, btn('막혔어요', () => settle(false)), btn('바로 나왔어요', () => settle(true, '좋아요. 한참 뒤에 다시 만나요.'), 'primary')); }, 'primary big'));
  } else {
    const nth = r.list.slice(0, r.i + 1).filter((y) => y.t === 'say').length, all = r.list.filter((y) => y.t === 'say').length, model = h('div', { class: 'hidden' }, h('p', { class: 'gen', lang: 'en' }, x.en), h('div', { class: 'ghear' }, hear('다시 듣기'), hear('천천히', 0.55))), box = sayBox(x.en, { past: false, onSaid: () => { if (my !== turn) return; const v = P(); if (v.now && !v.now.said.includes(x.en)) { v.now.said.push(x.en); put(v); } if (!fb.textContent) { fb.textContent = '잘 말했어요!'; sfx('ok'); } fillEl(foot, btn(nth < all ? '다음 문장' : '오늘의 한 걸음 마치기', () => { save(() => {}); next(); }, 'primary big')); } }); box.classList.add('hidden');
    fillEl(body, head(q.today ? `오늘의 단어 ${q.word}` : `소리 내어 말하기 ${nth}/${all}`), h('p', { class: 'gko big' }, x.ko), model, box); fillEl(foot, btn('문장 보고 따라 말하기', () => { model.classList.remove('hidden'); box.classList.remove('hidden'); speak(x.en); fillEl(foot, btn('건너뛰기', () => { save(() => {}); next(); }, 'linkbtn')); box.querySelector('.saybtn').focus({ preventScroll: true }); }, 'primary big'));
  }
  fillEl(root(), h('article', { class: 'panel gamepanel play' }, h('div', { class: 'ghead' }, h('button', { type: 'button', class: 'xbtn', 'aria-label': '그만하기', onclick: () => { toast('여기까지 저장했어요. 이어서 할 수 있어요.'); go('home'); } }, '✕'), lamp, h('span', { class: 'gcombo' }, `${r.i + 1}/${r.list.length}`)), body, fb, foot)); scrollTo({ top: 0, behavior: 'instant' }); (body.querySelector('.stepform input') || body.querySelector('.breath-kick')).focus({ preventScroll: true });
}
/** 첫 걸음을 마친 날 한 번만 묻습니다. 고르지 않아도 골고루 나옵니다. */
function topicAsk() { const box = h('div', { class: 'note' }); fillEl(box, h('p', {}, '내일은 어떤 문장부터 만날까요?'), topics((t) => fillEl(box, h('p', { role: 'status' }, `좋아요. 내일부터 ${t} 문장이 먼저 나와요.`)))); return box; }
/** 앱에 있는 문장만 담습니다. 내가 적은 문장은 넣지 않습니다. */
const talkLines = (r) => { const l = r.list.filter((q) => (q.k || q.today) && !q.redo).map(lineOf).filter(Boolean); return l.filter((x, i) => l.findIndex((y) => y.en === x.en) === i).slice(-6); };
async function end() {
  const my = ++turn, was = P(), r = was.now, up0 = stageNow(was, r.stage), p = put(finish(was, r, S.today)), adv = advice(p, r.stage), rose = p.stage > up0 && p.stage > r.stage, said = r.said; sfx('win');
  // 오늘 기록이 없을 때만 남깁니다. 이미 한 기록과 쉬는 날은 건드리지 않습니다.
  bankAdd(r.list.filter((q) => q.t === 'say').map(lineOf).filter((x) => x && said.includes(x.en)).map((x) => ({ en: x.en, ko: x.ko })));
  if (!S.logs[S.today] && said.length >= minFor('starter')) { try { await saveLog(S.today, { status: 'done', mode: said.length >= minFor(S.me.mode) && MODES[S.me.mode] ? S.me.mode : 'starter', category: '생활 영어', topic: `매일 한 걸음 · ${STAGES[r.stage - 1].name}`, sentences: said.slice(0, 12).join('\n'), voice: true, shared: !!local.get('shareDefault') }); } catch { /* 기록하지 못해도 길은 이어집니다 */ } }
  const pr = await proofNow().catch(() => null); if (my !== turn) return; const pct = r.first ? Math.round((r.right / r.first) * 100) : 100, news = r.list.filter((x) => x.neu && !x.redo).length;
  fillEl(root(), h('article', { class: 'panel gamepanel gresult' }, h('p', { class: 'qbig', 'aria-hidden': 'true' }, '🌟'), h('h2', { tabindex: '-1' }, `${p.steps}번째 걸음을 마쳤어요`), h('div', { class: 'qscore' }, !r.quick && [h('span', {}, h('b', {}, String(news)), '새 문장'), h('span', {}, h('b', {}, `${pct}%`), '한 번에 맞힘')], h('span', {}, h('b', {}, String(said.length)), '말한 문장')),
    rose && h('p', { class: 'note' }, `${r.stage}단계를 다 걸었어요. 다음은 ${p.stage}단계 ${STAGES[p.stage - 1].name}이에요.`), adv !== 0 && !rose && h('div', { class: 'note' }, h('p', {}, adv > 0 ? '두 번 이어서 다 맞혔어요. 한 단계 올라가 볼까요?' : '요즘 조금 어려우셨죠? 한 단계 쉽게 걸어도 좋아요.'), btn(`${r.stage + adv}단계 ${STAGES[r.stage + adv - 1].name}로 가기`, () => { put(move(P(), r.stage + adv)); openSteps(); }, 'secondary')),
    pr?.ready ? btn('인증 카드 올리기', () => go('proof'), 'gold big') : [h('p', { class: 'muted' }, `인증 녹음 ${Math.min(NEED, pr?.good || 0)}/${NEED}`), btn('녹음하고 인증하기', () => go('proof'), 'gold big')], p.steps === 1 && !p.topic && topicAsk(), h('div', { class: 'breath-more' }, btn('한 걸음 더', begin, 'linkbtn'), btn('내 길 보기', overview, 'linkbtn'), btn('AI 대화용 글 복사', () => copy(askTalk(talkLines(r)), '복사했어요. 쓰시는 AI 앱에 붙여 넣으면 오늘 문장으로 대화해요.'), 'linkbtn'), btn('첫 화면으로', () => go('home'), 'linkbtn')))); root().querySelector('h2').focus({ preventScroll: true });
}
