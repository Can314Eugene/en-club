// 깃허브판 나눔: 내 기여는 이 기기에만 남고, 재능은 카톡 글로 나눕니다.
import { $, h, fillEl, S, btn, toast, api, field, sheet, closeSheet, confirmSheet, share, refresh } from './core.js';
import { won, suggestedAmount } from '../shared/rules.js';
let g;
export async function renderGiving() {
  g = await api('GET', '/giving'); const a = h('input', { maxlength: 60, placeholder: '예: 자기소개 영어 다듬기' }), b = h('input', { maxlength: 100, placeholder: '예: 화요일 저녁, 카톡으로 20분' });
  fillEl($('talentShare'), h('p', { class: 'muted' }, '“발음 10분 봐드려요”처럼 작아도 좋아요.'), field('무엇을 나눌까요?', a), field('방법과 시간', b, '선택'), btn('카톡에 올리기', () => { if (!a.value.trim()) return toast('나눌 재능을 적어 주세요.'); return share(`🎁 재능 나눔 | ${S.me.name}\n${a.value.trim()}${b.value.trim() ? '\n' + b.value.trim() : ''}\n\n필요하신 분은 편하게 답장 주세요!`); }, 'primary'));
  $('addGive').onclick = giveSheet; const mine = S.data.contributions;
  fillEl($('myGive'), mine.length ? mine.slice(0, 12).map((c) => h('div', { class: 'listrow' }, h('span', {}, `${c.month} · ${c.kind}${c.amount ? ' ' + won(c.amount) : ''}${c.note ? ` (${c.note})` : ''}`), btn('지우기', async () => { if (await confirmSheet('이 기록을 지울까요?', '나만 보던 기록이 지워져요.', '지우기', true)) { await api('DELETE', '/contributions/' + c.id); await refresh(); renderGiving(); } }, 'linkbtn'))) : h('p', { class: 'muted' }, '아직 기록이 없어요. 기록하지 않아도 불이익은 없어요.'), h('p', { class: 'muted small-text' }, '이 기록은 이 기기에만 있고 운영진에게 전달되지 않아요.'));
}
function giveSheet() {
  const kind = h('select', {}, g.kinds.map((k) => h('option', {}, k))), note = h('input', { maxlength: 120, placeholder: '예: 유용한 표현 5개 정리' }), amount = h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 10000, step: 1000, value: 2000 }), days = h('input', { type: 'number', inputmode: 'numeric', min: 0, max: 31, value: 0 }), hint = h('p', { class: 'muted' });
  const calc = () => { hint.textContent = `참고 금액 ${won(suggestedAmount(days.value))} · 참고일 뿐, 0원이어도 괜찮아요.`; }; days.oninput = calc; calc();
  const money = h('div', { class: 'hidden' }, field('내가 정한 금액 (원)', amount), h('details', {}, h('summary', {}, '참고 금액 계산해 보기'), field('쉬어간 평일 수', days), hint), h('p', { class: 'note' }, '여기서 결제되지 않아요. 청구서도, 미납 기록도 만들지 않아요.')); kind.onchange = () => money.classList.toggle('hidden', kind.value !== '자율 금전 기여');
  sheet('이번 달 나의 기여', field('방법', kind), money, field('메모', note, '선택'), btn('기록하기', async () => { await api('POST', '/contributions', { kind: kind.value, amount: +amount.value, note: note.value }); closeSheet(); await refresh(); toast('기록했어요. 고맙습니다!'); renderGiving(); }, 'primary big'));
}
