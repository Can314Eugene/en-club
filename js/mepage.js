// 나: 내 우주의 지금, 과거의 목소리, 모임 기록과 설정으로 가는 길.
import { $, h, fillEl, S, btn, formatDay } from './core.js';
import { stage, glow } from '../shared/stars.js';
import { stars, syncLogs } from './sky.js';
import { allVoices, quiet, player, ago } from './voices.js';
import { openStar } from './starcard.js';
let go = () => {}; export const setGo = (f) => { go = f; };
export async function renderMe() {
  syncLogs(); quiet(); const list = stars(), st = stage(list.length), spoken = list.filter((x) => glow(x) >= 1).length, talk = list.filter((x) => glow(x) >= 2).length, real = list.filter((x) => x.real).length;
  fillEl($('meTop'), h('p', { class: 'breath-kick' }, `${S.me.name}님의 영어 우주`), h('h2', {}, st.name), h('p', { class: 'muted' }, st.next ? `${st.next.name}까지 ${st.next.left}문장. 서두르지 않아도 별은 사라지지 않아요.` : '별은 사라지지 않아요.'), h('div', { class: 'mestats' }, [['모은 별', list.length], ['말해 본 별', spoken], ['대화에 쓴 별', talk], ['실제로 쓴 별', real]].map(([a, b]) => h('div', {}, h('strong', {}, b), h('span', {}, a)))), h('div', { class: 'actions' }, btn('우주 보기', () => go('universe'), 'primary'), btn('내 별의 가락 듣기', () => go('walk', { sing: true }))));
  const v = await allVoices(), by = new Map(); for (const x of v) { const k = x.id.replace(/:(first|last)$/, ''); by.set(k, { ...by.get(k), [x.id.endsWith(':first') ? 'first' : 'last']: x }); } const pairs = [...by.values()].filter((p) => p.first).sort((a, b) => a.first.date.localeCompare(b.first.date));
  if (!$('mePast')) return; fillEl($('mePast'), h('h2', {}, '과거의 나'), pairs.length ? [h('p', { class: 'muted' }, `목소리를 남긴 문장이 ${pairs.length}개예요. 가장 오래된 것부터 보여 드려요.`), pairs.slice(0, 3).map(({ first, last }) => h('div', { class: 'pastitem' }, h('button', { type: 'button', class: 'nearopen', onclick: () => openStar(first.en) }, h('span', {}, h('b', { lang: 'en' }, first.en), h('small', {}, `${ago(first.date)}의 목소리${last ? '와 최근 목소리' : ''}`))), h('div', { class: 'mark-pair' }, h('div', { class: 'mark-card' }, h('b', {}, `처음 · ${formatDay(first.date)}`), player(first)), last && h('div', { class: 'mark-card' }, h('b', {}, `최근 · ${formatDay(last.date)}`), player(last)))))] : h('p', { class: 'muted' }, '별을 열고 따라 말하면 그날의 목소리가 여기에 남아요. 시간이 지나 다시 들어 보세요.'), h('a', { class: 'secondary linkbutton', href: '#records' }, '한 달에 한 번, 60초 목소리 비교'));
}
