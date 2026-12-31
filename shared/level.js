// 레벨 테스트: 뜻 고르기 → 문장 만들기 → 듣고 대답하기 → 사업 상황에서 말하기 → 스스로 말해 보기. 화면과 무관한 규칙만 둡니다.
import { shuffle, norm } from './game.js';
// 고르기 문제는 첫 번째 보기가 정답입니다. 화면에는 섞어서 냅니다.
// biz: 사업 영어. 한 묶음의 앞 두 문제에는 사업 영어와 생활 영어가 하나씩 나옵니다.
export const ROUNDS = [
  { kind: 'mean', name: '뜻 고르기', tip: '어떤 뜻일까요?', items: [
    { biz: 1, en: "Let's push the meeting back to Thursday.", options: ['회의를 목요일로 미룹시다.', '회의를 목요일로 앞당깁시다.', '목요일 회의를 취소합시다.'] },
    { biz: 1, en: "We're running behind schedule.", options: ['일정보다 늦어지고 있어요.', '일정보다 앞서 가고 있어요.', '일정을 새로 짜고 있어요.'] },
    { biz: 1, en: 'The price is negotiable.', options: ['가격은 조정할 수 있어요.', '가격은 바꿀 수 없어요.', '가격이 많이 올랐어요.'] },
    { biz: 1, en: "I'll get back to you by Friday.", options: ['금요일까지 답을 드릴게요.', '금요일에 돌아올게요.', '금요일까지 답을 주세요.'] },
    { en: 'I was about to call you.', options: ['막 전화하려던 참이었어요.', '방금 전화를 드렸어요.', '전화를 기다리고 있었어요.'] },
    { en: "I'm not used to getting up early.", options: ['일찍 일어나는 게 익숙하지 않아요.', '예전에는 일찍 일어났어요.', '이제 일찍 일어날 필요가 없어요.'] },
    { en: 'You should have told me earlier.', options: ['더 일찍 말해 주지 그랬어요.', '아까 저한테 말했잖아요.', '이제 저한테 말해야 해요.'] },
    { en: 'It slipped my mind.', options: ['깜빡 잊었어요.', '마음이 바뀌었어요.', '길에서 미끄러졌어요.'] },
  ] },
  { kind: 'order', name: '문장 만들기', tip: '단어를 누르거나 끌어서 문장을 만들어 주세요.', items: [
    { biz: 1, en: "I'm calling to ask about your new service.", ko: '새 서비스에 대해 여쭤보려고 전화드렸어요.' },
    { biz: 1, en: 'Do you know when the contract will be signed?', ko: '계약이 언제 체결되는지 아세요?' },
    { biz: 1, en: 'Who is in charge of the marketing budget?', ko: '마케팅 예산은 누가 담당하세요?' },
    { biz: 1, en: 'The client asked us to lower the price.', ko: '고객이 가격을 낮춰 달라고 했어요.' },
    { en: 'I have no idea what he is talking about.', ko: '그분이 무슨 말을 하는지 전혀 모르겠어요.' },
    { en: 'Can you tell me where the station is?', ko: '역이 어디인지 알려 주실래요?' },
    { en: 'That is the best movie I have ever seen.', ko: '그건 제가 지금까지 본 영화 중 최고예요.' },
    { en: 'I should have listened to your advice.', ko: '당신의 조언을 들었어야 했어요.' },
  ] },
  { kind: 'reply', name: '듣고 대답하기', tip: '잘 듣고, 어울리는 대답을 골라 주세요.', items: [
    { biz: 1, en: "What's the lead time on this order?", options: ['About two weeks after payment.', "It's in the second drawer.", 'I ordered it for my team.'] },
    { biz: 1, en: 'Would you be open to a quick call tomorrow?', options: ['Sure. Does ten work for you?', 'The store opens at nine.', 'I called him yesterday.'] },
    { biz: 1, en: 'Who would be a good referral for you?', options: ["Anyone who's opening a new office.", 'I found it in the manual.', 'It was a very good meeting.'] },
    { biz: 1, en: 'How soon can you get us the proposal?', options: ["You'll have it by Wednesday.", "It's about thirty pages long.", 'We met them in Busan.'] },
    { en: "How come you didn't show up last night?", options: ['Something came up at work.', "I'll show you tomorrow.", 'It was a great show.'] },
    { en: 'What have you been up to lately?', options: ['Not much. Just busy with work.', "It's up on the third floor.", "I'll be there by six."] },
    { en: 'Do you mind if I join you?', options: ['Not at all. Have a seat.', 'I joined the gym last year.', 'I changed my mind.'] },
    { en: 'What did you think of the restaurant?', options: ['The food was great, but it was noisy.', "It's next to the bank.", 'We went there by taxi.'] },
  ] },
  { kind: 'situ', name: '사업 상황에서 말하기', tip: '이럴 때 가장 알맞은 말을 골라 주세요.', items: [
    { biz: 1, ko: '고객이 비싸다고 합니다. 바로 깎아 주지 않고 대화를 이어 가려고 합니다.', options: ['I understand. What budget did you have in mind?', 'Okay. I can give you half off right now.', 'Then you should look for a cheaper one.'] },
    { biz: 1, ko: '메일에 파일을 붙이지 않고 보냈습니다. 다시 보내면서 쓸 말입니다.', options: ["Sorry, I forgot the attachment. Here it is.", 'Sorry, you forgot the attachment. Here it is.', 'Sorry, I attached the wrong date. Call me.'] },
    { biz: 1, ko: '상대가 너무 빨리 말해서 방금 들은 내용을 다시 듣고 싶습니다.', options: ['Sorry, could you go over that again?', 'Sorry, could you get over that?', 'Sorry, could we move on from that?'] },
    { biz: 1, ko: '납품이 이틀 늦어집니다. 먼저 알리고 보상도 제안하려고 합니다.', options: ["We'll be two days late, so we'll cover the shipping.", "We'll be two days early, so you'll cover the shipping.", 'You were two days late, so please cover the shipping.'] },
    { biz: 1, ko: '상대의 제안을 정중하게 거절하려고 합니다.', options: ["I'm afraid that won't work for us this time.", "I'm afraid of working with you this time.", "That works for us. Let's go ahead this time."] },
    { biz: 1, ko: '부동산 일을 하는 분을 소개받고 싶습니다.', options: ['Could you introduce me to someone in real estate?', 'Could I introduce you to someone in real estate?', 'Could you introduce yourself to my real estate agent?'] },
    { biz: 1, ko: '회의가 다른 이야기로 흘렀습니다. 본론으로 돌아가려고 합니다.', options: ["Let's get back to the main point.", "Let's get it over with.", "Let's call it a day."] },
    { biz: 1, ko: '상대가 월요일까지 초안을 보내기로 했습니다. 끝나기 전에 확인하려고 합니다.', options: ["Just to confirm, you'll send the draft by Monday.", "Just to confirm, I'll send you the draft by Monday.", 'Just to confirm, you sent the draft last Monday.'] },
  ] },
];
export const TALK = { biz: 1, en: 'What does your business do, and who is your ideal client?', ko: '어떤 사업을 하시고, 어떤 고객을 찾으세요?', options: ['몇 문장 말하고 멈췄어요', '1분 가까이 이어서 말했어요'] };
export const NEED = 2, MOST = ROUNDS.length * 3 + 1;
/** 앞 두 문제는 사업 영어와 생활 영어 하나씩, 세 번째는 남은 것 중 하나. */
function draw3(items, rnd) {
  const all = shuffle(items, rnd), life = all.find((x) => !x.biz), biz = all.find((x) => x.biz), two = life && biz ? shuffle([biz, life], rnd) : all.slice(0, NEED);
  return [...two, all.find((x) => !two.includes(x))];
}
/** 한 묶음에서 두 개를 맞히면 다음으로, 두 개를 놓치면 거기서 끝. 그래서 한 묶음은 두세 문제입니다. */
export function newTest(rnd = Math.random) {
  const sets = ROUNDS.map((r) => draw3(r.items, rnd).map((x) => ({ ...x, kind: r.kind, answer: x.options ? x.options[0] : x.en, options: x.options && shuffle(x.options, rnd) })));
  return { sets, round: 0, right: 0, wrong: 0, asked: 0, level: 0 };
}
export const current = (t) => (t.level ? null : t.round < ROUNDS.length ? t.sets[t.round][t.right + t.wrong] : { ...TALK, kind: 'talk' });
// 보기는 글자 그대로, 문장 만들기는 문장 부호와 대문자를 빼고 비교합니다.
export const isRight = (q, a) => (q.options ? q.answer === a : norm(q.answer) === norm(a));
/** a: 고른 답. 모르겠으면 null. 말하기는 보기 번호(0~1). */
export function answer(t, a) {
  const q = current(t); if (!q) return t; const n = { ...t, asked: t.asked + 1 };
  if (q.kind === 'talk') return { ...n, level: levelFor(ROUNDS.length, a) };
  if (a !== null && isRight(q, a)) n.right++; else n.wrong++;
  if (n.right >= NEED) return { ...n, round: n.round + 1, right: 0, wrong: 0 };
  if (n.wrong >= NEED) return { ...n, level: levelFor(n.round) };
  return n;
}
/** 통과한 묶음 수로 1~4단계를 정하고, 네 묶음을 다 통과한 뒤 1분 가까이 말했으면 5단계입니다. */
export const levelFor = (passed, talk = 0) => (passed < ROUNDS.length ? passed + 1 : talk ? 5 : 4);
