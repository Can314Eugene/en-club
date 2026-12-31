// 말하기 훈련의 장면. 새로 지은 문장이며 영화·교재·노래에서 옮기지 않았습니다.
// say: 우리말 → 영어(보기 없이 떠올리기), ask: 처음 듣는 질문과 답의 예, frag: 핵심 표현이 들어갔는지 보는 조각, pre: 적는 칸에 미리 넣어 두는 앞말
const key = (pat, ko, ex, exko, frag, pre) => ({ pat, ko, ex, exko, frag, pre });
const say = (rows) => rows.map(([ko, en, q]) => ({ ko, en, ...(q ? { q } : {}) }));
const ask = (rows) => rows.map(([q, ko, a]) => ({ q, ko, a }));
export const SCENES = [
  { id: 'intro', title: '나와 내 일 소개하기', goal: '처음 만난 사람에게 내 일을 말해요.',
    keys: [
      key('I help ~.', '저는 ~를 도와요.', 'I help small shops.', '저는 작은 가게를 도와요.', ['i help'], 'I help '),
      key("We're good at ~.", '저희는 ~를 잘해요.', "We're good at fast delivery.", '저희는 빠른 배송을 잘해요.', ['we are good at'], "We're good at "),
      key("I've done this for ~.", '이 일을 ~ 동안 했어요.', "I've done this for five years.", '이 일을 5년 동안 했어요.', ['i have done this for'], "I've done this for "),
    ],
    say: [
      say([['저는 작은 가게를 도와요.', 'I help small shops.', 'What do you do?'], ['5년 했어요.', 'For five years.', 'How long have you done this?'], ['강남에 있어요.', "It's in Gangnam.", 'Where is your office?'], ['카페 사장님들이에요.', 'They are cafe owners.', 'Who are your customers?']]),
      say([['저는 바쁜 부모님들을 도와요.', 'I help busy parents.'], ['저희는 빠른 배송을 잘해요.', "We're good at fast delivery."], ['이 일을 5년 했어요.', "I've done this for five years."], ['저희는 카페에 커피를 팔아요.', 'We sell coffee to cafes.']]),
      say([['사람 만나는 걸 좋아해서 이 일이 좋아요.', 'I like this job because I meet people.'], ['저희가 다 확인해서 고객이 믿어 줘요.', 'Customers trust us because we check everything.'], ['이 일을 10년 해서 잘 알아요.', "I've done this for ten years, so I know it well."], ['팀이 작아서 저희는 빨라요.', "We're fast because our team is small."]]),
      say([['저는 작은 가게를 도와요. 대표님은요?', 'I help small shops. How about you?'], ['재미있네요. 어떻게 시작하셨어요?', 'That sounds fun. How did you start?'], ['죄송해요. 다시 말해 주실래요?', 'Sorry, could you say that again?'], ['저는 카페와 일해요. 누구와 일하세요?', 'I work with cafes. Who do you work with?']]),
      say([['사람이 필요한 사장님을 아시면 알려 주세요.', 'If you know an owner who needs staff, please tell me.'], ['저희는 작지만, 그날 바로 답해요.', "We're small, but we answer the same day."], ['지금 거래처가 좋으시면 바꾸지 않으셔도 돼요.', "If you like your supplier, you don't have to change."], ['처음엔 힘들었지만, 지금은 단골이 많아요.', 'It was hard at first, but now we have many regulars.']]),
    ],
    ask: [
      ask([['What do you do?', '무슨 일을 하세요?', 'I run a small cafe.'], ['Where do you work?', '어디에서 일하세요?', 'I work in Seoul.'], ['Do you like your job?', '일이 마음에 드세요?', 'Yes, I love it.']]),
      ask([['Who do you help?', '누구를 도우세요?', 'I help small shops.'], ['What are you good at?', '무엇을 잘하세요?', "We're good at fast delivery."], ['How long have you done this?', '이 일을 얼마나 하셨어요?', "I've done this for eight years."]]),
      ask([['Why did you start this business?', '왜 이 사업을 시작하셨어요?', 'I started it because I like helping people.'], ['Why do customers choose you?', '고객은 왜 대표님을 고르나요?', 'They choose us because we answer fast.'], ['What was hard at first?', '처음에 무엇이 힘드셨어요?', 'It was hard because nobody knew us.']]),
      ask([['Sorry, what does your company do?', '죄송한데, 무슨 회사예요?', 'We help shops sell online. Do you sell online?'], ["What's special about your company?", '회사의 특별한 점은 뭐예요?', 'We call back the same day. What matters to you?'], ["I'm busy. Can you say it in one sentence?", '바빠서요. 한 문장으로 말해 주실래요?', 'Sure. I help cafes save money. Can I call you later?']]),
      ask([['Why should I introduce you to my client?', '왜 제 고객에게 소개해야 하죠?', 'If you like, try us on a small job first.'], ['Another company is cheaper. What do you say?', '다른 회사가 더 싸던데요?', "They're cheaper, but we help you after the sale."], ['What will you do if business is slow?', '장사가 안 되면 어떻게 하실 거예요?', "If it's slow, I'll call my old customers first."]]),
    ],
    talk: { topic: '내 일 소개하기', points: ['누구를 돕는지', '무엇을 잘하는지', '얼마나 했는지'], starts: ['I help …', "We're good at …", "I've done this for …"] },
    pair: { goal: '첫 달을 함께할지 정하기', a: ['카페 사장님이에요. 주말 손님이 적어요.', '한 달에 500달러까지 쓸 수 있어요.'], b: ['가게 홍보를 도와요. 한 달에 700달러예요.', '첫 달은 150달러 깎아 줄 수 있어요.'] },
    share: ['What do you do?', 'What are you good at?', 'Who is your best customer?'] },
  { id: 'onetoone', title: '원투원에서 묻고 듣기', goal: '먼저 묻고, 들은 말을 확인해요.',
    keys: [
      key('What kind of ~ do you need?', '어떤 ~가 필요하세요?', 'What kind of customers do you need?', '어떤 고객이 필요하세요?', ['what kind of', 'do you need'], 'What kind of '),
      key('How did you start ~?', '~를 어떻게 시작하셨어요?', 'How did you start this business?', '이 사업을 어떻게 시작하셨어요?', ['how did you start'], 'How did you start '),
      key('So you need ~, right?', '그러니까 ~가 필요하시죠?', 'So you need more time, right?', '그러니까 시간이 더 필요하시죠?', ['so you need'], 'So you need '),
    ],
    say: [
      say([['어떻게 지내세요?', 'How are you?'], ['사업은 어때요?', "How's business today?"], ['다시 말해 주세요.', 'Please say that again.'], ['무엇이 필요하세요?', 'What do you need?']]),
      say([['어떤 고객이 필요하세요?', 'What kind of customers do you need?'], ['이 사업을 어떻게 시작하셨어요?', 'How did you start this business?'], ['그러니까 시간이 더 필요하시죠?', 'So you need more time, right?'], ['어떤 직원이 필요하세요?', 'What kind of staff do you need?']]),
      say([['새 가게 때문에 바쁘세요?', 'Are you busy because of your new shop?'], ['돕고 싶어서 여쭤봐요.', "I'm asking because I want to help."], ['그러니까 배송이 느려서 새 거래처가 필요하시죠?', 'So you need a new supplier because delivery is slow, right?'], ['저도 같은 문제가 있어서 이해해요.', 'I understand because I had the same problem.']]),
      say([['그렇군요. 그 고객을 어떻게 찾으셨어요?', 'I see. How did you find that customer?'], ['힘드셨겠어요. 무슨 일이 있었어요?', 'That sounds hard. What happened?'], ['그러니까 금요일까지 필요하시죠?', 'So you need it by Friday, right?'], ['좋네요. 더 말해 주실래요?', "That's great. Can you tell me more?"]]),
      say([['한 분을 알아요. 먼저 무엇을 전할까요?', 'I know someone, but what should I tell them first?'], ['괜찮으시면, 왜 거래처를 바꾸셨어요?', "If it's okay to ask, why did you change suppliers?"], ['이번 달에 고객 한 분만 만난다면, 누구일까요?', 'If you could meet one customer this month, who would it be?'], ['가격도 문제지만, 시간이 더 큰 문제 같아요.', 'Price is a problem, but time looks like a bigger one.']]),
    ],
    ask: [
      ask([["How's business?", '사업은 어떠세요?', "It's good, thank you."], ['Who do you want to meet?', '누구를 만나고 싶으세요?', 'I want to meet cafe owners.'], ['Do you have time next week?', '다음 주에 시간 있으세요?', 'Yes, I do.']]),
      ask([['How did you start your business?', '사업을 어떻게 시작하셨어요?', 'I started it with a friend.'], ['What kind of help do you need?', '어떤 도움이 필요하세요?', 'I need help with my website.'], ['What do you do on a busy day?', '바쁜 날에는 무엇을 하세요?', 'I meet three customers.']]),
      ask([['Why did you join this group?', '왜 이 모임에 들어오셨어요?', 'I joined because I want to meet good people.'], ['Why was last year good for you?', '작년은 왜 좋으셨어요?', 'It was good because we got three big customers.'], ['What do you do when a customer is angry?', '고객이 화나면 어떻게 하세요?', 'I call them first because they want to talk.']]),
      ask([["I don't know who to introduce.", '누구를 소개할지 모르겠어요.', 'Do you know anyone with a new shop?'], ['I had a bad month.', '이번 달은 힘들었어요.', "I'm sorry to hear that. What happened?"], ['We need more customers.', '저희는 고객이 더 필요해요.', 'I see. What kind of customers do you need?']]),
      ask([['When do you say no to a customer?', '언제 고객을 거절하세요?', "If they're rude to my team, I say no."], ['What if something goes wrong?', '일이 잘못되면요?', 'If something goes wrong, I call you first and fix it.'], ['What do people get wrong about your job?', '사람들이 대표님 일에 대해 무엇을 오해해요?', 'It looks easy, but it takes a lot of time.']]),
    ],
    talk: { topic: '내가 만나고 싶은 고객', points: ['어떤 사람인지', '무엇이 힘든지', '내가 어떻게 돕는지'], starts: ['I want to meet …', 'They need …', 'I can help them …'] },
    pair: { goal: '소개할 사람을 한 명씩 찾기', a: ['인테리어 회사를 해요. 새 가게 사장님을 만나고 싶어요.', '사무실을 옮기려는 회계사를 알아요.'], b: ['부동산 일을 해요. 사무실을 옮기는 회사를 찾아요.', '곧 문 여는 식당 사장님을 알아요.'] },
    share: ['What kind of customers do you need?', 'How did you start your business?', 'Who do you want to meet?'] },
  { id: 'price', title: '비싸다고 할 때', goal: '가격에 든 것을 말하고, 조건을 바꿔요.',
    keys: [
      key('I understand ~.', '~는 이해해요.', 'I understand your concern.', '걱정하시는 점은 이해해요.', ['i understand'], 'I understand '),
      key('The price includes ~.', '가격에 ~가 들어 있어요.', 'The price includes delivery.', '가격에 배송이 들어 있어요.', ['price includes'], 'The price includes '),
      key('If you ~, we can ~.', '~하시면 ~해 드릴 수 있어요.', 'If you buy two, we can give a discount.', '두 개 사시면 할인해 드릴 수 있어요.', ['if you', 'we can'], 'If you '),
    ],
    say: [
      say([['500달러예요.', "It's 500 dollars.", 'How much is it?'], ['네, 무료예요.', "Yes, it's free.", 'Is delivery free?'], ['무슨 말씀인지 알겠어요.', 'I see your point.', "It's expensive."], ['네, 카드 돼요.', 'Yes, you can use a card.', 'Can I pay by card?']]),
      say([['가격에 배송이 들어 있어요.', 'The price includes delivery.'], ['가격에 교육이 들어 있어요.', 'The price includes training.'], ['걱정하시는 점은 이해해요.', 'I understand your concern.'], ['두 개 사시면 할인해 드릴 수 있어요.', 'If you buy two, we can give a discount.']]),
      say([['손으로 만들어서 더 비싸요.', 'It costs more because we make it by hand.'], ['재료가 올라서 가격이 올랐어요.', 'The price went up because materials cost more.'], ['가격에 수리가 들어 있어서 돈을 아끼세요.', 'The price includes repairs, so you save money.'], ['처음 오셔서 배송은 무료예요.', "Delivery is free because it's your first order."]]),
      say([['이해해요. 예산이 얼마예요?', "I understand. What's your budget?"], ['가격만 문제인가요?', 'Is price the only problem?'], ['더 싸면 오늘 사실래요?', "If it's cheaper, will you buy it today?"], ['무엇이 가장 중요하세요?', 'What is most important to you?']]),
      say([['금요일 전에 주문하시면 배송은 무료예요.', 'If you order before Friday, delivery is free.'], ['가격은 못 내리지만, 교육을 더 드릴 수 있어요.', "I can't lower the price, but I can add more training."], ['반을 먼저 내시면 바로 시작할 수 있어요.', 'If you pay half now, we can start right away.'], ['교육을 빼면 예산에 맞출 수 있어요.', 'If we take out the training, we can meet your budget.']]),
    ],
    ask: [
      ask([['How much is it?', '얼마예요?', "It's 300 dollars."], ['Is delivery free?', '배송은 무료예요?', "Yes, it's free."], ['Can I pay by card?', '카드로 내도 돼요?', 'Yes, of course.']]),
      ask([['What does the price include?', '가격에 무엇이 들어 있어요?', 'The price includes delivery.'], ['Can I get a discount?', '할인되나요?', 'If you buy two, we can give a discount.'], ['When can I get it?', '언제 받을 수 있어요?', 'You can get it on Friday.']]),
      ask([['Why is it so expensive?', '왜 이렇게 비싸요?', 'It costs more because we use good materials.'], ['Why is the other shop cheaper?', '다른 가게는 왜 더 싸요?', "It's cheaper because repairs are extra there."], ['Why did your price go up?', '가격은 왜 올랐어요?', 'It went up because delivery costs more now.']]),
      ask([["It's too expensive for us.", '저희에게는 너무 비싸요.', "I understand. What's your budget?"], ['I need to ask my partner.', '동업자에게 물어봐야 해요.', 'Of course. When can we talk again?'], ['We like our supplier now.', '지금 거래처가 좋아요.', "That's good. What do you like about them?"]]),
      ask([['Give me 20 percent off, please.', '20퍼센트 깎아 주세요.', "I can't do 20, but I can do 10 if you buy two."], ['I can only pay half.', '반만 낼 수 있어요.', 'If you pay half now, we can start with a small part.'], ['My friend got a better price.', '제 친구는 더 싸게 샀어요.', 'That was a big order, but if you buy more, we can do the same.']]),
    ],
    talk: { topic: '우리 가격 설명하기', points: ['무엇이 들어 있는지', '왜 그 값인지', '무엇을 해 줄 수 있는지'], starts: ['The price includes …', 'It costs more because …', 'If you …, we can …'] },
    pair: { goal: '가격과 받을 날짜 정하기', a: ['고객이에요. 예산은 3,000달러예요.', '3월 전에 받아야 해요. 교육은 없어도 돼요.'], b: ['판매자예요. 가격은 3,500달러예요.', '교육을 빼면 500달러 싸져요. 2월에 보낼 수 있어요.'] },
    share: ['What does your price include?', 'When do you give a discount?', 'What do you say when it is too expensive?'] },
  { id: 'followup', title: '약속 잡고 이어 가기', goal: '약속을 잡고, 바꾸고, 다시 연락해요.',
    keys: [
      key('Is ~ okay for you?', '~ 괜찮으세요?', 'Is Friday okay for you?', '금요일 괜찮으세요?', ['is', 'okay for you'], 'Is '),
      key("I'm calling about ~.", '~ 때문에 전화드렸어요.', "I'm calling about the price.", '가격 때문에 전화드렸어요.', ['i am calling about'], "I'm calling about "),
      key("I'll let you know by ~.", '~까지 알려 드릴게요.', "I'll let you know by Wednesday.", '수요일까지 알려 드릴게요.', ['let you know by'], "I'll let you know by "),
    ],
    say: [
      say([['화요일 괜찮으세요?', 'Is Tuesday okay?', 'When can we meet?'], ['두 시가 좋아요.', "Two o'clock is good.", 'What time is good for you?'], ['네, 오늘 보낼게요.', "Yes, I'll send it today.", 'Can you send me the price?'], ['내일은 시간 돼요.', "I'm free tomorrow.", 'Are you free today?']]),
      say([['금요일 괜찮으세요?', 'Is Friday okay for you?'], ['가격 때문에 전화드렸어요.', "I'm calling about the price."], ['수요일까지 알려 드릴게요.', "I'll let you know by Wednesday."], ['우리 회의 때문에 전화드렸어요.', "I'm calling about our meeting."]]),
      say([['차가 막혀서 늦어요.', "I'm late because traffic is bad."], ['출장이 있어서 못 만나요.', "I can't meet because I have a business trip."], ['팀에 물어보고 내일까지 알려 드릴게요.', "I'll ask my team, so I'll let you know by tomorrow."], ['답이 없으셔서 전화드렸어요.', "I'm calling because I didn't hear from you."]]),
      say([['목요일은 안 돼요. 금요일은 어때요?', "Thursday is not good. How about Friday?"], ['가격을 보셨어요? 질문 있으세요?', 'Did you see the price? Any questions?'], ['무엇을 가져갈까요?', 'What should I bring to the meeting?'], ['회의에 누가 또 오세요?', 'Who else is coming to the meeting?']]),
      say([['오늘 답을 주시면 월요일에 시작할 수 있어요.', 'If you tell me today, we can start on Monday.'], ['만나기 어려우시면 전화로 해도 돼요.', "If it's hard to meet, we can talk on the phone."], ['천천히 하셔도 되지만, 금요일까지는 알려 주세요.', 'Take your time, but please let me know by Friday.'], ['월요일까지 사진을 주시면 수요일에 가격을 보낼게요.', "If you send photos by Monday, I'll send the price on Wednesday."]]),
    ],
    ask: [
      ask([['Are you free tomorrow?', '내일 시간 되세요?', "Yes, I'm free."], ['What time is good?', '몇 시가 좋으세요?', "Ten o'clock is good."], ['Where can we meet?', '어디에서 만날까요?', "Let's meet at my office."]]),
      ask([['Can we meet this week?', '이번 주에 만날까요?', 'Is Thursday okay for you?'], ['Why are you calling?', '무슨 일로 전화하셨어요?', "I'm calling about our meeting."], ['When will you tell me?', '언제 알려 주실 거예요?', "I'll let you know by Friday."]]),
      ask([['Why are you late?', '왜 늦으세요?', "I'm sorry. I'm late because traffic is bad."], ["Why can't we meet today?", '왜 오늘은 못 만나요?', "I can't because I have another meeting."], ['Why do you want to meet in person?', '왜 직접 만나고 싶으세요?', 'I want to show you the product, so please come.']]),
      ask([['Thursday is bad for me.', '목요일은 안 돼요.', 'No problem. Is Friday okay for you?'], ["I didn't see your email.", '이메일을 못 봤어요.', "That's okay. Can I send it again?"], ['Can we cancel the meeting?', '회의를 취소해도 될까요?', 'Sure. When can we talk again?']]),
      ask([['We need it one week early.', '일주일 먼저 필요해요.', 'If you say yes today, we can do that.'], ["My boss didn't decide yet.", '상사가 아직 안 정했어요.', "If it helps, I'll send one page for your boss."], ["It's late. You said Monday.", '늦었어요. 월요일이라고 하셨잖아요.', "I'm sorry, but it will be there tomorrow."]]),
    ],
    talk: { topic: '약속을 바꾸는 전화', points: ['왜 전화했는지', '왜 바꾸는지', '언제가 좋은지'], starts: ["I'm calling about …", "I can't meet because …", 'Is … okay for you?'] },
    pair: { goal: '만날 날 정하기', a: ['고객이에요. 이번 주에 만나고 싶어요.', '화요일 오후와 목요일 오전만 돼요.'], b: ['판매자예요. 이번 주에 만나고 싶어요.', '수요일과 목요일 오전만 돼요.'] },
    share: ['When is a good time to call you?', 'What do you say when you are late?', 'How do you change a meeting?'] },
];
