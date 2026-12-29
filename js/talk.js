// 깃허브판 원투원: 자동 매칭 대신, 고른 시간을 카톡에 올릴 글로 만들어 줍니다.
import { $, h, fillEl, S, act, btn, toast, api, copy, share } from './core.js';
import { SLOT_DAYS, SLOT_TIMES, DAY_NAMES, slotLabel } from '../shared/rules.js';
import { PROMPTS } from '../shared/content.js';
let pi = 0; export const setGo = () => {};
const TOPICS = ['자유 대화', 'UP 표현', '비즈니스', '여행 · 생활 영어'];
export function renderTalk() {
  const p = PROMPTS[pi % PROMPTS.length]; $('talkPrompt').textContent = p; $('nextPrompt').onclick = () => { pi++; renderTalk(); }; $('copyPrompt').onclick = act(() => copy(p));
  const mine = new Set(S.me.slots), topic = h('select', { 'aria-label': '주제' }, TOPICS.map((t) => h('option', {}, t))), chosen = SLOT_DAYS.flatMap((d) => SLOT_TIMES.map(([t]) => `${d}-${t}`)).filter((s) => mine.has(s));
  fillEl($('talkShare'), h('p', {}, chosen.length ? `되는 시간: ${chosen.map(slotLabel).join(', ')}` : '아래 ‘가능한 시간’에서 되는 시간을 먼저 골라 주세요.'), topic, h('div', { class: 'actions' }, btn('카톡에 올리기', () => { if (!chosen.length) return toast('되는 시간을 먼저 골라 주세요.'); return share(`🤝 영어 원투원 20분, 함께하실 분!\n${S.me.name} · ${topic.value}\n\n되는 시간\n${chosen.map((s) => '· ' + slotLabel(s)).join('\n')}\n\n맞는 시간에 답장 주시면 약속이에요.\n💬 ${p}`); }, 'primary')), h('p', { class: 'muted small-text' }, '대화한 날에는 ‘내 문장 쓰기 → 더 적기’에서 ‘파트너와 영어로 대화했어요’를 눌러 주세요.'));
  fillEl($('slotGrid'), h('span'), SLOT_DAYS.map((d) => h('b', {}, DAY_NAMES[d])), SLOT_TIMES.map(([t, label]) => [h('small', {}, label), SLOT_DAYS.map((d) => { const s = `${d}-${t}`; return h('button', { type: 'button', 'aria-label': slotLabel(s), 'aria-pressed': String(mine.has(s)), onclick: act(async () => { mine.has(s) ? mine.delete(s) : mine.add(s); S.me = (await api('PUT', '/me', { slots: [...mine] })).me; renderTalk(); }) }, mine.has(s) ? '✓' : ''); })]));
}
