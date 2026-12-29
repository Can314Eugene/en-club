// 모두 새로 지은 연습 문장입니다. 영화 대사·교재 본문·노랫말은 넣지 않습니다.
import { monday, dateNum, dow, UP_START } from './rules.js';
// [제목, [영어 틀, 우리말, [고를 말 3개]] × 4]
const C = [
  // 월 · My Story
  [
    ['오늘의 기분과 하루', ['I feel ___ today.', '오늘 기분은 ~해요.', ['great', 'a little tired', 'ready to start']], ["I'm going to ___ today.", '오늘 ~할 거예요.', ['meet a customer', 'finish my report', 'take a walk']], ['I want to ___ this week.', '이번 주에 ~하고 싶어요.', ['sleep more', 'read a book', 'call an old friend']], ['My favorite part of the day is ___.', '하루 중 ~가 제일 좋아요.', ['the morning', 'lunch time', 'the evening']]],
    ['내가 하는 일', ['I work in ___.', '저는 ~ 분야에서 일해요.', ['food', 'education', 'design']], ['I help people ___.', '사람들이 ~하도록 도와요.', ['save time', 'stay healthy', 'grow their business']], ['I started this work because ___.', '~해서 이 일을 시작했어요.', ['I love people', 'I saw a need', 'my family inspired me']], ['The best part of my job is ___.', '제 일의 가장 좋은 점은 ~예요.', ['meeting people', 'solving problems', 'learning new things']]],
    ['주말 이야기', ['I spent the weekend ___.', '주말을 ~하며 보냈어요.', ['with my family', 'at home', 'outdoors']], ['I had ___ for dinner.', '저녁으로 ~를 먹었어요.', ['noodles', 'grilled fish', 'homemade soup']], ['It was so ___.', '정말 ~했어요.', ['relaxing', 'fun', 'delicious']], ['Next weekend, I want to ___.', '다음 주말엔 ~하고 싶어요.', ['go hiking', 'visit my parents', 'try a new cafe']]],
    ['요즘 배우는 것', ["These days, I'm learning ___.", '요즘 ~를 배우고 있어요.', ['English', 'to cook', 'about AI']], ['I practice for ___ every day.', '매일 ~ 동안 연습해요.', ['five minutes', 'ten minutes', 'half an hour']], ["It's hard to ___.", '~하는 게 어려워요.', ['stay focused', 'remember words', 'find time']], ['But I feel proud when I ___.', '그래도 ~할 때 뿌듯해요.', ['speak up', 'finish something', 'help someone']]],
    ['작은 습관', ['I usually wake up at ___.', '보통 ~시에 일어나요.', ['six', 'seven', 'eight']], ['First, I ___.', '먼저 ~해요.', ['drink some water', 'check my schedule', 'stretch a little']], ['I never forget to ___.', '~하는 걸 잊지 않아요.', ['say thank you', 'eat breakfast', 'call my mom']], ['I want to stop ___.', '~하는 걸 그만하고 싶어요.', ['staying up late', 'skipping lunch', 'worrying too much']]],
  ],
  // 화 · UP에서 떠올린 주제(모험·약속·꿈)
  [
    ['모험을 기다리며', ["I'm looking forward to ___.", '~가 기대돼요.', ['our trip', 'the weekend', 'meeting you']], ["I've always wanted to ___.", '늘 ~하고 싶었어요.', ['see the ocean', 'travel alone', 'learn to dance']], ["Let's ___ together.", '함께 ~해요.', ['go', 'try it', 'make a plan']], ["Don't forget your ___.", '~ 잊지 마세요.', ['jacket', 'ticket', 'smile']]],
    ['도움을 청할 때', ['Could you help me with ___?', '~ 좀 도와주시겠어요?', ['this box', 'my English', 'the door']], ["I can't ___ by myself.", '혼자서는 ~할 수 없어요.', ['move this', 'fix it', 'decide']], ['Thank you for ___.', '~해 주셔서 고마워요.', ['waiting', 'your help', 'coming with me']], ["Let's figure out ___ together.", '~를 함께 알아봐요.', ['the problem', 'the way', 'what to do']]],
    ['약속을 지키는 마음', ['I promise to ___.', '~하기로 약속해요.', ['be on time', 'call you back', 'try my best']], ['You can count on ___.', '~를 믿어도 돼요.', ['me', 'our team', 'my word']], ["I'll never forget ___.", '~를 잊지 않을 거예요.', ['this day', 'your kindness', 'our first meeting']], ["It's never too late to ___.", '~하기에 늦은 때는 없어요.', ['start again', 'say sorry', 'learn English']]],
    ['오랜 꿈', ['When I was young, I dreamed of ___.', '어릴 때 ~를 꿈꿨어요.', ['flying', 'being a teacher', 'seeing the world']], ['Now my dream is to ___.', '지금 제 꿈은 ~예요.', ['write a book', 'open a shop', 'live near the sea']], ['One small step is to ___.', '작은 한 걸음은 ~예요.', ['save a little', 'ask for advice', 'practice every day']], ['I believe that ___.', '~라고 믿어요.', ['we can do it', 'dreams change', 'time will help']]],
    ['낯선 곳에서', ['This place looks ___.', '여기는 ~해 보여요.', ['peaceful', 'busy', 'a little strange']], ['Is there ___ near here?', '근처에 ~가 있나요?', ['a restroom', 'a cafe', 'a bus stop']], ["I think we're ___.", '우리 ~인 것 같아요.', ['lost', 'almost there', 'early']], ["Let's take ___.", '~를 해요/타요.', ['a break', 'a picture', 'another road']]],
  ],
  // 수 · Talk Day
  [
    ['처음 만난 사람과', ["It's nice to meet you. I'm ___.", '반가워요. 저는 ~예요.', ['Alex', 'a business owner', 'new here']], ['What do you like about ___?', '~의 어떤 점이 좋으세요?', ['your job', 'this city', 'our club']], ['That sounds ___.', '~하게 들리네요.', ['interesting', 'like fun', 'great']], ['Can you tell me more about ___?', '~에 대해 더 들려주실래요?', ['your work', 'your trip', 'that idea']]],
    ['커피 한 잔 하며', ["I'd like ___, please.", '~ 주세요.', ['an iced coffee', 'a cup of tea', 'some water']], ['How was your ___?', '~는 어땠어요?', ['day', 'meeting', 'weekend']], ['I agree with you about ___.', '~에 대해 같은 생각이에요.', ['that', 'the plan', 'the price']], ["Let's meet again on ___.", '~에 또 만나요.', ['Friday', 'Monday', 'Saturday morning']]],
    ['전화와 약속', ['Are you free on ___?', '~에 시간 괜찮으세요?', ['Thursday', 'Friday afternoon', 'Monday']], ['Can we meet at ___?', '~에 만날까요?', ['three', 'your office', 'the station']], ['I might be ___.', '저는 ~일 수도 있어요.', ['a little late', 'early', 'online']], ["I'll send you ___.", '~를 보내 드릴게요.', ['the address', 'an email', 'a message']]],
    ['다시 물어볼 때', ['Sorry, could you ___?', '죄송하지만 ~해 주실래요?', ['say that again', 'speak slowly', 'write it down']], ['What does ___ mean?', '~는 무슨 뜻이에요?', ['this word', 'that', 'this sign']], ['Do you mean ___?', '~라는 말씀이세요?', ['today', 'this one', 'next week']], ['Now I understand ___.', '이제 ~를 이해했어요.', ['it', 'the question', 'your point']]],
    ['취미 이야기', ['In my free time, I ___.', '시간이 나면 ~해요.', ['read', 'play golf', 'watch movies']], ['I got into it because ___.', '~해서 빠졌어요.', ['a friend asked me', "it's relaxing", 'I was curious']], ['Have you ever tried ___?', '~해 본 적 있으세요?', ['yoga', 'fishing', 'baking']], ['You should try ___ someday.', '언젠가 ~해 보세요.', ['it', 'this place', 'Korean tea']]],
  ],
  // 목 · UP에서 떠올린 주제(친구·용기·놓아주기)
  [
    ['새 친구', ['You remind me of ___.', '당신을 보면 ~가 생각나요.', ['my brother', 'an old friend', 'myself']], ['I like you because ___.', '~해서 당신이 좋아요.', ['you listen well', "you're honest", 'you make me laugh']], ['Would you like to ___?', '~하실래요?', ['join us', 'sit here', 'have lunch']], ["I'm glad ___.", '~해서 기뻐요.', ['you came', 'we met', "you're here"]]],
    ['용기를 낼 때', ["I'm nervous about ___.", '~ 때문에 긴장돼요.', ['the meeting', 'speaking English', 'tomorrow']], ["But I'll ___ anyway.", '그래도 ~할 거예요.', ['try', 'go', 'speak up']], ["What's the worst that could happen if I ___?", '~한다고 큰일 나겠어요?', ['fail', 'ask', 'make a mistake']], ['I feel braver when ___.', '~할 때 더 용기가 나요.', ['you smile', "I'm prepared", "we're together"]]],
    ['내려놓기', ["It's time to let go of ___.", '이제 ~를 내려놓을 때예요.', ['old things', 'my worries', 'the past']], ["I don't need ___ anymore.", '더는 ~가 필요 없어요.', ['this', 'an excuse', 'so many things']], ['What matters most is ___.', '가장 중요한 건 ~예요.', ['family', 'health', 'being kind']], ["I'm ready for ___.", '~할 준비가 됐어요.', ['a new start', 'a change', 'the next step']]],
    ['날씨와 여행', ['It looks like ___.', '~일 것 같아요.', ['rain', 'a storm', 'a perfect day']], ['We should ___ before it rains.', '비 오기 전에 ~해야 해요.', ['leave', 'go home', 'find a place']], ['How far is ___ from here?', '여기서 ~까지 얼마나 멀어요?', ['the hotel', 'the airport', 'the park']], ['What a beautiful ___!', '정말 멋진 ~네요!', ['view', 'day', 'house']]],
    ['고마운 사람', ["I couldn't have done it without ___.", '~ 없이는 못 했을 거예요.', ['you', 'my team', 'my family']], ['You always ___.', '당신은 늘 ~해요.', ['cheer me up', 'keep your word', 'help others']], ['I learned ___ from you.', '당신에게 ~를 배웠어요.', ['a lot', 'patience', 'how to listen']], ["I'd like to ___ someday.", '언젠가 ~하고 싶어요.', ['pay you back', 'travel with you', 'do the same']]],
  ],
  // 금 · Referral Friday
  [
    ['동료 소개하기', ["I'd like to introduce ___.", '~를 소개하고 싶어요.', ['my friend', 'a great designer', 'our member']], ['She is really good at ___.', '그분은 ~를 정말 잘해요.', ['listening', 'planning', 'solving problems']], ['They can help you with ___.', '~를 도와줄 수 있어요.', ['marketing', 'your website', 'legal questions']], ['You two should talk about ___.', '두 분이 ~에 대해 이야기해 보세요.', ['working together', 'the project', 'new ideas']]],
    ['내 고객을 알려 줄 때', ["I'm looking for ___.", '~를 찾고 있어요.', ['small companies', 'new parents', 'cafe owners']], ['A good referral for me is ___.', '저에게 좋은 소개는 ~예요.', ['a busy owner', 'someone moving', 'a new startup']], ['If you know someone who needs ___, please call me.', '~가 필요한 분을 알면 연락 주세요.', ['a consultant', 'better sleep', 'a new logo']], ["I'll take good care of ___.", '~를 잘 챙길게요.', ['them', 'your friend', 'every customer']]],
    ['고마움 전하기', ['Thank you for ___ this week.', '이번 주 ~해 주셔서 고마워요.', ['the referral', 'your advice', 'listening to me']], ['It really helped me ___.', '~하는 데 큰 도움이 됐어요.', ['a lot', 'find an answer', 'meet a new client']], ['I really appreciate ___.', '~에 정말 감사해요.', ['your time', 'your support', 'it']], ['Let me know if I can ___.', '제가 ~할 수 있으면 알려 주세요.', ['help', 'introduce someone', 'return the favor']]],
    ['일정 바꾸기', ['I need to reschedule ___.', '~ 일정을 바꿔야 해요.', ['our meeting', 'the call', 'my visit']], ['Would ___ work for you?', '~는 괜찮으세요?', ['Thursday', 'next week', 'the afternoon']], ["I'm sorry for ___.", '~해서 죄송해요.', ['the change', 'the late notice', 'the trouble']], ['Thanks for being ___.', '~해 주셔서 고마워요.', ['flexible', 'patient', 'so kind']]],
    ['한 주를 마치며', ["This week, I'm proud that I ___.", '이번 주 ~한 게 뿌듯해요.', ['practiced English', 'kept my promise', 'finished a project']], ['I learned that ___.', '~라는 걸 배웠어요.', ['small steps matter', 'asking helps', 'rest is important']], ['Next week, I will ___.', '다음 주에는 ~할 거예요.', ['speak more', 'meet two people', 'start earlier']], ['Have a ___ weekend!', '~한 주말 보내세요!', ['great', 'relaxing', 'warm']]],
  ],
];
const WEEKEND = ['주말의 한 문장', ["Today, I'm just going to ___.", '오늘은 그냥 ~할래요.', ['relax', 'sleep in', 'enjoy the day']], ["I'm thankful for ___.", '~에 감사해요.', ['my family', 'this quiet time', 'good weather']], ['I want to ___ slowly.', '천천히 ~하고 싶어요.', ['walk', 'eat', 'read']], ['See you on ___!', '~에 만나요!', ['Monday', 'Tuesday', 'Wednesday']]];
export function cardFor(date) {
  const d = dow(date); if (d === 0 || d === 6) return toCard(WEEKEND);
  const w = Math.round((dateNum(monday(date)) - dateNum(UP_START)) / 604800000); const list = C[d - 1];
  return toCard(list[((w % list.length) + list.length) % list.length]);
}
const toCard = ([title, ...rows]) => ({ title, rows: rows.map(([en, ko, picks]) => ({ en, ko, picks })) });
export const allCards = () => [...C.flat(), WEEKEND].map(toCard);
export const fill = (en, word) => { const s = en.replace('___', word.trim()); return s.replace(/([.!?])[.!?]+$/, '$1'); };
export const PROMPTS = ['What is one thing you learned this week?', 'What helps you stay motivated?', 'How would you describe your work in English?', 'Where would you like to travel next?', 'What is one small win you had today?', 'What useful phrase would you share with us?', 'Who inspires you, and why?', 'What do you usually do to relax?', 'What is a good referral for you?', 'What would you do with one free day?'];
export const UP_LINES = [["I'm looking forward to our trip.", '여행이 기대돼요.'], ['Could you give me a hand?', '도와주실 수 있나요?'], ["Let's figure it out together.", '함께 해결해 봐요.'], ["It's never too late to start.", '시작하기에 늦은 때는 없어요.'], ['I made a promise, and I will keep it.', '약속했으니 지킬 거예요.'], ['Thank you for the adventure.', '멋진 모험을 함께해 줘서 고마워요.']];
export const ROLEPLAY = [
  ['짐이 너무 많은 여행자', 'A: Excuse me, could you give me a hand?', 'B: Of course. Where are you going?', 'A: ___'],
  ['미뤄 둔 여행 계획', "A: I've always wanted to go there.", 'B: Then why not this year?', 'A: ___'],
  ['길을 잃었을 때', "A: I think we're lost.", "B: Don't worry. Let's look at the map.", 'A: ___'],
  ['처음 만난 이웃', "A: Hi, I just moved in next door.", 'B: Welcome! Do you need any help?', 'A: ___'],
];
