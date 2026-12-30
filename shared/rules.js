// 서버와 화면이 같은 기준을 쓰도록 날짜·학습 규칙을 한곳에 둡니다. (한국시간 기준)
export const VERSION = '4.0.0';
export const UP_START = '2027-01-04';
export const UP_WEEKS = 15;
export const WEEKDAYS = ['월', '화', '수', '목', '금'];
export const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
export const CATEGORIES = ['생활 영어', '비즈니스 영어', '책 · 기사', '영화 · 드라마', 'UP 공통 학습', '팝송 · GMP', '영어 앱 · 강의', '기타'];
export const UP_CATEGORY = 'UP 공통 학습';
export const MODES = {
  starter: { min: 2, minutes: 5, name: '시작', label: '5분 · 영어 2문장', voice: '20초' },
  builder: { min: 4, minutes: 10, name: '성장', label: '10분 · 영어 4문장', voice: '30초' },
  challenger: { min: 4, minutes: 15, name: '도전', label: '15분 · 영어 4문장 + 즉흥 말하기', voice: '60초' },
};
export const WEEK_PROGRAMS = [
  ['My Story', '내 이야기를 한 줄로 말해요.'],
  ['UP 챌린지', '공통 교재 한 장면 또는 자유 학습.'],
  ['Talk Day', '파트너 질문에 영어로 답해요.'],
  ['UP 챌린지', '다음 장면 또는 자유 학습.'],
  ['Referral Friday', '동료 소개, 감사 표현을 나눠요.'],
];
// 2027년 평일에 걸리는 공휴일(월력요항 보도 기준). 운영실에서 고칠 수 있습니다.
export const HOLIDAYS_2027 = [
  ['2027-01-01', '신정'], ['2027-02-08', '설날 연휴'], ['2027-02-09', '설날 대체공휴일'], ['2027-03-01', '삼일절'],
  ['2027-05-03', '노동절 대체공휴일'], ['2027-05-05', '어린이날'], ['2027-05-13', '부처님오신날'], ['2027-07-19', '제헌절 대체공휴일'],
  ['2027-08-16', '광복절 대체공휴일'], ['2027-09-14', '추석 연휴'], ['2027-09-15', '추석'], ['2027-09-16', '추석 연휴'],
  ['2027-10-04', '개천절 대체공휴일'], ['2027-10-11', '한글날 대체공휴일'], ['2027-12-27', '성탄절 대체공휴일'],
];

const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
export const todayKST = (now = new Date()) => fmt.format(now);
export const dateNum = (d) => Date.parse(d + 'T00:00:00Z');
export const isDate = (d) => typeof d === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(d) && Number.isFinite(dateNum(d)) && new Date(dateNum(d)).toISOString().slice(0, 10) === d;
export const isMonth = (m) => typeof m === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(m);
export const addDays = (d, n) => new Date(dateNum(d) + n * 86400000).toISOString().slice(0, 10);
export const dow = (d) => new Date(dateNum(d)).getUTCDay();
export const isWeekend = (d) => dow(d) === 0 || dow(d) === 6;
export const monday = (d) => addDays(d, -((dow(d) + 6) % 7));
export const sundayOf = (d) => addDays(monday(d), 6);
export const weekDates = (d) => Array.from({ length: 5 }, (_, i) => addDays(monday(d), i));
export const formatDay = (d) => { const [, m, day] = d.split('-'); return `${+m}/${+day} (${DAY_NAMES[dow(d)]})`; };
export const upWeekOf = (d) => Math.min(UP_WEEKS, Math.max(1, Math.floor((dateNum(d) - dateNum(UP_START)) / 604800000) + 1));
/** 화·목이면 그 주의 교재 장면 번호, 아니면 0 */
export function sceneForDate(d) {
  const w = Math.floor((dateNum(d) - dateNum(UP_START)) / 604800000) + 1;
  if (w < 1 || w > UP_WEEKS) return 0;
  return dow(d) === 2 ? (w - 1) * 2 + 1 : dow(d) === 4 ? w * 2 : 0;
}
export const sceneDate = (n) => addDays(UP_START, Math.floor((n - 1) / 2) * 7 + (n % 2 ? 1 : 3));

