// 깃허브판 나눔: 내 기여는 이 기기에만 남고, 재능은 카톡 글로 나눕니다.
import { $, h, fillEl, S, btn, toast, api, field, sheet, closeSheet, confirmSheet, share, refresh } from './core.js';
import { won, missAmount, MONEY_KINDS, MONEY_MAX } from '../shared/rules.js';
let g;
export async function renderGiving() {
  g = await api('GET', '/giving'); const a = h('input', { maxlength: 60, placeholder: '예: 자기소개 영어 다듬기' }), b = h('input', { maxlength: 100, placeholder: '예: 화요일 저녁, 카톡으로 20분' });
  fillEl($('talentShare'), h('p', { class: 'muted' }, '“발음 10분 봐드려요”처럼 작아도 좋아요.'), field('무엇을 나눌까요?', a), field('방법과 시간', b, '선택'), btn('카톡에 올리기', () => { if (!a.value.trim()) return toast('나눌 재능을 적어 주세요.'); return share(`🎁 재능 나눔 | ${S.me.name}\n${a.value.trim()}${b.value.trim() ? '\n' + b.value.trim() : ''}\n\n필요하신 분은 편하게 답장 주세요!`); }, 'primary'));
  $('addGive').onclick = giveSheet; const mine = S.data.contributions;
  fillEl($('myGive'), mine.length ? mine.slice(0, 12).map((c) => h('div', { class: 'listrow' }, h('span', {}, `${c.month} · ${c.kind}${c.amount ? ' ' + won(c.amount) : ''}${c.note ? ` (${c.note})` : ''}`), btn('지우기', async () => { if (await confirmSheet('이 기록을 지울까요?', '나만 보던 기록이 지워져요.', '지우기', true)) { await api('DELETE', '/contributions/' + c.id); await refresh(); renderGiving(); } }, 'linkbtn'))) : h('p', { class: 'muted' }, '아직 기록이 없어요.'), h('p', { class: 'muted small-text' }, '이 기록은 이 기기에만 있고 운영진에게 전달되지 않아요.'));
}
function giveSheet() {
  const kind = h('select', {}, g.kinds.map((k) => h('option', {}, k))), note = h('input', { maxlength: 120, placeholder: '예: 유용한 표현 5개 정리' }), amount = h('input', { type: 'number', inputmode: 'numeric', min: 1, max: MONEY_MAX, step: 1000, value: 2000 }), days = h('input', { type: 'number', inputmode: 'numeric', min: 0, max: 31, value: 1 }), hint = h('p', { class: 'muted' });
  const calc = () => { const n = missAmount(days.value); hint.textContent = `하루 2,000원 × ${Math.floor(n / 2000)}일 = ${won(n)}`; if (n) amount.value = n; }; days.oninput = calc; calc();
  const money = h('div', { class: 'hidden' }, field('이번 달 못 한 평일 수', days, '채웠거나 쉰 날은 빼요'), hint, field('기여금 (원)', amount), h('p', { class: 'note' }, '여기서 결제되지는 않아요. 회계 담당자에게 직접 전해 주세요.')); kind.onchange = () => money.classList.toggle('hidden', !MONEY_KINDS.includes(kind.value));
  sheet('이번 달 나의 기여', field('방법', kind), money, field('메모', note, '선택'), btn('기록하기', async () => { await api('POST', '/contributions', { kind: kind.value, amount: +amount.value, note: note.value }); closeSheet(); await refresh(); toast('기록했어요. 고맙습니다!'); renderGiving(); }, 'primary big'));
}
