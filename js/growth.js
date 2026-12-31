import { LOCAL, $, h, fillEl, S, btn, toast, api, share, download, formatDay, face, act } from './core.js';
import { toCSV, lines, isMonth } from '../shared/rules.js';
import { statLine } from './train.js';
import { renderMarks } from './marks.js';
let month = '', go; export const setGo = (f) => { go = f; };
const ST = { done: '완료', rest: '휴식', rest_review: '휴식 확인 중', draft: '연습' };
export async function renderGrowth(p) {
  if (p) renderMarks($('marks')).then(() => p.marks && $('marks').scrollIntoView({ block: 'start', behavior: 'instant' }));
  month ||= S.today.slice(0, 7); const inp = $('recordMonth'); inp.value = month; inp.max = S.today.slice(0, 7); inp.onchange = () => { if (isMonth(inp.value)) { month = inp.value; renderGrowth(); } };
  let r; try { r = await api('GET', '/report?month=' + month); } catch (e) { return toast(e.message); }
  const ts = statLine(month), diff = r.sentences - r.prevSentences, max = Math.max(4, ...r.weeks.map((w) => w.sentences));
  const bars = r.weeks.map((w) => { const b = h('i'); b.style.height = Math.max(3, (w.sentences / max) * 100) + '%'; return h('div', { class: 'wbar', title: `${formatDay(w.start)} 주: ${w.sentences}문장` }, h('b', {}, w.sentences || ''), h('span', {}, b), h('small', {}, `${+w.start.slice(5, 7)}/${+w.start.slice(8)}`)); });
  fillEl($('report'), h('div', { class: 'bignum' }, h('strong', {}, r.sentences), h('span', {}, '문장을 내 말로 했어요')), r.prevSentences > 0 && h('p', { class: 'muted' }, diff === 0 ? '지난달과 같아요.' : `지난달보다 ${Math.abs(diff)}문장 ${diff > 0 ? '많아요' : '적어요. 천천히 이어가면 돼요'}.`),
    h('div', { class: 'wbars', role: 'img', 'aria-label': '주별 문장 수 ' + r.weeks.map((w) => `${formatDay(w.start)} 주 ${w.sentences}문장`).join(', ') }, bars),
    h('dl', { class: 'facts' }, [['학습한 날', r.target ? `${r.days}일 (목표일 ${r.target}일)` : `${r.days}일`], ['말하기', `${r.speaking}일`], ['새로 쓴 단어', `${r.newWords}개`], ['문장 길이', r.avgLength ? `평균 ${r.avgLength}단어${r.prevAvgLength ? ` (지난달 ${r.prevAvgLength})` : ''}` : '기록 전'], ['원투원', `${r.paired}일`], ['복습', r.review.rate === null ? '시작 전' : `${r.review.right}/${r.review.tried} 맞음`], ...(ts ? [['지난 문장 다시 쓴 날', ts.again], ['보기 없이 바로 나온 말', ts.hit]] : [])].map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])),
    r.newWordList.length > 0 && h('div', {}, h('h3', {}, '이번 달 처음 쓴 단어'), h('div', { class: 'words' }, r.newWordList.map((w) => h('span', { lang: 'en' }, w)))), h('div', { class: 'note' }, h('b', {}, '다음 한 걸음'), h('p', {}, r.next)),
    h('details', {}, h('summary', {}, '어떻게 계산하나요?'), h('p', {}, '목표일은 그 달 평일에서 공휴일과 휴식을 뺀 날이고, 오늘까지만 셉니다. 새 단어는 이전 달까지의 내 문장에 없던 단어예요. 시험 점수가 아니라 학습 활동을 보여 주는 숫자예요.')));
  $('copySummary').onclick = act(() => share(`🌱 EN Club ${+month.slice(5)}월 | ${S.me.name}\n학습 ${r.days}일 · 내 문장 ${r.sentences}개 · 말하기 ${r.speaking}일\n새로 쓴 단어 ${r.newWords}개 · 원투원 ${r.paired}일`));
  const list = Object.values(S.logs).filter((l) => l.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  $('exportRecords').onclick = () => { download(toCSV([['날짜', '이름', '상태', '분야', '주제', '문장', '질문', '말하기', '짝 대화', '즉흥 말하기', '동료 도움', '출처'], ...list.map((l) => [l.date, S.me.name, ST[l.status], l.category, l.topic, l.sentences, l.question, l.voice ? 'Y' : '', l.paired ? 'Y' : '', l.brave ? 'Y' : '', l.giver ? 'Y' : '', l.source === 'kakao' ? '카톡' : '앱'])]), `EN_Club_${month}.csv`, 'text/csv;charset=utf-8'); toast('기록 파일을 저장했어요.'); };
  fillEl($('recordsList'), list.length ? list.map((l) => h('button', { type: 'button', class: 'logrow', onclick: () => l.date <= S.today && go('learn', { date: l.date }) }, h('b', {}, formatDay(l.date)), h('span', {}, lines(l.sentences)[0] || l.reason || l.topic || '기록 없음'), h('span', { class: 'tag' + (l.status === 'done' ? ' done' : '') }, ST[l.status] + (l.source === 'kakao' ? ' · 카톡' : '')))) : h('p', { class: 'empty' }, '이 달의 기록이 아직 없어요.'));
  const all = Object.values(S.logs).filter((l) => l.status === 'done'); fillEl($('badges'), [['First Voice', '첫 영어 음성', all.some((l) => l.voice), '♪'], ['Good Listener', '짝과 영어로 대화', all.some((l) => l.paired), '♧'], ['Brave Speaker', '대본 없이 30초', all.some((l) => l.brave), '★'], ['Givers Gain', '동료에게 도움', all.some((l) => l.giver) || S.data.contributions.some((c) => c.kind === '재능기부'), '♥']].map(([n, d, on, s]) => h('div', { class: 'badgecard' + (on ? '' : ' locked') }, h('span', { class: 'symbol', 'aria-hidden': 'true' }, s), h('strong', {}, n), h('span', {}, d), h('span', {}, on ? '받았어요' : '도전 중')))); wall();
}
async function wall() {
  if (LOCAL) return;
  const t = S.data.team; $('teamText').textContent = t.hidden ? '이번 주 세 명 이상 참여하면 함께 만든 문장 수가 보여요.' : `이번 주 ${t.people}명이 함께 ${t.sentences}문장을 만들었어요. 목표 ${t.goal}문장`; $('teamBar').style.width = Math.min(100, (t.sentences / t.goal) * 100) + '%';
  try { const { items } = await api('GET', '/wall'); fillEl($('wall'), items.length ? items.map((i) => h('article', { class: 'wallitem' }, face(i), h('div', {}, h('b', {}, i.name), h('small', {}, ` ${formatDay(i.date)}`), lines(i.sentences).slice(0, 4).map((s) => h('p', { lang: 'en' }, s)), i.id !== S.me.id ? btn(i.mine ? '👏 응원했어요' : '👏 응원하기', async () => { await api('POST', '/wall/cheer', { id: i.id, date: i.date }); wall(); }, 'quiet small', { disabled: !!i.mine }) : i.cheers > 0 && h('small', {}, `👏 ${i.cheers}명이 응원했어요`)))) : h('p', { class: 'empty' }, '회원이 공유를 켠 문장만 여기에 보여요.')); } catch (e) { toast(e.message); }
}