export const lines = (s) => String(s ?? '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
export const englishLines = (s) => lines(s).filter((x) => /[A-Za-z]{2,}/.test(x));
export const minFor = (mode) => (MODES[mode] ?? MODES.builder).min;

/** 그 주 일요일 23:59까지 보충할 수 있습니다. */
export const canComplete = (date, today) => date <= today && today <= sundayOf(date);

/** 저장 전 검사. 문제가 있으면 안내 문장을, 없으면 빈 문자열을 돌려줍니다. */
export function studyProblem(log, { today, alreadyDone = false }) {
  if (!isDate(log.date) || log.date > today) return '오늘 또는 지난 날짜를 골라 주세요.';
  if (!alreadyDone && !canComplete(log.date, today)) return '그 주 일요일이 지나 완료로 바꿀 수 없어요. 연습 기록으로는 저장할 수 있어요.';
  const min = minFor(log.mode);
  const n = englishLines(log.sentences).length;
  if (n < min) return `영어 문장이 ${min - n}개 더 필요해요.`;
  if (!log.voice) return '소리 내어 말한 뒤 ‘말했어요’를 눌러 주세요.';
  return '';
}

/** 휴식: 미리 또는 다음 날까지 알리면 바로 인정, 그보다 늦으면 운영진 확인. */
export const restStatus = (date, today) => (today <= addDays(date, 1) ? 'rest' : 'rest_review');

const holidaySet = (holidays) => (holidays instanceof Set ? holidays : new Set(holidays));
/** 한 주 진행: 공휴일과 휴식은 목표에서 뺍니다. */
export function weekProgress(byDate, holidays, today) {
  const hs = holidaySet(holidays);
  const days = weekDates(today).map((d, i) => {
    const s = byDate[d]?.status;
    const state = s === 'done' ? 'done' : hs.has(d) ? 'holiday' : s === 'rest' ? 'rest' : s === 'rest_review' ? 'review' : d > today ? 'future' : d === today ? 'today' : 'open';
    return { date: d, name: WEEKDAYS[i], state };
  });
  const target = days.filter((x) => !['holiday', 'rest', 'review'].includes(x.state)).length;
  return { days, target, done: days.filter((x) => x.state === 'done').length };
}
/** 이어온 날: 주말·공휴일·휴식은 건너뛰고, 오늘을 아직 안 했어도 끊긴 것으로 보지 않습니다. */
export function streak(byDate, holidays, today) {
  const hs = holidaySet(holidays);
  let n = 0;
  for (let i = 0, d = today; i < 400; i++, d = addDays(d, -1)) {
    const s = byDate[d]?.status;
    if (s === 'done') { n++; continue; }
    if (isWeekend(d) || hs.has(d) || s === 'rest' || s === 'rest_review' || d === today) continue;
    break;
  }
  return n;
}
/** 이번 주에 아직 보충할 수 있는 평일 */
export const makeupDays = (byDate, holidays, today) =>
  weekProgress(byDate, holidays, today).days.filter((x) => x.state === 'open').map((x) => x.date);

export function csvField(x) {
  let s = String(x ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
export const toCSV = (rows) => '\uFEFF' + rows.map((r) => r.map(csvField).join(',')).join('\r\n');
export const won = (n) => Number(n || 0).toLocaleString('ko-KR') + '원';
export const MISS_FEE = 2000, MONTH_FEE = 10000, MONEY_KINDS = ['미수행 기여금', '자율 금전 기여'], MONEY_MAX = 100000; // 뒤쪽 이름은 예전 기록용
export const missAmount = (days) => Math.min(31, Math.max(0, Math.floor(Number(days) || 0))) * MISS_FEE;

// 원투원 가능 시간: 요일(1=월 … 6=토, 0=일) + 시간대
export const SLOT_TIMES = [['07', '아침 7시'], ['12', '점심 12시'], ['20', '저녁 8시'], ['21', '밤 9시']];
export const SLOT_DAYS = [1, 2, 3, 4, 5, 6, 0];
export const isSlot = (s) => /^[0-6]-(07|12|20|21)$/.test(s);
export const slotLabel = (s) => { const [d, t] = s.split('-'); return `${DAY_NAMES[+d]} ${SLOT_TIMES.find((x) => x[0] === t)?.[1] ?? t}`; };
export function nextSlotDate(slot, today) {
  const d = +slot.split('-')[0];
  for (let i = 1; i <= 7; i++) if (dow(addDays(today, i)) === d) return addDays(today, i);
  return today;
}
/** 추천 점수: 겹치는 시간 > 오래 안 만난 사이 > 강점과 목표가 맞는 사이 */
export function matchPartners(me, others, lastMet, today) {
  const words = (s) => new Set(String(s || '').toLowerCase().split(/[^0-9a-z가-힣]+/).filter((w) => w.length > 1));
  const overlap = (a, b) => [...words(a)].some((x) => [...words(b)].some((y) => x.includes(y) || y.includes(x)));
  return others.map((o) => {
    const slots = o.slots.filter((s) => me.slots.includes(s));
    const met = lastMet[o.id];
    const days = met ? Math.round((dateNum(today) - dateNum(met)) / 86400000) : null;
    const reasons = [];
    let score = 0;
    if (slots.length) { score += 50 + Math.min(slots.length, 4) * 5; reasons.push(`시간 ${slots.length}개가 겹쳐요`); }
    if (days === null) { score += 25; reasons.push('아직 대화한 적이 없어요'); } else { score += Math.min(20, Math.floor(days / 3)); if (days >= 14) reasons.push(`${days}일 만의 대화예요`); }
    if (overlap(me.goal, o.strength)) { score += 15; reasons.push('내가 배우고 싶은 것을 잘해요'); }
    if (overlap(o.goal, me.strength)) { score += 10; reasons.push('내 강점이 도움이 돼요'); }
    return { id: o.id, name: o.name, slots, score, reasons };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ko'));
}
