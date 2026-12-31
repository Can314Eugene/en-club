// 오늘의 인증: 실제로 녹음한 문장만 셉니다. 서버가 없으므로 꾸며 낸 그림까지 막지는 못하고, 목소리를 함께 올려 확인합니다.
import { dateNum } from './rules.js'; import { plain } from './train.js';
export const NEED = 3, MAX = 5, FIRST = '2027-01-04';
// 낱말과 바뀐 꼴 | 뜻 | 예문 | 예문 뜻. 평일 하루 하나, 12주
const ROWS = `start starts started starting|시작하다|I start my day with coffee.|저는 커피로 하루를 시작해요.
morning mornings|아침|I take a walk every morning.|저는 아침마다 산책해요.
enjoy enjoys enjoyed enjoying|즐기다|I really enjoy my work.|저는 제 일이 정말 즐거워요.
people|사람들|I like meeting new people.|저는 새로운 사람 만나는 걸 좋아해요.
week weeks|한 주|It was a good week.|좋은 한 주였어요.
help helps helped helping|돕다|I help small businesses grow.|저는 작은 회사가 자라도록 도와요.
busy busier|바쁜|I was busy all day today.|오늘은 하루 종일 바빴어요.
lunch|점심|I had lunch with a client.|고객과 점심을 먹었어요.
learn learns learned learning learnt|배우다|I learn something new every day.|저는 매일 새로운 걸 배워요.
weekend weekends|주말|I have plans this weekend.|이번 주말에 약속이 있어요.
plan plans planned planning|계획|Our plan is very simple.|저희 계획은 아주 간단해요.
call calls called calling|전화하다|I will call you after lunch.|점심 먹고 전화드릴게요.
family families|가족|My family eats dinner together.|저희 가족은 저녁을 함께 먹어요.
change changes changed changing|바꾸다|I want to change one habit.|습관 하나를 바꾸고 싶어요.
rest rests rested resting|쉬다|I need to rest tonight.|오늘 밤은 좀 쉬어야겠어요.
goal goals|목표|My goal is one sentence a day.|제 목표는 하루 한 문장이에요.
meet meets met meeting|만나다|Let's meet at the office.|사무실에서 만나요.
walk walks walked walking|걷다|I walk after dinner.|저는 저녁 먹고 걸어요.
idea ideas|생각|I have a good idea.|좋은 생각이 있어요.
thank thanks thanked thankful|감사하다|I want to thank my team.|저희 팀에게 고맙다고 하고 싶어요.
customer customers|고객|A customer smiled at me today.|오늘 고객이 저에게 웃어 주셨어요.
weather|날씨|The weather is perfect today.|오늘 날씨가 정말 좋네요.
try tries tried trying|해 보다|I will try it again tomorrow.|내일 다시 해 볼게요.
friend friends|친구|An old friend called me.|오랜 친구가 전화했어요.
finish finishes finished finishing|끝내다|I finished work early.|일을 일찍 끝냈어요.
question questions|질문|I have a quick question for you.|잠깐 여쭤볼 게 있어요.
price prices|가격|The price includes delivery.|배송비가 포함된 가격이에요.
read reads reading|읽다|I read ten pages last night.|어젯밤에 열 쪽을 읽었어요.
music|음악|I listen to music in the car.|저는 차에서 음악을 들어요.
proud|자랑스러운|I am proud of our team.|저는 저희 팀이 자랑스러워요.
early earlier|일찍|I woke up early this morning.|오늘 아침 일찍 일어났어요.
team teams|팀|Our team worked hard this week.|이번 주에 저희 팀이 열심히 일했어요.
drive drives drove driving|운전하다|I drive to work every day.|저는 매일 운전해서 출근해요.
healthy healthier|건강한|I want to stay healthy.|건강하게 지내고 싶어요.
movie movies|영화|We watched a movie at home.|집에서 영화를 봤어요.
problem problems|문제|We solved the problem together.|저희가 함께 문제를 풀었어요.
remember remembers remembered|기억하다|I remember your first visit.|처음 오셨던 날을 기억해요.
food foods|음식|This is my favorite food.|제가 제일 좋아하는 음식이에요.
trip trips|여행|We are planning a family trip.|가족 여행을 준비하고 있어요.
happy happier|행복한|Small things make me happy.|작은 것들이 저를 행복하게 해요.
business businesses|사업|I started my business alone.|저는 혼자 사업을 시작했어요.
email emails emailed|이메일|I will send you an email today.|오늘 이메일 보내 드릴게요.
cook cooks cooked cooking|요리하다|I cook on Sundays.|저는 일요일마다 요리해요.
listen listens listened listening|듣다|Good leaders listen first.|좋은 리더는 먼저 들어요.
home homes|집|I am finally home.|드디어 집에 왔어요.
decide decides decided deciding|정하다|We decided to wait one more week.|저희는 한 주 더 기다리기로 했어요.
important|중요한|Trust is important to me.|저에게는 믿음이 중요해요.
buy buys bought buying|사다|I bought flowers for my mom.|엄마께 꽃을 사 드렸어요.
story stories|이야기|Let me tell you a short story.|짧은 이야기 하나 해 드릴게요.
together|함께|We are stronger together.|함께하면 더 강해져요.
mistake mistakes|실수|I made a small mistake.|작은 실수를 했어요.
visit visits visited visiting|방문하다|Please visit our office anytime.|언제든 저희 사무실에 들러 주세요.
book books booked booking|책, 예약하다|I keep a book by my bed.|저는 침대 옆에 책을 둬요.
share shares shared sharing|나누다|I want to share good news.|좋은 소식을 나누고 싶어요.
tired|피곤한|I am tired but happy.|피곤하지만 행복해요.
introduce introduces introduced introducing|소개하다|Let me introduce my partner.|제 동업자를 소개할게요.
time times|시간|I need a little more time.|시간이 조금 더 필요해요.
save saves saved saving|아끼다, 저장하다|This will save us an hour.|이러면 한 시간을 아낄 수 있어요.
grow grows grew grown growing|자라다|My company is growing slowly.|저희 회사는 천천히 자라고 있어요.
better|더 나은|Today was better than yesterday.|오늘이 어제보다 나았어요.`.split('\n');
export const WORDS = ROWS.map((r) => { const [f, ko, en, exko] = r.split('|'), forms = f.split(' '); return { word: forms[0], forms, ko, en, exko }; });
/** 그날의 단어. 주말은 금요일 단어를 이어 씁니다. 모든 회원의 휴대폰에서 같습니다. */
export function wordOf(date) { const d = Math.round((dateNum(date) - dateNum(FIRST)) / 86400000), w = Math.floor(d / 7), i = w * 5 + Math.min(4, d - w * 7), n = WORDS.length; return WORDS[((i % n) + n) % n]; }
export const hasWord = (en, w) => plain(en).split(/[^a-z']+/).map((x) => x.replace(/'s$/, '')).some((x) => w.forms.includes(x));
/** 문장 길이에 견줘 너무 짧거나 들리지 않는 녹음은 세지 않습니다. len: 말한 길이(초) */
export const enough = (en, len) => !!len && len >= Math.max(0.35, plain(en).split(' ').filter(Boolean).length * 0.12);
/** 오늘 녹음한 것들 → 인증 상태. rows: { en, len, at } */
export function proofOf(rows, date) {
  const w = wordOf(date), seen = new Map(); for (const r of [...rows].sort((a, b) => (a.at || 0) - (b.at || 0))) seen.set(plain(r.en), { ...r, ok: enough(r.en, r.len), word: hasWord(r.en, w) });
  const all = [...seen.values()], good = all.filter((r) => r.ok), word = good.find((r) => r.word), pick = word ? [word, ...good.filter((r) => r !== word)].slice(0, MAX).sort((a, b) => (a.at || 0) - (b.at || 0)) : good.slice(0, MAX);
  return { word: w, all, good: good.length, hasWord: !!word, ready: good.length >= NEED && !!word, pick, secs: Math.round(pick.reduce((a, r) => a + r.len, 0)) };
}
/** 소리 조각들 → WAV 파일(16비트, 한 채널) */
export function wav(samples, rate) {
  const b = new ArrayBuffer(44 + samples.length * 2), v = new DataView(b), t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); t(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true); return b;
}
