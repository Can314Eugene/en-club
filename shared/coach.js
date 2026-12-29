// 외부 전송 없이 기기 안에서 도는 기본 영어 점검. 규칙에 있는 것만 찾습니다.
import { englishLines } from './rules.js';
const ING = { meet: 'meeting', see: 'seeing', work: 'working', hear: 'hearing', visit: 'visiting', go: 'going', talk: 'talking', learn: 'learning', join: 'joining', start: 'starting', travel: 'traveling', have: 'having', do: 'doing', be: 'being', eat: 'eating', study: 'studying', make: 'making', get: 'getting' };
const PAST = { go: 'went', have: 'had', eat: 'ate', meet: 'met', see: 'saw', do: 'did', make: 'made', buy: 'bought', take: 'took', get: 'got', work: 'worked', study: 'studied', visit: 'visited', watch: 'watched', talk: 'talked', call: 'called' };
const keep = (from, to) => (from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);
// [이름, 찾기, 바꾸기, 설명]
const RULES = [
  ['i 대문자', /(^|[\s"(])i(?=$|[\s,.!?']|'m|'ll|'ve|'d)/g, (m, a) => a + 'I', '‘나’를 뜻하는 I는 언제나 대문자예요.'],
  ['같은 단어 반복', /\b(the|a|an|to|is|are|I|in|of|and)\s+\1\b/gi, (m, a) => a, '같은 단어가 두 번 들어갔어요.'],
  ['look forward to', new RegExp(`\\b(look(?:ing|s|ed)? forward to) (${Object.keys(ING).join('|')})\\b`, 'gi'), (m, a, b) => `${a} ${ING[b.toLowerCase()]}`, 'look forward to 뒤에는 -ing 모양이 와요.'],
  ['agree', /\b(I am|I'm|we are|we're|they are) agree\b/gi, (m, a) => ({ 'i am': 'I agree', "i'm": 'I agree', 'we are': 'We agree', "we're": 'We agree', 'they are': 'They agree' })[a.toLowerCase()], 'agree는 동사라서 am/are 없이 써요.'],
  ['discuss', /\b(discuss(?:ed|ing|es)?) about\b/gi, (m, a) => a, 'discuss는 about 없이 바로 써요.'],
  ['explain', /\b(explain(?:ed|s)?) (me|us|him|her|them)\b/gi, (m, a, b) => `${a} to ${b}`, 'explain 뒤에 사람이 오면 to가 필요해요.'],
  ['married', /\bmarried with\b/gi, () => 'married to', '‘~와 결혼한’은 married to예요.'],
  ['go home', /\b(go|went|going|come|came|back) to home\b/gi, (m, a) => `${a} home`, 'home 앞에는 to를 쓰지 않아요.'],
  ['go there', /\b(go|went|going|come|came) to (here|there)\b/gi, (m, a, b) => `${a} ${b}`, 'here/there 앞에는 to를 쓰지 않아요.'],
  ['비교급', /\bmore (better|easier|faster|bigger|smaller|cheaper|happier|older|younger)\b/gi, (m, a) => a, '이미 비교급이라 more가 필요 없어요.'],
  ['셀 수 없는 말', /\b(information|advice|equipment|homework|furniture|feedback|knowledge|luggage)s\b/gi, (m, a) => a, '이 말은 셀 수 없어서 -s를 붙이지 않아요.'],
  ['주어와 동사', /\b(he|she|it) (don't|have|go|want|need|like|work|do)\b(?! to be)/gi, (m, a, b) => `${a} ${({ "don't": "doesn't", have: 'has', go: 'goes', want: 'wants', need: 'needs', like: 'likes', work: 'works', do: 'does' })[b.toLowerCase()]}`, 'he/she/it 뒤에서는 동사 모양이 바뀌어요.', /\b(?:did|does|do|can|could|will|would|should|may|might|must|let|make|makes|made|help|helps|if|that)\s+$/i],
  ['주어와 동사', /\b(I|we|you|they) (has|doesn't|goes|wants|needs|likes)\b/gi, (m, a, b) => `${a} ${({ has: 'have', "doesn't": "don't", goes: 'go', wants: 'want', needs: 'need', likes: 'like' })[b.toLowerCase()]}`, 'I/we/you/they 뒤에는 기본 모양을 써요.', /\b(?:and|of|with|to|for|from|than)\s+$/i],
  ['be + 동사', /\b(I am|I'm|you are|we are|they are) (go|work|study|have|want|need|like|think|know)\b/gi, (m, a, b) => `${({ i: 'I', y: 'You', w: 'We', t: 'They' })[a[0].toLowerCase()]} ${b}`, 'am/are와 동사를 나란히 쓰지 않아요. (진행 중이면 -ing)'],
  ['very + 동사', /\b(I|we|they|you) very (like|love|want|enjoy|need|hope|appreciate)\b/gi, (m, a, b) => `${a} really ${b}`, '동사를 강조할 때는 really를 써요.'],
  ['a / an', /\b(a) (apple|idea|hour|English|email|event|office|umbrella|easy|important|interesting|old|open|online|early|excellent|amazing|honest|opportunity|issue|example|exam|egg|animal|airport|artist|engineer|expert|update|answer|order|offer|appointment)\b/gi, (m, a, b) => `${keep(a, 'an')} ${b}`, '모음 소리 앞에는 an을 써요.'],
  ['a / an', /\b(an) (university|useful|unique|European|user|uniform|union|one|good|new|nice|great|big|small|meeting|book|friend|business|customer|coffee)\b/gi, (m, a, b) => `${keep(a, 'a')} ${b}`, '자음 소리 앞에는 a를 써요.'],
  ['기간', /\bsince ((?:\d+|two|three|four|five|six|seven|ten|many|several) (?:years|months|weeks|days|hours))\b(?! ago)/gi, (m, a) => `for ${a}`, '기간에는 for, 시작한 때에는 since를 써요.'],
  ['요일 전치사', /\b(in|at) (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi, (m, a, b) => `${keep(a, 'on')} ${b}`, '요일 앞에는 on을 써요.'],
  ['시간 전치사', /\b(at|on) (the )?morning\b/gi, (m, a) => `${keep(a, 'in')} the morning`, '‘아침에’는 in the morning이에요.'],
  ['시각 전치사', /\b(in|on) (\d{1,2}(?::\d{2})? ?(?:o'clock|a\.?m\.?|p\.?m\.?))/gi, (m, a, b) => `${keep(a, 'at')} ${b}`, '시각 앞에는 at을 써요.'],
  ['약속', /\bhave (?:a |an )?(?:promise|promises)\b/gi, () => 'have plans', '만날 약속은 plans 또는 appointment예요.'],
  ['콩글리시', /\bhand ?phone\b/gi, () => 'cell phone', '휴대폰은 cell phone 또는 mobile phone이에요.'],
  ['콩글리시', /\bby walk\b/gi, () => 'on foot', '‘걸어서’는 on foot이에요.'],
  ['콩글리시', /^fighting[!.]*$/gi, () => 'You can do it!', '응원할 때는 You can do it!이 자연스러워요.'],
  ['must to', /\b(must|can|should|will|could|would) to\b/gi, (m, a) => a, '조동사 뒤에는 to 없이 동사가 와요.'],
  ['suggest', /\brecommend you to\b/gi, () => 'recommend that you', 'recommend 뒤에는 that you가 자연스러워요.'],
];
export function coachLine(input) {
  let s = input.trim(); const notes = [];
  const note = (name, why) => { if (!notes.some((n) => n.why === why)) notes.push({ name, why }); };
  for (const [name, re, fix, why, notAfter] of RULES) {
    const next = s.replace(re, (...a) => {
      const off = a.find((v, i) => i > 0 && typeof v === 'number');
      if (notAfter && notAfter.test(s.slice(0, off))) return a[0];
      return fix(...a);
    });
    if (next !== s) { note(name, why); s = next; }
  }
  if (/\b(yesterday|last (?:week|night|month|year))\b/i.test(s)) {
    const next = s.replace(new RegExp(`\\b(I|we|they) (${Object.keys(PAST).join('|')})\\b`, 'g'), (m, a, b) => `${a} ${PAST[b]}`);
    if (next !== s) { note('지난 일', '지난 일은 과거 모양으로 말해요.'); s = next; }
  }
  if (/^[a-z]/.test(s)) { note('첫 글자', '문장은 대문자로 시작해요.'); s = s[0].toUpperCase() + s.slice(1); }
  if (!/[.!?]["')]?$/.test(s) && s.split(/\s+/).length > 2) {
    const q = /^(what|where|when|who|why|how|do|does|did|can|could|would|will|is|are|have you|should)\b/i.test(s);
    note('끝맺음', q ? '묻는 문장은 물음표로 끝내요.' : '문장 끝에 마침표를 찍어요.'); s += q ? '?' : '.';
  }
  return { original: input.trim(), improved: s, notes, changed: s !== input.trim() };
}
export const localCoach = (text) => englishLines(text).slice(0, 10).map(coachLine);

/** 어순 퀴즈: 같은 문장은 언제나 같은 순서로 섞입니다. */
export function scramble(sentence) {
  const words = sentence.trim().split(/\s+/);
  let h = 7; for (const c of sentence) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const idx = words.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  if (idx.every((v, i) => v === i) && idx.length > 1) idx.push(idx.shift());
  return idx.map((i) => words[i]);
}
export const canQuiz = (s) => { const n = s.trim().split(/\s+/).length; return n >= 4 && n <= 12; };
